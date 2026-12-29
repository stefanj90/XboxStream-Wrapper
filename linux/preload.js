const { ipcRenderer, webFrame } = require("electron");

try {
  const script = ipcRenderer.sendSync("get-better-xcloud-script");
  if (script) {
    webFrame.executeJavaScript(script).catch(() => {});
  }
} catch {
  // Ignore preload injection errors; dom-ready fallback handles retry if needed
}
