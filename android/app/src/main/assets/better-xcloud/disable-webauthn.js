(function () {
  if (window.__xboxStreamWebAuthnMainPatched) {
    return;
  }
  window.__xboxStreamWebAuthnMainPatched = true;

  const rejectWebAuthn = function () {
    return Promise.reject(
      new DOMException("WebAuthn disabled", "NotAllowedError")
    );
  };

  try {
    if (
      typeof CredentialsContainer !== "undefined" &&
      CredentialsContainer.prototype
    ) {
      Object.defineProperty(CredentialsContainer.prototype, "get", {
        value: rejectWebAuthn,
        configurable: true,
        writable: true
      });
      Object.defineProperty(CredentialsContainer.prototype, "create", {
        value: rejectWebAuthn,
        configurable: true,
        writable: true
      });
    }
  } catch (_) {}

  try {
    if (navigator && navigator.credentials) {
      Object.defineProperty(navigator.credentials, "get", {
        value: rejectWebAuthn,
        configurable: true,
        writable: true
      });
      Object.defineProperty(navigator.credentials, "create", {
        value: rejectWebAuthn,
        configurable: true,
        writable: true
      });
    }
  } catch (_) {}

  try {
    if (
      typeof window.PublicKeyCredential !== "undefined" &&
      window.PublicKeyCredential
    ) {
      try {
        window.PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable =
          function () {
            return Promise.resolve(false);
          };
      } catch (_) {}
      try {
        window.PublicKeyCredential.isConditionalMediationAvailable =
          function () {
            return Promise.resolve(false);
          };
      } catch (_) {}
    }
  } catch (_) {}

  try {
    Object.defineProperty(window, "PublicKeyCredential", {
      value: undefined,
      configurable: true,
      writable: true
    });
  } catch (_) {}
})();
