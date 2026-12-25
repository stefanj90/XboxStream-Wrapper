const fs = require("fs");
const path = require("path");
const { app, BrowserWindow, Menu } = require("electron");

const DEFAULT_URL = "https://www.xbox.com/de-de/play";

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

app.whenReady().then(createMainWindow);

app.on("window-all-closed", () => {
  app.quit();
  process.exit(0);
});
