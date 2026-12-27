(() => {
  // =========================================================================
  // Configuration
  // =========================================================================
  const DEFAULT_API_BASE = "https://joboffermatcher.onrender.com";
  const urlParams = new URLSearchParams(window.location.search);
  const STORAGE_API_KEY = "jm-api-url";
  const SESSION_KEY_STORAGE = "jm-x-api-key";
  const LANG_STORAGE_KEY = "jm-lang";

  const MAX_CATALOG_BYTES = 2 * 1024 * 1024; // 2 MB
  const MAX_CV_TEX_BYTES = 1 * 1024 * 1024;  // 1 MB

  function resolveItemCvLang(item) {
    const raw = (item?.language || item?.tailored_cv?.language || "fr").toLowerCase();
    return raw === "en" ? "en" : "fr";
  }

  function resolveExperienceMeta(expId, includePhd, item) {
    const fromBackend = item?.experiences_meta?.[expId];
    if (fromBackend) {
      const role = includePhd && fromBackend.role_with_phd ? fromBackend.role_with_phd : fromBackend.role;
      return {
        company: fromBackend.company || expId,
        role: role || "",
        period: fromBackend.period || "",
      };
    }
    const fromBullet = (item?.retrieved_bullets || []).find((b) => b.experience_id === expId);
    if (fromBullet) {
      return {
        company: fromBullet.company || expId,
        role: fromBullet.role || "",
        period: fromBullet.period || "",
      };
    }
    return { company: expId, role: "", period: "" };
  }

  function slugifyPart(str, maxLen = 28) {
    return String(str || "")
      .normalize("NFKD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^A-Za-z0-9]+/g, "_")
      .replace(/^_+|_+$/g, "")
      .slice(0, maxLen)
      .replace(/_+$/g, "");
  }

  function buildFallbackFilename(item, ext, idx) {
    const name = slugifyPart(item?.candidate_name, 26);
    const comp = slugifyPart(item?.job_spec?.company || item?.offer?.company, 22);
    const role = slugifyPart(item?.tailored_cv?.target_role, 30);
    const parts = [name ? `CV_${name}` : `CV_Tailored`];
    if (comp) parts.push(comp);
    if (role) parts.push(role);
    if (parts.length === 1) parts.push(String(idx + 1));
    return `${parts.join("_")}.${ext}`;
  }

  // =========================================================================
  // Translations (EN / FR)
  // =========================================================================
  const I18N = {
    en: {
      appTitle: "Job Offer Matcher",
      appSubtitle:
        "Upload your .txt experience catalog and .tex base CV, paste a job offer URL, and generate a strictly grounded tailored CV via hybrid RAG.",
      apiChecking: "Connecting…",
      apiOnline: "API Ready",
      apiOffline: "Waking / Offline",
      apiUrlLabel: "Backend URL",
      apiKeyLabel: "Optional x-api-key",
      apiKeyPlaceholder: "Not needed in public mode",
      testConn: "Test Connection",
      catalogUploadLabel: "Experience Catalog (.txt)",
      catalogUploadHint:
        "Drop your career experience catalog (.txt, max 2 MB) — non-catalog files are automatically rejected.",
      chooseTxtBtn: "Upload .txt",
      cvUploadLabel: "Base CV Template (.tex)",
      cvUploadHint:
        "Drop your LaTeX CV to adapt (.tex, max 1 MB) — non-CV LaTeX files are automatically rejected.",
      chooseTexBtn: "Upload .tex",
      validatingCatalog: "Validating experience catalog…",
      validatingCv: "Validating LaTeX CV…",
      pendingServerValidation: "Loaded locally — will be verified by backend on submit.",
      removeFile: "Remove",
      missingCatalogErr: "Please upload a valid .txt experience catalog first.",
      missingCvErr: "Please upload a valid .tex base CV template first.",
      catalogExtErr: "Experience catalog must be a plain-text .txt file.",
      cvExtErr: "Base CV must be a LaTeX .tex file.",
      catalogTexSwappedErr:
        "This file contains LaTeX code (\\documentclass). Please upload it in the Base CV (.tex) field instead.",
      cvNotLatexErr:
        "This .tex file is not a complete LaTeX CV (missing \\documentclass, \\begin{document}, or \\end{document}).",
      fileTooShortErr: "File is too short to be valid.",
      fileTooLargeErr: "File exceeds the maximum allowed size.",
      offerUrlLabel: "Job Offer URL",
      offerUrlPlaceholder: "https://www.welcometothejungle.com/fr/companies/...",
      offerUrlHint:
        "Supports LinkedIn, Indeed, HelloWork, Welcome to the Jungle, and direct company career pages. Files are processed statelessly and never stored on the server.",
      pipelineParams: "Advanced & API Settings",
      cvLangLabel: "CV Language",
      cvLangAuto: "Auto (Match job offer)",
      topNLabel: "Top-N RAG bullets",
      includeCompLabel: "Include [+] complementary catalog bullets",
      runUrlBtn: "Adapt CV",
      runningBtn: "Adapting…",
      howItWorks: "Pipeline",
      step1Title: "Catalog & Base CV Validation",
      step1Desc:
        "Upload your plain-text experience catalog (.txt) and LaTeX base CV (.tex). Both files are strictly verified to ensure they are a genuine career catalog and LaTeX CV before parsing.",
      step2Title: "URL Extraction & Hybrid RAG",
      step2Desc:
        "Extracts the job posting via Apify (with dedicated LinkedIn & Indeed actors and HTML/JSON-LD fallback), isolates JobSpec requirements, and retrieves top atomic bullets via cosine similarity + exact tool overlap.",
      step3Title: "Zero-Invention CV & LaTeX PDF",
      step3Desc:
        "Synthesizes traceable bullets bound to your catalog IDs, injects them into your uploaded .tex CV template, flags real missing skill gaps transparently, and compiles a ready-to-send LaTeX PDF.",
      viewPosting: "View posting ↗",
      tabTailoredCv: "Adapted CV",
      tabJobSpec: "JobSpec",
      tabRagEvidence: "RAG Evidence",
      copyMd: "Copy Markdown",
      downloadTex: "Download .tex",
      downloadPdf: "Download PDF",
      downloadingPdf: "Compiling PDF…",
      summaryHeading: "Tailored Profile Summary",
      bulletsHeading: "Grounded Experience Bullets",
      educationHeading: "Education",
      phdIncludedBadge: "PhD included",
      phdOmittedBadge: "PhD omitted for role fit",
      clickIdHint: "Click any source ID to inspect catalog evidence",
      gapsHeading: "Missing Gaps (Zero-Invention Guardrail)",
      gapsNote:
        "Required tools or skills absent from your uploaded catalog and CV are never fabricated or substituted—they are listed transparently here.",
      specTools: "Detected Tools (Matched vs Missing)",
      specWording: "Exact Offer Wording (ATS)",
      specSkills: "Must-Have Skills",
      specResp: "Key Responsibilities",
      ragNote:
        "Top atomic bullets retrieved from your uploaded catalog by multi-query cosine similarity + exact tool overlap bonus (+0.08 per matched tool).",
      noGaps: "No major gaps detected for this offer.",
      copiedToast: "Tailored CV Markdown copied to clipboard.",
      pdfDownloadedToast: "Compiled LaTeX CV PDF downloaded.",
      texDownloadedToast: "LaTeX CV (.tex) downloaded.",
      pdfFailedErr: "Failed to compile CV PDF.",
      invalidUrlErr: "Please enter a valid job offer URL starting with http:// or https://.",
      stageUrl: "Validating files, extracting offer via Apify, running hybrid RAG & tailoring CV…",
      stageHint: "First request after Render sleep may take ~25–50s (cold start + extraction).",
      noResultsMsg: "No adapted CV could be generated from this URL. Please try another posting link.",
    },
    fr: {
      appTitle: "Job Offer Matcher",
      appSubtitle:
        "Téléversez votre catalogue d'expériences (.txt) et votre CV de base (.tex), collez l'URL d'une offre d'emploi et générez un CV adapté sans hallucination par RAG hybride.",
      apiChecking: "Connexion…",
      apiOnline: "API Prête",
      apiOffline: "Réveil / Hors ligne",
      apiUrlLabel: "URL du backend",
      apiKeyLabel: "Clé x-api-key (optionnelle)",
      apiKeyPlaceholder: "Non requise en mode public",
      testConn: "Tester la connexion",
      catalogUploadLabel: "Catalogue d'expériences (.txt)",
      catalogUploadHint:
        "Déposez votre catalogue d'expériences (.txt, max 2 Mo) — les fichiers hors catalogue sont automatiquement rejetés.",
      chooseTxtBtn: "Importer .txt",
      cvUploadLabel: "CV de base LaTeX (.tex)",
      cvUploadHint:
        "Déposez votre CV LaTeX à adapter (.tex, max 1 Mo) — les fichiers LaTeX non-CV sont automatiquement rejetés.",
      chooseTexBtn: "Importer .tex",
      validatingCatalog: "Validation du catalogue d'expériences…",
      validatingCv: "Validation du CV LaTeX…",
      pendingServerValidation: "Chargé localement — vérifié par le serveur à l'envoi.",
      removeFile: "Retirer",
      missingCatalogErr: "Veuillez d'abord importer un catalogue d'expériences (.txt) valide.",
      missingCvErr: "Veuillez d'abord importer un CV de base LaTeX (.tex) valide.",
      catalogExtErr: "Le catalogue d'expériences doit être un fichier texte .txt.",
      cvExtErr: "Le CV de base doit être un fichier LaTeX .tex.",
      catalogTexSwappedErr:
        "Ce fichier contient du code LaTeX (\\documentclass). Importez-le plutôt dans le champ CV de base (.tex).",
      cvNotLatexErr:
        "Ce fichier .tex n'est pas un CV LaTeX complet (\\documentclass, \\begin{document} ou \\end{document} manquant).",
      fileTooShortErr: "Le fichier est trop court pour être valide.",
      fileTooLargeErr: "Le fichier dépasse la taille maximale autorisée.",
      offerUrlLabel: "URL de l'offre d'emploi",
      offerUrlPlaceholder: "https://www.welcometothejungle.com/fr/companies/...",
      offerUrlHint:
        "Compatible LinkedIn, Indeed, HelloWork, Welcome to the Jungle et pages carrières directes. Vos fichiers sont traités sans état et jamais stockés sur le serveur.",
      pipelineParams: "Paramètres avancés & API",
      cvLangLabel: "Langue du CV",
      cvLangAuto: "Auto (Langue de l'offre)",
      topNLabel: "Top-N bullets RAG",
      includeCompLabel: "Inclure les tâches complémentaires [+] du catalogue",
      runUrlBtn: "Adapter le CV",
      runningBtn: "Adaptation…",
      howItWorks: "Pipeline",
      step1Title: "Validation Catalogue & CV de base",
      step1Desc:
        "Importez votre catalogue d'expériences (.txt) et votre CV de base LaTeX (.tex). Les deux fichiers sont strictement vérifiés afin de garantir qu'il s'agit bien d'un catalogue et d'un CV.",
      step2Title: "Extraction URL & RAG Hybride",
      step2Desc:
        "Extrait l'annonce via Apify (acteurs dédiés LinkedIn & Indeed + repli HTML/JSON-LD), isole le JobSpec et sélectionne les meilleurs bullets par similarité cosinus + bonus outils exacts.",
      step3Title: "CV Zéro Invention & PDF LaTeX",
      step3Desc:
        "Rédige des bullets sourcés par ID catalogue, les injecte dans votre modèle .tex importé, signale les écarts réels et compile un CV PDF LaTeX prêt à envoyer.",
      viewPosting: "Voir l'annonce ↗",
      tabTailoredCv: "CV Adapté",
      tabJobSpec: "JobSpec",
      tabRagEvidence: "Preuves RAG",
      copyMd: "Copier Markdown",
      downloadTex: "Télécharger .tex",
      downloadPdf: "Télécharger PDF",
      downloadingPdf: "Compilation PDF…",
      summaryHeading: "Résumé de profil adapté",
      bulletsHeading: "Expériences adaptées et sourcées",
      educationHeading: "Formation & Diplômes",
      phdIncludedBadge: "Doctorat inclus",
      phdOmittedBadge: "Doctorat masqué selon le poste",
      clickIdHint: "Cliquez sur un ID source pour afficher la preuve catalogue",
      gapsHeading: "Écarts identifiés (Garde-fou zéro invention)",
      gapsNote:
        "Les outils ou compétences absents de votre catalogue et CV importés ne sont jamais inventés ni substitués : ils sont listés ici en toute transparence.",
      specTools: "Outils détectés (Présents vs Manquants)",
      specWording: "Wording exact de l'offre (ATS)",
      specSkills: "Compétences indispensables",
      specResp: "Responsabilités clés",
      ragNote:
        "Meilleurs bullets atomiques remontés depuis votre catalogue importé par similarité cosinus multi-requêtes + bonus lexical sur les outils exacts (+0.08 par outil).",
      noGaps: "Aucun écart majeur détecté pour cette offre.",
      copiedToast: "CV adapté (Markdown) copié dans le presse-papiers.",
      pdfDownloadedToast: "CV PDF LaTeX compilé et téléchargé.",
      texDownloadedToast: "Source LaTeX (.tex) téléchargée.",
      pdfFailedErr: "Échec de la compilation du CV PDF.",
      invalidUrlErr: "Veuillez saisir une URL d'offre valide commençant par http:// ou https://.",
      stageUrl: "Validation des fichiers, extraction de l'offre, RAG hybride & adaptation du CV…",
      stageHint: "La première requête après mise en veille Render peut prendre ~25–50 s.",
      noResultsMsg: "Aucun CV adapté n'a pu être généré depuis cette URL. Essayez un autre lien.",
    },
  };

  // =========================================================================
  // State & Helpers
  // =========================================================================
  let currentLang = localStorage.getItem(LANG_STORAGE_KEY) === "fr" ? "fr" : "en";
  let currentResponse = null;
  let selectedCatalogFile = null;
  let selectedCvFile = null;
  let catalogState = { status: "idle", message: "", info: null };
  let cvState = { status: "idle", message: "", info: null };

  function t(key) {
    return (I18N[currentLang] && I18N[currentLang][key]) || I18N.en[key] || key;
  }

  function escapeHtml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function getApiBase() {
    const raw = (document.getElementById("apiUrlInput").value || DEFAULT_API_BASE).trim();
    return raw.replace(/\/+$/, "");
  }

  function getApiKey() {
    return (document.getElementById("apiKeyInput").value || "").trim();
  }

  function buildAuthHeaders(extra = {}) {
    const headers = { ...extra };
    const key = getApiKey();
    if (key) headers["x-api-key"] = key;
    return headers;
  }

  function scoreColor(score) {
    if (score >= 70) return "#1b5e4a";
    if (score >= 45) return "#9a5b13";
    return "#9f2d2d";
  }

  let toastTimer = null;
  function showToast(msg) {
    const el = document.getElementById("toast");
    el.textContent = msg;
    el.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      el.hidden = true;
    }, 2800);
  }

  function showError(msg) {
    const el = document.getElementById("errorBanner");
    if (!msg) {
      el.hidden = true;
      el.textContent = "";
      return;
    }
    el.textContent = msg;
    el.hidden = false;
  }

  // =========================================================================
  // Upload Dropzones & Strict File Validation (.txt Catalog & .tex Base CV)
  // =========================================================================
  const catalogDropzone = document.getElementById("catalogDropzone");
  const catalogFileInput = document.getElementById("catalogFileInput");
  const catalogFileStatus = document.getElementById("catalogFileStatus");
  const cvDropzone = document.getElementById("cvDropzone");
  const cvFileInput = document.getElementById("cvFileInput");
  const cvFileStatus = document.getElementById("cvFileStatus");

  function renderUploadStatus(kind) {
    const isCatalog = kind === "catalog";
    const zone = isCatalog ? catalogDropzone : cvDropzone;
    const statusEl = isCatalog ? catalogFileStatus : cvFileStatus;
    const st = isCatalog ? catalogState : cvState;

    zone.classList.remove("is-valid", "is-invalid");
    if (st.status === "idle") {
      statusEl.hidden = true;
      statusEl.innerHTML = "";
      return;
    }

    statusEl.hidden = false;
    if (st.status === "checking") {
      statusEl.innerHTML = `
        <span class="jm-upload-status__msg jm-upload-status__msg--checking">
          <span class="jm-spinner" aria-hidden="true"></span>
          <span>${escapeHtml(st.message)}</span>
        </span>
      `;
      return;
    }

    if (st.status === "valid") {
      zone.classList.add("is-valid");
      let summaryText = st.message;
      if (isCatalog && st.info) {
        const expCount = st.info.professional_experiences_count || st.info.experiences_count || 0;
        summaryText = `✓ ${st.info.filename} · ${st.info.total_bullets} bullets · ${expCount} exp.`;
      } else if (!isCatalog && st.info) {
        const slots = (st.info.experience_slots || []).length;
        const namePart = st.info.candidate_name ? ` · ${st.info.candidate_name}` : "";
        summaryText = `✓ ${st.info.filename}${namePart} · ${slots} slots`;
      }
      statusEl.innerHTML = `
        <span class="jm-upload-status__msg jm-upload-status__msg--ok">${escapeHtml(summaryText)}</span>
        <button type="button" class="jm-upload-remove" data-clear-file="${kind}">${escapeHtml(t("removeFile"))}</button>
      `;
    } else if (st.status === "warn") {
      zone.classList.add("is-valid");
      statusEl.innerHTML = `
        <span class="jm-upload-status__msg jm-upload-status__msg--warn">${escapeHtml(st.message)}</span>
        <button type="button" class="jm-upload-remove" data-clear-file="${kind}">${escapeHtml(t("removeFile"))}</button>
      `;
    } else {
      zone.classList.add("is-invalid");
      statusEl.innerHTML = `
        <span class="jm-upload-status__msg jm-upload-status__msg--err">✕ ${escapeHtml(st.message)}</span>
      `;
    }

    const rmBtn = statusEl.querySelector("[data-clear-file]");
    if (rmBtn) {
      rmBtn.addEventListener("click", () => clearUploadedFile(kind));
    }
  }

  function clearUploadedFile(kind) {
    if (kind === "catalog") {
      selectedCatalogFile = null;
      catalogFileInput.value = "";
      catalogState = { status: "idle", message: "", info: null };
    } else {
      selectedCvFile = null;
      cvFileInput.value = "";
      cvState = { status: "idle", message: "", info: null };
    }
    renderUploadStatus(kind);
  }

  async function handleFileSelection(kind, file) {
    if (!file) return;
    showError("");
    const isCatalog = kind === "catalog";
    const expectedExt = isCatalog ? ".txt" : ".tex";
    const maxBytes = isCatalog ? MAX_CATALOG_BYTES : MAX_CV_TEX_BYTES;

    const lowerName = (file.name || "").toLowerCase();
    if (!lowerName.endsWith(expectedExt)) {
      if (isCatalog) {
        selectedCatalogFile = null;
        catalogState = { status: "invalid", message: t("catalogExtErr"), info: null };
      } else {
        selectedCvFile = null;
        cvState = { status: "invalid", message: t("cvExtErr"), info: null };
      }
      renderUploadStatus(kind);
      return;
    }

    if (file.size > maxBytes) {
      const stateObj = { status: "invalid", message: t("fileTooLargeErr"), info: null };
      if (isCatalog) {
        selectedCatalogFile = null;
        catalogState = stateObj;
      } else {
        selectedCvFile = null;
        cvState = stateObj;
      }
      renderUploadStatus(kind);
      return;
    }

    // Fast client-side text sanity check
    let text = "";
    try {
      text = await file.text();
    } catch {
      text = "";
    }
    if (text.trim().length < 200) {
      const stateObj = { status: "invalid", message: t("fileTooShortErr"), info: null };
      if (isCatalog) {
        selectedCatalogFile = null;
        catalogState = stateObj;
      } else {
        selectedCvFile = null;
        cvState = stateObj;
      }
      renderUploadStatus(kind);
      return;
    }

    if (isCatalog && (text.includes("\\documentclass") || (text.includes("\\begin{document}") && text.includes("\\end{document}")))) {
      selectedCatalogFile = null;
      catalogState = { status: "invalid", message: t("catalogTexSwappedErr"), info: null };
      renderUploadStatus(kind);
      return;
    }

    if (!isCatalog && (!text.includes("\\documentclass") || !text.includes("\\begin{document}") || !text.includes("\\end{document}"))) {
      selectedCvFile = null;
      cvState = { status: "invalid", message: t("cvNotLatexErr"), info: null };
      renderUploadStatus(kind);
      return;
    }

    // Validate strictly against backend /files/validate
    if (isCatalog) {
      selectedCatalogFile = file;
      catalogState = { status: "checking", message: t("validatingCatalog"), info: null };
    } else {
      selectedCvFile = file;
      cvState = { status: "checking", message: t("validatingCv"), info: null };
    }
    renderUploadStatus(kind);

    try {
      const formData = new FormData();
      formData.append(isCatalog ? "catalog_file" : "cv_file", file);
      const ctrl = new AbortController();
      const timeout = setTimeout(() => ctrl.abort(), 25000);
      const resp = await fetch(`${getApiBase()}/files/validate`, {
        method: "POST",
        headers: buildAuthHeaders(),
        body: formData,
        signal: ctrl.signal,
      });
      clearTimeout(timeout);
      const body = await resp.json().catch(() => ({}));

      if (!resp.ok) {
        if (resp.status === 401) {
          document.getElementById("advancedDetails").open = true;
        }
        const detail = body.detail || `Validation failed (HTTP ${resp.status})`;
        if (isCatalog) {
          selectedCatalogFile = null;
          catalogFileInput.value = "";
          catalogState = { status: "invalid", message: detail, info: null };
        } else {
          selectedCvFile = null;
          cvFileInput.value = "";
          cvState = { status: "invalid", message: detail, info: null };
        }
        renderUploadStatus(kind);
        return;
      }

      if (isCatalog) {
        catalogState = { status: "valid", message: file.name, info: body.catalog };
      } else {
        cvState = { status: "valid", message: file.name, info: body.cv };
      }
      renderUploadStatus(kind);
    } catch {
      // If backend is waking up / unreachable during selection, keep file locally and validate on submit
      const warnObj = {
        status: "warn",
        message: `${file.name} — ${t("pendingServerValidation")}`,
        info: null,
      };
      if (isCatalog) {
        catalogState = warnObj;
      } else {
        cvState = warnObj;
      }
      renderUploadStatus(kind);
    }
  }

  function wireDropzone(kind, zone, input, browseBtn) {
    browseBtn.addEventListener("click", () => input.click());
    input.addEventListener("change", () => {
      if (input.files && input.files[0]) {
        handleFileSelection(kind, input.files[0]);
      }
    });

    ["dragenter", "dragover"].forEach((evt) => {
      zone.addEventListener(evt, (e) => {
        e.preventDefault();
        e.stopPropagation();
        zone.classList.add("is-dragover");
      });
    });
    ["dragleave", "drop"].forEach((evt) => {
      zone.addEventListener(evt, (e) => {
        e.preventDefault();
        e.stopPropagation();
        zone.classList.remove("is-dragover");
      });
    });
    zone.addEventListener("drop", (e) => {
      const file = e.dataTransfer?.files?.[0];
      if (file) handleFileSelection(kind, file);
    });
  }

  wireDropzone("catalog", catalogDropzone, catalogFileInput, document.getElementById("browseCatalogBtn"));
  wireDropzone("cv", cvDropzone, cvFileInput, document.getElementById("browseCvBtn"));

  // =========================================================================
  // Language Toggle
  // =========================================================================
  function applyLanguage(lang) {
    currentLang = lang === "fr" ? "fr" : "en";
    localStorage.setItem(LANG_STORAGE_KEY, currentLang);
    document.documentElement.lang = currentLang;

    document.querySelectorAll("[data-jm-i18n]").forEach((el) => {
      const key = el.getAttribute("data-jm-i18n");
      if (key) el.textContent = t(key);
    });
    document.querySelectorAll("[data-jm-placeholder]").forEach((el) => {
      const key = el.getAttribute("data-jm-placeholder");
      if (key) el.setAttribute("placeholder", t(key));
    });

    document.querySelectorAll("[data-lang-option]").forEach((btn) => {
      const active = btn.getAttribute("data-lang-option") === currentLang;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", String(active));
    });

    renderUploadStatus("catalog");
    renderUploadStatus("cv");
    if (currentResponse) renderResponse(currentResponse);
  }

  document.querySelectorAll("[data-lang-option]").forEach((btn) => {
    btn.addEventListener("click", () => {
      applyLanguage(btn.getAttribute("data-lang-option"));
    });
  });

  // =========================================================================
  // API Connection & Health
  // =========================================================================
  const apiUrlInput = document.getElementById("apiUrlInput");
  const apiKeyInput = document.getElementById("apiKeyInput");

  const savedApiUrl = localStorage.getItem(STORAGE_API_KEY);
  apiUrlInput.value =
    urlParams.get("api") ||
    (savedApiUrl && !savedApiUrl.includes("mlops-cv-assistant.onrender.com")
      ? savedApiUrl
      : DEFAULT_API_BASE);
  apiKeyInput.value = sessionStorage.getItem(SESSION_KEY_STORAGE) || "";

  apiUrlInput.addEventListener("change", () => {
    localStorage.setItem(STORAGE_API_KEY, getApiBase());
    checkApiHealth(false);
  });

  apiKeyInput.addEventListener("input", () => {
    sessionStorage.setItem(SESSION_KEY_STORAGE, getApiKey());
  });

  document.getElementById("toggleKeyBtn").addEventListener("click", () => {
    apiKeyInput.type = apiKeyInput.type === "password" ? "text" : "password";
  });

  async function checkApiHealth(showFeedback = false) {
    const pill = document.getElementById("apiStatusPill");
    const statusText = document.getElementById("apiStatusText");
    const feedback = document.getElementById("connFeedback");
    const catalogBar = document.getElementById("catalogBar");
    const catalogBarText = document.getElementById("catalogBarText");

    pill.className = "jm-status-pill jm-status-pill--checking";
    statusText.textContent = t("apiChecking");
    if (showFeedback) feedback.textContent = "Testing…";

    try {
      const ctrl = new AbortController();
      const timeout = setTimeout(() => ctrl.abort(), 20000);
      const resp = await fetch(`${getApiBase()}/health`, { signal: ctrl.signal });
      clearTimeout(timeout);
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      const data = await resp.json();

      pill.className = "jm-status-pill jm-status-pill--online";
      statusText.textContent = t("apiOnline");
      catalogBar.hidden = false;
      const modelCount = (data.llm_models || []).length || 1;
      catalogBarText.textContent = `Stateless upload mode · ${
        data.embedding_model ?? "gemini-embedding-2"
      } · ${modelCount} LLMs`;

      if (showFeedback) {
        feedback.textContent = "Health OK (stateless upload mode).";
      }
    } catch (err) {
      pill.className = "jm-status-pill jm-status-pill--offline";
      statusText.textContent = t("apiOffline");
      if (showFeedback) {
        feedback.textContent = `Unreachable (${err.name === "AbortError" ? "cold start timeout" : "network"}).`;
      }
    }
  }

  document.getElementById("testConnBtn").addEventListener("click", () => checkApiHealth(true));

  // =========================================================================
  // URL Input & Pipeline Execution
  // =========================================================================
  const offerUrlInput = document.getElementById("offerUrlInput");
  offerUrlInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      runPipeline();
    }
  });

  function setLoading(loading) {
    const runBtn = document.getElementById("runBtn");
    const progressCard = document.getElementById("progressCard");
    runBtn.disabled = loading;
    progressCard.hidden = !loading;
    if (loading) {
      document.getElementById("runBtnLabel").textContent = t("runningBtn");
      document.getElementById("progressStage").textContent = t("stageUrl");
      document.getElementById("progressMsg").textContent = t("stageHint");
    } else {
      document.getElementById("runBtnLabel").textContent = t("runUrlBtn");
    }
  }

  async function runPipeline() {
    showError("");

    if (!selectedCatalogFile) {
      showError(t("missingCatalogErr"));
      catalogDropzone.classList.add("is-invalid");
      return;
    }
    if (!selectedCvFile) {
      showError(t("missingCvErr"));
      cvDropzone.classList.add("is-invalid");
      return;
    }

    const offerUrl = (offerUrlInput.value || "").trim();
    let parsedUrl = null;
    try {
      parsedUrl = new URL(offerUrl);
    } catch {
      parsedUrl = null;
    }
    if (!parsedUrl || !["http:", "https:"].includes(parsedUrl.protocol)) {
      showError(t("invalidUrlErr"));
      offerUrlInput.focus();
      return;
    }

    const language = document.getElementById("cvLangSelect").value;
    const topN = Math.max(
      20,
      Math.min(50, parseInt(document.getElementById("topNInput").value, 10) || 30)
    );
    const includeComp = document.getElementById("includeCompCheckbox").checked;

    const formData = new FormData();
    formData.append("url", offerUrl);
    formData.append("catalog_file", selectedCatalogFile);
    formData.append("cv_file", selectedCvFile);
    formData.append("include_complementary", String(includeComp));
    formData.append("top_n_bullets", String(topN));
    formData.append("language", language);

    setLoading(true);
    const ctrl = new AbortController();
    const reqTimeout = setTimeout(() => ctrl.abort(), 120000);
    try {
      const resp = await fetch(`${getApiBase()}/jobs/adapt-url`, {
        method: "POST",
        headers: buildAuthHeaders(),
        body: formData,
        signal: ctrl.signal,
      });

      const body = await resp.json().catch(() => ({}));
      if (!resp.ok) {
        if (resp.status === 401) {
          document.getElementById("advancedDetails").open = true;
        }
        throw new Error(body.detail || `API returned HTTP ${resp.status}`);
      }

      renderResponse(body);
    } catch (err) {
      if (err && err.name === "AbortError") {
        showError("Request timed out after 120s. Please try again.");
      } else {
        showError(err.message || "Request failed. The Render backend may be waking up—please retry.");
      }
    } finally {
      clearTimeout(reqTimeout);
      setLoading(false);
    }
  }

  document.getElementById("runBtn").addEventListener("click", runPipeline);

  // =========================================================================
  // Rendering Adapted CV Result
  // =========================================================================
  function lookupSourceBullet(bulletId, item) {
    if (item?.catalog_bullets_by_id?.[bulletId]) return item.catalog_bullets_by_id[bulletId];
    const fromRetrieved = (item?.retrieved_bullets || []).find((b) => b.id === bulletId);
    if (fromRetrieved) return fromRetrieved;
    return null;
  }

  function getDisplayedEducation(item) {
    const allEdu = Array.isArray(item?.education) ? item.education : [];
    if (!allEdu.length) return [];
    const includePhd = item?.tailored_cv?.include_phd !== false;
    if (item?.has_phd && !includePhd) {
      return allEdu.filter((d) => !d.is_phd);
    }
    return allEdu;
  }

  function buildMarkdownForOffer(item) {
    const cv = item.tailored_cv;
    const cvLang = resolveItemCvLang(item);
    const isEn = cvLang === "en";
    const lines = [
      `# ${cv.target_role} — ${item.job_spec.company}`,
      `**${isEn ? "ATS Score" : "Score ATS"}:** ${cv.match_score}/100 | **${
        isEn ? "RAG Score" : "Score RAG"
      }:** ${(item.rag_score ?? 0).toFixed(3)}${
        item.offer?.url ? ` | **${isEn ? "Posting" : "Annonce"}:** ${item.offer.url}` : ""
      }`,
      "",
      isEn ? "## Professional Summary" : "## Résumé de carrière",
      cv.summary,
      "",
      isEn ? "## Professional Experience" : "## Expérience professionnelle",
    ];

    const grouped = new Map();
    (cv.adapted_bullets || []).forEach((b) => {
      if (!grouped.has(b.experience_id)) grouped.set(b.experience_id, []);
      grouped.get(b.experience_id).push(b);
    });

    const includePhd = cv.include_phd !== false;
    grouped.forEach((bullets, expId) => {
      const meta = resolveExperienceMeta(expId, includePhd, item);
      lines.push(
        `\n### ${meta.company}${meta.role ? " — " + meta.role : ""}${
          meta.period ? " (" + meta.period + ")" : ""
        }`
      );
      bullets.forEach((b) => {
        lines.push(`- ${b.rewritten_text} _[${b.source_bullet_ids.join(", ")}]_`);
      });
    });

    const diplomas = getDisplayedEducation(item);
    if (diplomas.length) {
      lines.push("", isEn ? "## Education" : "## Diplômes");
      diplomas.forEach((d) => {
        const inst = d.institution || "";
        const yr = d.year ? ` (${d.year})` : "";
        const deg = d.degree ? ` — ${d.degree}` : "";
        lines.push(`- **${inst}**${yr}${deg}`);
      });
    }

    if (cv.missing_gaps && cv.missing_gaps.length) {
      lines.push("", isEn ? "## Missing Gaps" : "## Écarts identifiés");
      cv.missing_gaps.forEach((g) => lines.push(`- ${g}`));
    }
    return lines.join("\n");
  }

  function buildOfferCardElement(item, idx) {
    const cv = item.tailored_cv;
    const spec = item.job_spec;
    const cvLang = resolveItemCvLang(item);
    const score = cv.match_score ?? 0;
    const circumference = 2 * Math.PI * 30;
    const offset = circumference * (1 - Math.max(0, Math.min(100, score)) / 100);
    const cardId = `offer-card-${idx}`;

    const article = document.createElement("article");
    article.className = "jm-detail-card";
    article.id = cardId;

    // Header
    const header = document.createElement("header");
    header.className = "jm-detail-header";
    header.innerHTML = `
      <div class="jm-detail-header__info">
        <div class="jm-detail-badges">
          <span class="jm-company-pill">${escapeHtml(spec.company || item.offer.company || "Company")}</span>
          <span class="jm-board-pill">CV ${escapeHtml(cvLang.toUpperCase())}</span>
          ${
            item.offer?.source && item.offer.source !== "url"
              ? `<span class="jm-board-pill">${escapeHtml(item.offer.source)}</span>`
              : ""
          }
          <span class="jm-rag-pill">RAG ${(item.rag_score ?? 0).toFixed(3)}</span>
          ${item.llm_model ? `<span class="jm-model-pill">${escapeHtml(item.llm_model)}</span>` : ""}
          ${
            item.offer?.url
              ? `<a class="jm-link-pill" href="${escapeHtml(item.offer.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(t("viewPosting"))}</a>`
              : ""
          }
        </div>
        <h2 class="jm-detail-role">${escapeHtml(cv.target_role || spec.title)}</h2>
        ${
          item.offer?.snippet
            ? `<p class="jm-offer-snippet">${escapeHtml(item.offer.snippet)}</p>`
            : ""
        }
      </div>
      <div class="jm-gauge-wrap" title="Realistic ATS Score">
        <svg class="jm-gauge" viewBox="0 0 72 72" aria-hidden="true">
          <circle class="jm-gauge__track" cx="36" cy="36" r="30" />
          <circle class="jm-gauge__fill" cx="36" cy="36" r="30" stroke-dasharray="${circumference.toFixed(
            2
          )}" stroke-dashoffset="${offset.toFixed(2)}" style="stroke:${scoreColor(score)}" />
        </svg>
        <div class="jm-gauge__text">
          <strong>${score}</strong>
          <span>ATS</span>
        </div>
      </div>
    `;
    article.appendChild(header);

    // Toolbar (subtabs + exports)
    const toolbar = document.createElement("div");
    toolbar.className = "jm-detail-toolbar";
    toolbar.innerHTML = `
      <div class="jm-subtabs" role="tablist">
        <button type="button" class="jm-subtab is-active" data-view="cv" role="tab" aria-selected="true">${escapeHtml(
          t("tabTailoredCv")
        )}</button>
        <button type="button" class="jm-subtab" data-view="spec" role="tab" aria-selected="false">${escapeHtml(
          t("tabJobSpec")
        )}</button>
        <button type="button" class="jm-subtab" data-view="rag" role="tab" aria-selected="false">${escapeHtml(
          t("tabRagEvidence")
        )} (${(item.retrieved_bullets || []).length})</button>
      </div>
      <div class="jm-export-group">
        <button type="button" class="jm-mini-btn" data-action="copy-md">${escapeHtml(t("copyMd"))}</button>
        <button type="button" class="jm-mini-btn" data-action="download-tex">${escapeHtml(
          t("downloadTex")
        )}</button>
        <button type="button" class="jm-mini-btn" data-action="export-json">JSON</button>
        <button type="button" class="jm-mini-btn jm-mini-btn--accent" data-action="download-pdf">${escapeHtml(
          t("downloadPdf")
        )}</button>
      </div>
    `;
    article.appendChild(toolbar);

    // View 1: Adapted CV
    const viewCv = document.createElement("div");
    viewCv.className = "jm-subview jm-subview--cv";

    const summarySec = document.createElement("section");
    summarySec.className = "jm-cv-summary";
    summarySec.innerHTML = `
      <h3 class="jm-block-label">${escapeHtml(t("summaryHeading"))}</h3>
      <p>${escapeHtml(cv.summary || "")}</p>
    `;
    viewCv.appendChild(summarySec);

    const bulletsSec = document.createElement("section");
    bulletsSec.className = "jm-cv-bullets";
    bulletsSec.innerHTML = `
      <div class="jm-block-header">
        <h3 class="jm-block-label">${escapeHtml(t("bulletsHeading"))}</h3>
        <span class="jm-block-hint">${escapeHtml(t("clickIdHint"))}</span>
      </div>
    `;
    const bulletsList = document.createElement("div");
    bulletsList.className = "jm-bullets-list";

    const grouped = new Map();
    (cv.adapted_bullets || []).forEach((b) => {
      if (!grouped.has(b.experience_id)) grouped.set(b.experience_id, []);
      grouped.get(b.experience_id).push(b);
    });

    const includePhd = cv.include_phd !== false;
    grouped.forEach((bullets, expId) => {
      const meta = resolveExperienceMeta(expId, includePhd, item);
      const groupEl = document.createElement("div");
      groupEl.className = "jm-exp-group";
      groupEl.innerHTML = `
        <div class="jm-exp-group__header">
          <span class="jm-exp-group__title">${escapeHtml(meta.company)}${
        meta.role ? " · " + escapeHtml(meta.role) : ""
      }</span>
          <span class="jm-exp-group__period">${escapeHtml(meta.period)}</span>
        </div>
      `;

      bullets.forEach((b) => {
        const row = document.createElement("div");
        row.className = "jm-bullet-item";

        const textEl = document.createElement("p");
        textEl.className = "jm-bullet-text";
        textEl.textContent = b.rewritten_text;
        row.appendChild(textEl);

        const metaRow = document.createElement("div");
        metaRow.className = "jm-bullet-meta";

        const drawer = document.createElement("div");
        drawer.className = "jm-source-drawer";
        drawer.hidden = true;

        (b.source_bullet_ids || []).forEach((sid) => {
          const btn = document.createElement("button");
          btn.type = "button";
          btn.className = "jm-source-btn";
          btn.textContent = sid;
          btn.title = "Inspect source catalog bullet";
          btn.addEventListener("click", () => {
            const alreadyOpen = !drawer.hidden && drawer.dataset.activeId === sid;
            metaRow.querySelectorAll(".jm-source-btn").forEach((x) => x.classList.remove("is-open"));
            if (alreadyOpen) {
              drawer.hidden = true;
              drawer.dataset.activeId = "";
              return;
            }
            btn.classList.add("is-open");
            const src = lookupSourceBullet(sid, item);
            drawer.dataset.activeId = sid;
            if (src) {
              const toolsHtml = (src.tools || [])
                .map((tool) => `<span class="jm-tool-mini">${escapeHtml(tool)}</span>`)
                .join("");
              drawer.innerHTML = `
                <div><strong>${escapeHtml(sid)}</strong>${
                src.complementary ? ' <span class="jm-comp-badge">[+]</span>' : ""
              } — ${escapeHtml(src.action)}</div>
                ${toolsHtml ? `<div class="jm-source-drawer__tools">${toolsHtml}</div>` : ""}
              `;
            } else {
              drawer.innerHTML = `<strong>${escapeHtml(sid)}</strong> — Source catalog bullet ID verified by backend guardrail.`;
            }
            drawer.hidden = false;
          });
          metaRow.appendChild(btn);
        });

        (b.used_offer_terms || []).forEach((term) => {
          const chip = document.createElement("span");
          chip.className = "jm-term-pill";
          chip.textContent = `“${term}”`;
          metaRow.appendChild(chip);
        });

        row.appendChild(metaRow);
        row.appendChild(drawer);
        groupEl.appendChild(row);
      });

      bulletsList.appendChild(groupEl);
    });

    bulletsSec.appendChild(bulletsList);
    viewCv.appendChild(bulletsSec);

    // Dynamic Education section (from uploaded CV / catalog)
    const diplomasToShow = getDisplayedEducation(item);
    if (diplomasToShow.length) {
      const eduSec = document.createElement("section");
      eduSec.className = "jm-cv-education";
      const diplomasHtml = diplomasToShow
        .map((d) => {
          const metaRight = [d.year, d.location].filter(Boolean).join(" · ");
          return `
            <div class="jm-edu-item">
              <div class="jm-edu-item__top">
                <strong>${escapeHtml(d.institution || d.degree || "")}</strong>
                ${metaRight ? `<span class="jm-exp-group__period">${escapeHtml(metaRight)}</span>` : ""}
              </div>
              ${d.institution && d.degree ? `<p class="jm-edu-item__degree">${escapeHtml(d.degree)}</p>` : ""}
            </div>
          `;
        })
        .join("");

      const phdBadgeHtml = item.has_phd
        ? `<span class="${includePhd ? "jm-ok-chip" : "jm-rag-pill"}">${escapeHtml(
            t(includePhd ? "phdIncludedBadge" : "phdOmittedBadge")
          )}</span>`
        : "";

      eduSec.innerHTML = `
        <div class="jm-block-header">
          <h3 class="jm-block-label">${escapeHtml(t("educationHeading"))}</h3>
          ${phdBadgeHtml}
        </div>
        ${item.has_phd && cv.phd_rationale ? `<p class="jm-gaps-note">${escapeHtml(cv.phd_rationale)}</p>` : ""}
        <div class="jm-edu-list">${diplomasHtml}</div>
      `;
      viewCv.appendChild(eduSec);
    }

    // Missing Gaps
    const gapsSec = document.createElement("section");
    gapsSec.className = "jm-cv-gaps";
    const gaps = cv.missing_gaps || [];
    const gapsChips = gaps.length
      ? gaps.map((g) => `<span class="jm-gap-chip">${escapeHtml(g)}</span>`).join("")
      : `<span class="jm-ok-chip">${escapeHtml(t("noGaps"))}</span>`;
    gapsSec.innerHTML = `
      <h3 class="jm-block-label">${escapeHtml(t("gapsHeading"))}</h3>
      <p class="jm-gaps-note">${escapeHtml(t("gapsNote"))}</p>
      <div class="jm-chips-wrap">${gapsChips}</div>
    `;
    viewCv.appendChild(gapsSec);
    article.appendChild(viewCv);

    // View 2: JobSpec Analysis
    const viewSpec = document.createElement("div");
    viewSpec.className = "jm-subview jm-subview--spec";
    viewSpec.hidden = true;
    const backendMatchedSet = Array.isArray(item.matched_offer_tools)
      ? new Set(item.matched_offer_tools.map((x) => String(x).toLowerCase()))
      : null;
    const fallbackMatchedSet = new Set(
      (item.retrieved_bullets || [])
        .flatMap((b) => [...(b.tools || []), ...(b.domains || [])])
        .map((x) => String(x).toLowerCase())
    );
    const toolsHtml = (spec.tools || [])
      .map((tool) => {
        const key = String(tool).toLowerCase();
        const matched = backendMatchedSet
          ? backendMatchedSet.has(key)
          : fallbackMatchedSet.has(key);
        return `<span class="${matched ? "jm-ok-chip" : "jm-gap-chip"}">${
          matched ? "✓ " : "✕ "
        }${escapeHtml(tool)}</span>`;
      })
      .join("");
    const wordingHtml = (spec.exact_wording || [])
      .map((w) => `<span class="jm-term-pill">${escapeHtml(w)}</span>`)
      .join("");
    const skillsHtml = (spec.must_have_skills || [])
      .map((s) => `<li>${escapeHtml(s)}</li>`)
      .join("");
    const respHtml = (spec.responsibilities || [])
      .map((r) => `<li>${escapeHtml(r)}</li>`)
      .join("");
    viewSpec.innerHTML = `
      <div class="jm-spec-grid">
        <section class="jm-spec-box">
          <h3 class="jm-block-label">${escapeHtml(t("specTools"))}</h3>
          <div class="jm-chips-wrap">${toolsHtml}</div>
        </section>
        <section class="jm-spec-box">
          <h3 class="jm-block-label">${escapeHtml(t("specWording"))}</h3>
          <div class="jm-chips-wrap">${wordingHtml}</div>
        </section>
        <section class="jm-spec-box">
          <h3 class="jm-block-label">${escapeHtml(t("specSkills"))}</h3>
          <ul class="jm-plain-list">${skillsHtml}</ul>
        </section>
        <section class="jm-spec-box">
          <h3 class="jm-block-label">${escapeHtml(t("specResp"))}</h3>
          <ul class="jm-plain-list">${respHtml}</ul>
        </section>
      </div>
    `;
    article.appendChild(viewSpec);

    // View 3: RAG Evidence
    const viewRag = document.createElement("div");
    viewRag.className = "jm-subview jm-subview--rag";
    viewRag.hidden = true;
    const ragCardsHtml = (item.retrieved_bullets || [])
      .map((b, rank) => {
        const matchedHtml = (b.matched_tools || [])
          .map((mt) => `<span class="jm-ok-chip">${escapeHtml(mt)}</span>`)
          .join("");
        const otherToolsHtml = (b.tools || [])
          .filter((tool) => !(b.matched_tools || []).includes(tool))
          .map((tool) => `<span class="jm-tool-mini">${escapeHtml(tool)}</span>`)
          .join("");
        return `
          <div class="jm-rag-card">
            <div class="jm-rag-card__top">
              <div>
                <span class="jm-rag-card__id">#${rank + 1} · ${escapeHtml(b.id)}</span>
                <span class="jm-block-hint"> · ${escapeHtml(b.company)}${
          b.period ? ` (${escapeHtml(b.period)})` : ""
        }</span>
                ${b.complementary ? '<span class="jm-comp-badge">[+]</span>' : ""}
              </div>
              <span class="jm-rag-card__score">Score ${(b.score ?? 0).toFixed(3)}</span>
            </div>
            <p class="jm-bullet-text">${escapeHtml(b.action)}</p>
            <div class="jm-bullet-meta">${matchedHtml}${otherToolsHtml}</div>
          </div>
        `;
      })
      .join("");
    viewRag.innerHTML = `
      <p class="jm-gaps-note">${escapeHtml(t("ragNote"))}</p>
      <div class="jm-rag-list">${ragCardsHtml}</div>
    `;
    article.appendChild(viewRag);

    // Wire subtabs
    toolbar.querySelectorAll(".jm-subtab").forEach((tabBtn) => {
      tabBtn.addEventListener("click", () => {
        const view = tabBtn.getAttribute("data-view");
        toolbar.querySelectorAll(".jm-subtab").forEach((b) => {
          const active = b.getAttribute("data-view") === view;
          b.classList.toggle("is-active", active);
          b.setAttribute("aria-selected", String(active));
        });
        viewCv.hidden = view !== "cv";
        viewSpec.hidden = view !== "spec";
        viewRag.hidden = view !== "rag";
      });
    });

    // Wire exports
    toolbar.querySelector('[data-action="copy-md"]').addEventListener("click", async () => {
      const md = buildMarkdownForOffer(item);
      try {
        await navigator.clipboard.writeText(md);
        showToast(t("copiedToast"));
      } catch {
        const ta = document.createElement("textarea");
        ta.value = md;
        document.body.appendChild(ta);
        ta.select();
        document.execCommand("copy");
        ta.remove();
        showToast(t("copiedToast"));
      }
    });

    function extractFilenameFromHeader(resp, fallbackName) {
      const disp = resp.headers.get("Content-Disposition") || "";
      const match = disp.match(/filename="?([^"]+)"?/i);
      return match && match[1] ? match[1] : fallbackName;
    }

    function triggerBlobDownload(blob, filename) {
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    }

    toolbar.querySelector('[data-action="download-tex"]').addEventListener("click", async () => {
      showError("");
      const fallbackName = buildFallbackFilename(item, "tex", idx);
      if (item.cv_tex) {
        triggerBlobDownload(
          new Blob([item.cv_tex], { type: "application/x-tex;charset=utf-8" }),
          fallbackName
        );
        showToast(t("texDownloadedToast"));
        return;
      }
      showError(t("pdfFailedErr"));
    });

    toolbar.querySelector('[data-action="export-json"]').addEventListener("click", () => {
      triggerBlobDownload(
        new Blob([JSON.stringify(item, null, 2)], { type: "application/json" }),
        `tailored-cv-offer-${idx + 1}.json`
      );
    });

    const pdfBtn = toolbar.querySelector('[data-action="download-pdf"]');
    pdfBtn.addEventListener("click", async () => {
      showError("");
      if (!item.cv_tex) {
        showError(t("pdfFailedErr"));
        return;
      }
      const originalText = pdfBtn.textContent;
      pdfBtn.disabled = true;
      pdfBtn.textContent = t("downloadingPdf");
      try {
        const resp = await fetch(`${getApiBase()}/cv/pdf`, {
          method: "POST",
          headers: buildAuthHeaders({ "Content-Type": "application/json" }),
          body: JSON.stringify({
            cv_tex: item.cv_tex,
            candidate_name: item.candidate_name || "",
            target_role: item.tailored_cv?.target_role || "",
            company: item.job_spec?.company || item.offer?.company || "",
            language: cvLang,
          }),
        });
        if (!resp.ok) {
          const errBody = await resp.json().catch(() => ({}));
          throw new Error(errBody.detail || `HTTP ${resp.status}`);
        }
        const blob = await resp.blob();
        const filename = extractFilenameFromHeader(resp, buildFallbackFilename(item, "pdf", idx));
        triggerBlobDownload(blob, filename);
        showToast(t("pdfDownloadedToast"));
      } catch (err) {
        showError(err.message || t("pdfFailedErr"));
      } finally {
        pdfBtn.disabled = false;
        pdfBtn.textContent = originalText;
      }
    });

    return article;
  }

  function renderResponse(data) {
    currentResponse = data;

    document.getElementById("emptyState").hidden = true;
    document.getElementById("resultsWorkspace").hidden = false;

    const results = data.results || [];
    const container = document.getElementById("offersCardsContainer");
    container.innerHTML = "";
    if (!results.length) {
      container.innerHTML = `<div class="jm-alert jm-alert--error">${escapeHtml(
        t("noResultsMsg")
      )}</div>`;
    } else {
      results.forEach((item, idx) => {
        container.appendChild(buildOfferCardElement(item, idx));
      });
    }
  }

  // Initialize
  applyLanguage(currentLang);
  checkApiHealth(false);
  if (window.ProjectAuth) {
    window.ProjectAuth.init({
      authBase: "https://dratesammy--joboffermatcher-auth-api.us-east.modal.run",
      getApiBase,
      projectName: "Job Offer Matcher",
      langStorageKey: LANG_STORAGE_KEY,
      headerControlsSelector: ".jm-header-controls",
    });
  }
})();
