(function () {
  if (window.__xboxStreamWebAuthnInjected) {
    return;
  }
  window.__xboxStreamWebAuthnInjected = true;

  // Synchronous early patch via GeckoView wrappedJSObject before page scripts parse
  try {
    const pageWin = window.wrappedJSObject;
    if (pageWin) {
      try {
        Object.defineProperty(pageWin, "PublicKeyCredential", {
          value: undefined,
          configurable: true,
          writable: true
        });
      } catch (_) {}
    }
  } catch (_) {}

  // Main-world script injection via moz-extension:// URL (works under strict login CSP)
  const script = document.createElement("script");
  script.src = browser.runtime.getURL("disable-webauthn.js");
  script.async = false;
  script.onload = function () {
    script.remove();
  };
  (document.head || document.documentElement).appendChild(script);
})();
