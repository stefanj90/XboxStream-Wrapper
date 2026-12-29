const fs = require("fs");
const path = require("path");
const { app, BrowserWindow, Menu, ipcMain } = require("electron");

const DEFAULT_URL = "https://www.xbox.com/de-de/play";
const BETTER_XCLOUD_URL =
  "https://github.com/redphx/better-xcloud/releases/latest/download/better-xcloud.user.js";
const BETTER_XCLOUD_CACHE_FILE = "better-xcloud.user.js";
const CONFIG_FILE = "config.json";

// Hardware video decoding flags for AMD / Steam Deck (VA-API + GPU rasterization)
app.commandLine.appendSwitch(
  "enable-features",
  "VaapiVideoDecoder,VaapiVideoEncoder"
);
app.commandLine.appendSwitch("ignore-gpu-blocklist");
app.commandLine.appendSwitch("enable-gpu-rasterization");
app.commandLine.appendSwitch("enable-accelerated-video-decode");
app.commandLine.appendSwitch("autoplay-policy", "no-user-gesture-required");

// Store cookies/login persistently in ./data next to the AppImage (if writable)
const appDir = process.env.APPIMAGE
  ? path.dirname(process.env.APPIMAGE)
  : path.dirname(process.execPath);
const portableDataDir = path.join(appDir, "data");
try {
  fs.mkdirSync(portableDataDir, { recursive: true });
  fs.accessSync(portableDataDir, fs.constants.W_OK);
  app.setPath("userData", portableDataDir);
} catch {
  // Fall back to Electron's default userData directory if AppImage dir is read-only
}

let cachedBetterXcloudScript = null;

function isBetterXcloudEnabled(userDataDir) {
  const args = process.argv.slice(1);
  for (const arg of args) {
    if (arg.toLowerCase() === "--no-better-xcloud") {
      return false;
    }
    if (arg.toLowerCase() === "--better-xcloud") {
      return true;
    }
  }

  const configCandidates = [
    path.join(appDir, CONFIG_FILE),
    path.join(userDataDir, CONFIG_FILE)
  ];

  for (const configPath of configCandidates) {
    if (!fs.existsSync(configPath)) {
      continue;
    }
    try {
      const parsed = JSON.parse(fs.readFileSync(configPath, "utf8"));
      if (typeof parsed.betterXcloud === "boolean") {
        return parsed.betterXcloud;
      }
    } catch {
      // Ignore malformed config and keep default (enabled)
    }
  }

  return true;
}

function wrapBetterXcloudScript(script) {
  return `(function() {
  try {
    if (window !== window.top) return;
    var href = window.location.href;
    var isPlay = /^https:\\/\\/www\\.xbox\\.com\\/[^/]+\\/play(\\/|\\?|$)/i.test(href);
    var isMsa = /^https:\\/\\/www\\.xbox\\.com\\/[^/]+\\/auth\\/msa\\?.*loggedIn/i.test(href);
    var isExcluded = /^https:\\/\\/www\\.xbox\\.com\\/[^/]+\\/xbox-game-pass\\/play-day-one/i.test(href);
    if ((!isPlay && !isMsa) || isExcluded) return;
    if (window.__xboxStreamBxLoaded) return;
    window.__xboxStreamBxLoaded = true;
  } catch (e) {
    return;
  }
${script}
})();`;
}

async function loadBetterXcloudScript(userDataDir) {
  const cachePath = path.join(userDataDir, BETTER_XCLOUD_CACHE_FILE);
  let rawScript = null;

  try {
    const response = await fetch(BETTER_XCLOUD_URL, {
      redirect: "follow",
      signal: AbortSignal.timeout(5000),
      headers: { "User-Agent": "XboxStream/1.2.0" }
    });
    if (response.ok) {
      const text = await response.text();
      if (text.includes("==UserScript==") || text.includes("Better xCloud")) {
        rawScript = text;
        try {
          fs.mkdirSync(userDataDir, { recursive: true });
          fs.writeFileSync(cachePath, rawScript, "utf8");
        } catch {
          // Ignore cache write errors
        }
      }
    }
  } catch {
    // Offline or timeout — fall back to cached copy below
  }

  if (!rawScript && fs.existsSync(cachePath)) {
    try {
      rawScript = fs.readFileSync(cachePath, "utf8");
    } catch {
      rawScript = null;
    }
  }

  return rawScript ? wrapBetterXcloudScript(rawScript) : null;
}

function resolveStartUrl() {
  const args = process.argv.slice(1);
  for (const arg of args) {
    if (!arg || arg.startsWith("-")) {
      continue;
    }
    try {
      const parsed = new URL(arg);
      if (parsed.protocol === "http:" || parsed.protocol === "https:") {
        return parsed.toString();
      }
    } catch {
      // Ignore non-URL arguments (e.g. script path in dev mode)
    }
  }
  return DEFAULT_URL;
}

function createMainWindow() {
  Menu.setApplicationMenu(null);

  const mainWindow = new BrowserWindow({
    title: "Xbox Cloud Gaming",
    fullscreen: true,
    frame: false,
    autoHideMenuBar: true,
    backgroundColor: "#101010",
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      nodeIntegration: false,
      contextIsolation: true,
      sandbox: true,
      devTools: false
    }
  });

  // Present a clean Chromium User-Agent so Xbox Cloud Gaming enables full streaming without warnings
  const cleanUserAgent = mainWindow.webContents.userAgent
    .replace(/\s*Electron\/[^\s]+/g, "")
    .replace(/\s*XboxStream\/[^\s]+/gi, "")
    .replace(/\s*xboxstream\/[^\s]+/gi, "");
  mainWindow.webContents.setUserAgent(cleanUserAgent);

  // Keep all navigation inside the single fullscreen window
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    if (url) {
      mainWindow.loadURL(url);
    }
    return { action: "deny" };
  });

  // Safety-net injection on dom-ready in case preload didn't execute before navigation
  mainWindow.webContents.on("dom-ready", () => {
    if (cachedBetterXcloudScript) {
      mainWindow.webContents
        .executeJavaScript(cachedBetterXcloudScript)
        .catch(() => {});
    }
  });

  // Block browser/DevTools shortcuts; ensure Alt+F4 exits immediately
  mainWindow.webContents.on("before-input-event", (event, input) => {
    if (input.type !== "keyDown") {
      return;
    }

    if (input.alt && input.key === "F4") {
      event.preventDefault();
      mainWindow.close();
      return;
    }

    const blocked =
      input.key === "F5" ||
      input.key === "F12" ||
      (input.control &&
        ["r", "R", "p", "P", "s", "S", "o", "O", "u", "U", "+", "-", "=", "0"].includes(
          input.key
        )) ||
      (input.control && input.shift && ["i", "I", "j", "J", "c", "C"].includes(input.key));

    if (blocked) {
      event.preventDefault();
    }
  });

  mainWindow.webContents.on("did-finish-load", () => {
    mainWindow.webContents.focus();
  });

  mainWindow.loadURL(resolveStartUrl());
}

ipcMain.on("get-better-xcloud-script", (event) => {
  event.returnValue = cachedBetterXcloudScript;
});

app.whenReady().then(async () => {
  const userDataDir = app.getPath("userData");
  if (isBetterXcloudEnabled(userDataDir)) {
    cachedBetterXcloudScript = await loadBetterXcloudScript(userDataDir);
  }
  createMainWindow();
});

app.on("window-all-closed", () => {
  app.quit();
  process.exit(0);
});
