(() => {
  // =========================================================================
  // Project-Scoped Frontend Authentication Gate (samulational.github.io)
  // - Zero credentials stored in client code; verified via dedicated Modal
  //   project auth API & enforced by the project backend.
  // - Memory-only session: nothing saved in localStorage, sessionStorage, or
  //   cookies, and browser password-saving/autofill is disabled.
  // - Demands sign-in again every time the URL is opened, reloaded, or
  //   revisited (including browser bfcache navigation).
  // =========================================================================
  const MESSAGES = {
    eyebrow: "Protected Project Access",
    title: "Sign in to continue",
    subtitlePrefix: "Enter your ID and password to access",
    subtitleSuffix: ".",
    idLabel: "ID",
    idPlaceholder: "Enter your ID",
    pwLabel: "Password",
    pwPlaceholder: "Enter your password",
    submit: "Sign in",
    signingIn: "Verifying…",
    invalidCreds: "Invalid ID or password for this project. Please try again.",
    sessionExpired: "Your session expired. Please sign in again.",
    networkError: "Unable to reach the authentication server. Please try again.",
    backToProjects: "← Back to Projects",
    scopeNote: "Project-specific access · Required each visit",
    signOut: "Sign out",
    togglePw: "Show or hide password",
  };

  const nativeFetch = window.fetch.bind(window);
  const supportsTextSecurity =
    typeof CSS !== "undefined" &&
    typeof CSS.supports === "function" &&
    CSS.supports("-webkit-text-security", "disc");

  let configuredAuthBase = "";
  let configuredGetApiBase = () => "";
  let configuredProjectName = "Project";
  let configuredHeaderControlsSelector = "";
  let onAuthCallbacks = [];
  let isAuthenticated = false;
  let activeToken = "";
  let activeUserId = "";
  let pwVisible = false;
  let fetchPatched = false;
  let lifecycleBound = false;
  let domRefs = null;
  let lastErrorKey = null;
  let lastErrorCustom = null;

  const t = (key) => MESSAGES[key] || key;

  function clearMemorySession() {
    activeToken = "";
    activeUserId = "";
    isAuthenticated = false;
  }

  function clearInputs() {
    if (!domRefs) return;
    domRefs.idInput.value = "";
    domRefs.pwInput.value = "";
    setPasswordVisibility(false);
  }

  function setPasswordVisibility(visible) {
    pwVisible = Boolean(visible);
    if (!domRefs) return;
    if (supportsTextSecurity) {
      domRefs.pwInput.type = "text";
      domRefs.pwInput.classList.toggle("pa-auth-input--masked", !pwVisible);
    } else {
      domRefs.pwInput.type = pwVisible ? "text" : "password";
    }
  }

  function isPublicApiPath(urlStr) {
    try {
      const path = new URL(urlStr, window.location.origin).pathname;
      return path === "/health" || path === "/api/health" || path === "/auth/login";
    } catch {
      return (
        urlStr.endsWith("/health") ||
        urlStr.endsWith("/api/health") ||
        urlStr.endsWith("/auth/login")
      );
    }
  }

  function patchFetchForApiBase() {
    if (fetchPatched) return;
    fetchPatched = true;

    window.fetch = async (input, init) => {
      const urlStr = typeof input === "string" ? input : (input && input.url) || "";
      const apiBase = String(configuredGetApiBase() || "").replace(/\/+$/, "");
      const targetsApi = Boolean(apiBase) && urlStr.startsWith(apiBase);

      if (!targetsApi || isPublicApiPath(urlStr)) {
        return nativeFetch(input, init);
      }

      const nextInit = init ? { ...init } : {};
      const headers = new Headers(
        nextInit.headers || (typeof input !== "string" && input && input.headers ? input.headers : undefined)
      );
      if (activeToken && !headers.has("Authorization")) {
        headers.set("Authorization", `Bearer ${activeToken}`);
      }
      nextInit.headers = headers;

      const resp = await nativeFetch(input, nextInit);
      if (resp.status === 401) {
        clearMemorySession();
        clearInputs();
        showAuthOverlay("sessionExpired");
      }
      return resp;
    };
  }

  function bindPageLifecycleGuards() {
    if (lifecycleBound) return;
    lifecycleBound = true;

    window.addEventListener("pagehide", () => {
      clearMemorySession();
      clearInputs();
      if (domRefs) {
        document.body.classList.add("pa-auth-locked");
        domRefs.backdrop.hidden = false;
        if (domRefs.userChip) domRefs.userChip.hidden = true;
      }
    });

    window.addEventListener("pageshow", (event) => {
      if (event.persisted) {
        clearMemorySession();
        clearInputs();
        showAuthOverlay(null);
      }
    });
  }

  function updateModalTranslations() {
    if (!domRefs) return;
    domRefs.eyebrow.textContent = t("eyebrow");
    domRefs.title.textContent = t("title");
    domRefs.subtitle.textContent = `${t("subtitlePrefix")} ${configuredProjectName}${t("subtitleSuffix")}`;
    domRefs.idLabel.textContent = t("idLabel");
    domRefs.idInput.placeholder = t("idPlaceholder");
    domRefs.pwLabel.textContent = t("pwLabel");
    domRefs.pwInput.placeholder = t("pwPlaceholder");
    if (!domRefs.submitBtn.disabled) {
      domRefs.submitBtn.textContent = t("submit");
    }
    domRefs.backLink.textContent = t("backToProjects");
    domRefs.scopeNote.textContent = t("scopeNote");
    domRefs.eyeBtn.setAttribute("aria-label", t("togglePw"));
    if (domRefs.logoutBtn) domRefs.logoutBtn.textContent = t("signOut");

    if (!domRefs.errorBox.hidden) {
      domRefs.errorBox.textContent = lastErrorKey ? t(lastErrorKey) : (lastErrorCustom || "");
    }
  }

  function showError(key, customMessage = null) {
    if (!domRefs) return;
    lastErrorKey = key;
    lastErrorCustom = customMessage;
    const msg = key ? t(key) : customMessage;
    if (!msg) {
      domRefs.errorBox.hidden = true;
      domRefs.errorBox.textContent = "";
      return;
    }
    domRefs.errorBox.textContent = msg;
    domRefs.errorBox.hidden = false;
  }

  function showAuthOverlay(errorKey = null) {
    if (!domRefs) return;
    document.body.classList.add("pa-auth-locked");
    domRefs.backdrop.hidden = false;
    if (domRefs.userChip) domRefs.userChip.hidden = true;
    showError(errorKey);
    updateModalTranslations();
    setTimeout(() => {
      if (domRefs && !domRefs.backdrop.hidden) domRefs.idInput.focus();
    }, 30);
  }

  function hideAuthOverlay(userId) {
    if (!domRefs) return;
    document.body.classList.remove("pa-auth-locked");
    domRefs.backdrop.hidden = true;
    showError(null);
    if (domRefs.userChip && domRefs.userIdSpan) {
      domRefs.userIdSpan.textContent = userId;
      domRefs.userChip.hidden = false;
    }
  }

  function mountAuthDom() {
    if (domRefs) return;

    const nonce = Math.random().toString(36).slice(2, 10);
    const pwInputType = supportsTextSecurity ? "text" : "password";
    const pwMaskedClass = supportsTextSecurity ? " pa-auth-input--masked" : "";
    const pwAutocomplete = supportsTextSecurity ? "off" : "new-password";
    const pwReadonlyAttr = supportsTextSecurity ? "" : "readonly";

    const backdrop = document.createElement("div");
    backdrop.className = "pa-auth-backdrop";
    backdrop.id = "paAuthBackdrop";
    backdrop.setAttribute("role", "dialog");
    backdrop.setAttribute("aria-modal", "true");
    backdrop.setAttribute("aria-labelledby", "paAuthTitle");

    backdrop.innerHTML = `
      <div class="pa-auth-card">
        <div class="pa-auth-card__brand">
          <img src="../assets/samy.jpeg" alt="Samy Benhoussa" class="pa-auth-card__avatar" />
          <div>
            <span class="pa-auth-card__eyebrow" id="paAuthEyebrow"></span>
            <h2 class="pa-auth-card__title" id="paAuthTitle"></h2>
          </div>
        </div>
        <p class="pa-auth-card__subtitle" id="paAuthSubtitle"></p>

        <div class="pa-auth-form" id="paAuthForm" role="group">
          <div class="pa-auth-field">
            <label for="paAuthId" id="paAuthIdLabel"></label>
            <input
              id="paAuthId"
              name="pa_entry_id_${nonce}"
              type="text"
              class="pa-auth-input"
              autocomplete="off"
              autocorrect="off"
              autocapitalize="none"
              spellcheck="false"
              data-lpignore="true"
              data-1p-ignore="true"
              data-bwignore="true"
              data-form-type="other"
              required
            />
          </div>

          <div class="pa-auth-field">
            <label for="paAuthPw" id="paAuthPwLabel"></label>
            <div class="pa-auth-input-wrap">
              <input
                id="paAuthPw"
                name="pa_entry_code_${nonce}"
                type="${pwInputType}"
                class="pa-auth-input pa-auth-input--pw${pwMaskedClass}"
                autocomplete="${pwAutocomplete}"
                autocorrect="off"
                autocapitalize="none"
                spellcheck="false"
                data-lpignore="true"
                data-1p-ignore="true"
                data-bwignore="true"
                data-form-type="other"
                ${pwReadonlyAttr}
                required
              />
              <button type="button" class="pa-auth-eye" id="paAuthEye">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <path d="M2 12s3.8-6.5 10-6.5S22 12 22 12s-3.8 6.5-10 6.5S2 12 2 12Z" />
                  <circle cx="12" cy="12" r="3" />
                </svg>
              </button>
            </div>
          </div>

          <div class="pa-auth-error" id="paAuthError" role="alert" hidden></div>

          <button type="button" class="pa-auth-submit" id="paAuthSubmit"></button>
        </div>

        <div class="pa-auth-footer">
          <a class="pa-auth-back" id="paAuthBack" href="../projects/"></a>
          <span id="paAuthScopeNote"></span>
        </div>
      </div>
    `;
    document.body.appendChild(backdrop);

    let userChip = null;
    let userIdSpan = null;
    let logoutBtn = null;
    const controlsHost = configuredHeaderControlsSelector
      ? document.querySelector(configuredHeaderControlsSelector)
      : null;
    if (controlsHost) {
      userChip = document.createElement("div");
      userChip.className = "pa-user-chip";
      userChip.hidden = true;
      userChip.innerHTML = `
        <span class="pa-user-chip__dot" aria-hidden="true"></span>
        <span class="pa-user-chip__id"></span>
        <button type="button" class="pa-user-chip__logout"></button>
      `;
      userIdSpan = userChip.querySelector(".pa-user-chip__id");
      logoutBtn = userChip.querySelector(".pa-user-chip__logout");
      controlsHost.prepend(userChip);
      logoutBtn.addEventListener("click", () => {
        clearMemorySession();
        clearInputs();
        showAuthOverlay(null);
      });
    }

    domRefs = {
      backdrop,
      eyebrow: backdrop.querySelector("#paAuthEyebrow"),
      title: backdrop.querySelector("#paAuthTitle"),
      subtitle: backdrop.querySelector("#paAuthSubtitle"),
      form: backdrop.querySelector("#paAuthForm"),
      idLabel: backdrop.querySelector("#paAuthIdLabel"),
      idInput: backdrop.querySelector("#paAuthId"),
      pwLabel: backdrop.querySelector("#paAuthPwLabel"),
      pwInput: backdrop.querySelector("#paAuthPw"),
      eyeBtn: backdrop.querySelector("#paAuthEye"),
      errorBox: backdrop.querySelector("#paAuthError"),
      submitBtn: backdrop.querySelector("#paAuthSubmit"),
      backLink: backdrop.querySelector("#paAuthBack"),
      scopeNote: backdrop.querySelector("#paAuthScopeNote"),
      userChip,
      userIdSpan,
      logoutBtn,
    };

    if (!supportsTextSecurity) {
      const unlockReadonly = () => {
        domRefs.pwInput.removeAttribute("readonly");
      };
      domRefs.pwInput.addEventListener("focus", unlockReadonly);
      domRefs.pwInput.addEventListener("pointerdown", unlockReadonly);
    }

    domRefs.eyeBtn.addEventListener("click", () => {
      setPasswordVisibility(!pwVisible);
    });

    domRefs.submitBtn.addEventListener("click", handleLoginSubmit);
    [domRefs.idInput, domRefs.pwInput].forEach((inp) => {
      inp.addEventListener("keydown", (event) => {
        if (event.key === "Enter") {
          event.preventDefault();
          handleLoginSubmit();
        }
      });
    });
  }

  function fireAuthenticatedCallbacks(userId) {
    const cbs = onAuthCallbacks.slice();
    cbs.forEach((fn) => {
      try {
        fn(userId);
      } catch {
        // Keep auth flow resilient
      }
    });
  }

  async function handleLoginSubmit(event) {
    if (event && typeof event.preventDefault === "function") {
      event.preventDefault();
    }
    if (!domRefs || domRefs.submitBtn.disabled) return;

    const id = domRefs.idInput.value.trim();
    const password = domRefs.pwInput.value;
    if (!id || !password) {
      showError("invalidCreds");
      return;
    }

    showError(null);
    domRefs.submitBtn.disabled = true;
    domRefs.submitBtn.textContent = t("signingIn");

    try {
      const loginBase = configuredAuthBase || String(configuredGetApiBase() || "").replace(/\/+$/, "");
      const resp = await nativeFetch(`${loginBase}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        cache: "no-store",
        body: JSON.stringify({ id, password }),
      });

      if (resp.status === 401) {
        showError("invalidCreds");
        domRefs.pwInput.value = "";
        domRefs.pwInput.focus();
        return;
      }
      if (!resp.ok) {
        let detail = "";
        try {
          const errData = await resp.json();
          detail = errData.detail || "";
        } catch {
          // ignore
        }
        showError(null, detail || `HTTP ${resp.status}`);
        return;
      }

      const data = await resp.json();
      activeToken = data.access_token || "";
      activeUserId = data.user_id || id;
      isAuthenticated = Boolean(activeToken);
      clearInputs();
      hideAuthOverlay(activeUserId);
      fireAuthenticatedCallbacks(activeUserId);
    } catch {
      showError("networkError");
    } finally {
      domRefs.submitBtn.disabled = false;
      domRefs.submitBtn.textContent = t("submit");
    }
  }

  window.ProjectAuth = {
    init({
      authBase,
      apiBase,
      getApiBase,
      projectName,
      langStorageKey,
      headerControlsSelector,
      onAuthenticated,
    } = {}) {
      configuredAuthBase = String(authBase || "").replace(/\/+$/, "");
      configuredGetApiBase =
        typeof getApiBase === "function"
          ? getApiBase
          : () => String(apiBase || "").replace(/\/+$/, "");
      configuredProjectName = projectName || "Project";
      configuredHeaderControlsSelector = headerControlsSelector || "";
      if (typeof onAuthenticated === "function") {
        onAuthCallbacks.push(onAuthenticated);
      }
      clearMemorySession();
      patchFetchForApiBase();
      bindPageLifecycleGuards();
      mountAuthDom();
      clearInputs();
      updateModalTranslations();
      showAuthOverlay(null);
    },
    isAuthenticated: () => isAuthenticated,
    getToken: () => activeToken,
    logout() {
      clearMemorySession();
      clearInputs();
      showAuthOverlay(null);
    },
  };
})();
