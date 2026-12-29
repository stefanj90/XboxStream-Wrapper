(function () {
  if (window.__xboxStreamBxInjected) {
    return;
  }
  window.__xboxStreamBxInjected = true;

  const script = document.createElement("script");
  script.src = browser.runtime.getURL("better-xcloud.user.js");
  script.async = false;
  script.onload = function () {
    script.remove();
  };
  (document.head || document.documentElement).appendChild(script);
})();
