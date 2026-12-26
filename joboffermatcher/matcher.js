(() => {
  // =========================================================================
  // Configuration
  // =========================================================================
  const DEFAULT_API_BASE = "https://joboffermatcher.onrender.com";
  const urlParams = new URLSearchParams(window.location.search);
  const STORAGE_API_KEY = "jm-api-url";
  const SESSION_KEY_STORAGE = "jm-x-api-key";
  const LANG_STORAGE_KEY = "jm-lang";

  const EXPERIENCE_META_BY_LANG = {
    fr: {
      exp_abelio_2025: {
        company: "Abelio",
        role: "Data Scientist & MLOps",
        period: "2025 – présent",
      },
      exp_inrae_2023: {
        company: "INRAE",
        role: "Data Scientist",
        roleWithPhd: "Data Scientist & Chercheur Doctoral",
        period: "2023 – 2025",
      },
      exp_visuary_2022: {
        company: "Visuary",
        role: "Data Scientist",
        period: "2022 – 2023",
      },
      exp_ametek_2020: {
        company: "AMETEK",
        role: "Ingénieur Logiciel R&D",
        period: "2020 – 2022",
      },
      exp_personal_assistant_2026: {
        company: "Projet personnel — Assistant IA",
        role: "AI / LLM Engineer",
        period: "2026",
      },
      exp_personal_mobile_2024: {
        company: "Projet personnel — App Mobile",
        role: "Full-Stack & ML Engineer",
        period: "2024",
      },
    },
    en: {
      exp_abelio_2025: {
        company: "Abelio",
        role: "Data Scientist & MLOps",
        period: "2025 – Present",
      },
      exp_inrae_2023: {
        company: "INRAE",
        role: "Data Scientist",
        roleWithPhd: "Data Scientist & Doctoral Researcher",
        period: "2023 – 2025",
      },
      exp_visuary_2022: {
        company: "Visuary",
        role: "Data Scientist",
        period: "2022 – 2023",
      },
      exp_ametek_2020: {
        company: "AMETEK",
        role: "R&D Software Engineer",
        period: "2020 – 2022",
      },
      exp_personal_assistant_2026: {
        company: "Personal Project — AI Assistant",
        role: "AI / LLM Engineer",
        period: "2026",
      },
      exp_personal_mobile_2024: {
        company: "Personal Project — Mobile App",
        role: "Full-Stack & ML Engineer",
        period: "2024",
      },
    },
  };

  const DIPLOMA_ENTRIES_BY_LANG = {
    fr: {
      phd: {
        institution: "Clermont INP — École Doctorale des Sciences pour l'Ingénieur",
        degree: "Doctorat en Informatique : Intelligence Artificielle, IoT, Computer Vision",
        year: "2026",
        location: "Clermont-Fd, France",
      },
      engineering: {
        institution: "Grenoble INP — ENSIMAG",
        degree: "Diplôme d'Ingénieur : Génie Logiciel, Modélisation Mathématique, Data Science",
        year: "2020",
        location: "Grenoble, France",
      },
    },
    en: {
      phd: {
        institution: "Clermont INP — Doctoral School of Engineering Sciences",
        degree: "Ph.D. in Computer Science: Artificial Intelligence, IoT, Computer Vision",
        year: "2026",
        location: "Clermont-Ferrand, France",
      },
      engineering: {
        institution: "Grenoble INP — ENSIMAG",
        degree: "M.Eng. in Computer Science: Software Engineering, Mathematical Modeling, Data Science",
        year: "2020",
        location: "Grenoble, France",
      },
    },
  };

  function resolveItemCvLang(item) {
    const raw = (item?.language || item?.tailored_cv?.language || "fr").toLowerCase();
    return raw === "en" ? "en" : "fr";
  }

  function resolveExperienceMeta(expId, includePhd, cvLang = "fr") {
    const table = EXPERIENCE_META_BY_LANG[cvLang === "en" ? "en" : "fr"] || EXPERIENCE_META_BY_LANG.fr;
    const base = table[expId] || { company: expId, role: "", period: "" };
    const role = includePhd && base.roleWithPhd ? base.roleWithPhd : base.role;
    return { ...base, role };
  }

  function resolveDiplomaEntries(cvLang = "fr") {
    return DIPLOMA_ENTRIES_BY_LANG[cvLang === "en" ? "en" : "fr"] || DIPLOMA_ENTRIES_BY_LANG.fr;
  }

  // =========================================================================
  // Translations (EN / FR)
  // =========================================================================
  const I18N = {
    en: {
      appTitle: "Job Offer Matcher",
      appSubtitle:
        "Paste a job offer URL to extract the posting, match it against the atomic experience catalog via hybrid RAG, and generate a strictly grounded adapted CV.",
      apiChecking: "Connecting…",
      apiOnline: "API Ready",
      apiOffline: "Waking / Offline",
      apiUrlLabel: "Backend URL",
      apiKeyLabel: "Optional x-api-key",
      apiKeyPlaceholder: "Not needed in public mode",
      testConn: "Test Connection",
      offerUrlLabel: "Job Offer URL",
      offerUrlPlaceholder: "https://www.welcometothejungle.com/fr/companies/...",
      offerUrlHint:
        "Supports LinkedIn, Indeed, HelloWork, Welcome to the Jungle, and direct company career pages.",
      pipelineParams: "Advanced & API Settings",
      cvLangLabel: "CV Language",
      cvLangAuto: "Auto (Match job offer)",
      topNLabel: "Top-N RAG bullets",
      includeCompLabel: "Include [+] complementary catalog bullets",
      runUrlBtn: "Adapt CV",
      runningBtn: "Adapting…",
      howItWorks: "Pipeline",
      step1Title: "URL Extraction & JobSpec",
      step1Desc:
        "Extracts the job posting via Apify (with dedicated LinkedIn & Indeed actors and HTML/JSON-LD fallback), strips sidebars, and isolates must-have skills, tools, responsibilities, education signals, and exact ATS wording.",
      step2Title: "Hybrid RAG Retrieval",
      step2Desc:
        "Retrieves the top atomic experience bullets using multi-query cosine similarity combined with an exact tool overlap bonus, ensuring coverage across all core roles.",
      step3Title: "Zero-Invention CV & LaTeX PDF",
      step3Desc:
        "Synthesizes 20 traceable bullets bound to catalog IDs, adapts diplomas and titles based on PhD fit, flags missing skill gaps transparently, and compiles a ready-to-send LaTeX PDF.",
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
      educationHeading: "Adapted Diplomas",
      phdIncludedBadge: "PhD included",
      phdOmittedBadge: "Engineering degree only",
      clickIdHint: "Click any source ID to inspect catalog evidence",
      gapsHeading: "Missing Gaps (Zero-Invention Guardrail)",
      gapsNote:
        "Required tools or skills absent from catalog.yaml are never fabricated or substituted—they are listed transparently here.",
      specTools: "Detected Tools (Matched vs Missing)",
      specWording: "Exact Offer Wording (ATS)",
      specSkills: "Must-Have Skills",
      specResp: "Key Responsibilities",
      ragNote:
        "Top atomic bullets retrieved by multi-query cosine similarity + exact tool overlap bonus (+0.08 per matched tool).",
      noGaps: "No major gaps detected for this offer.",
      copiedToast: "Tailored CV Markdown copied to clipboard.",
      pdfDownloadedToast: "Compiled LaTeX CV PDF downloaded.",
      texDownloadedToast: "LaTeX CV (.tex) downloaded.",
      pdfFailedErr: "Failed to compile CV PDF.",
      invalidUrlErr: "Please enter a valid job offer URL starting with http:// or https://.",
      stageUrl: "Extracting offer via Apify, running hybrid RAG & tailoring CV…",
      stageHint: "First request after Render sleep may take ~25–50s (cold start + extraction).",
      noResultsMsg: "No adapted CV could be generated from this URL. Please try another posting link.",
    },
    fr: {
      appTitle: "Job Offer Matcher",
      appSubtitle:
        "Collez l'URL d'une offre d'emploi pour extraire l'annonce, la rapprocher du catalogue d'expériences par RAG hybride et générer un CV adapté sans hallucination.",
      apiChecking: "Connexion…",
      apiOnline: "API Prête",
      apiOffline: "Réveil / Hors ligne",
      apiUrlLabel: "URL du backend",
      apiKeyLabel: "Clé x-api-key (optionnelle)",
      apiKeyPlaceholder: "Non requise en mode public",
      testConn: "Tester la connexion",
      offerUrlLabel: "URL de l'offre d'emploi",
      offerUrlPlaceholder: "https://www.welcometothejungle.com/fr/companies/...",
      offerUrlHint:
        "Compatible LinkedIn, Indeed, HelloWork, Welcome to the Jungle et pages carrières directes.",
      pipelineParams: "Paramètres avancés & API",
      cvLangLabel: "Langue du CV",
      cvLangAuto: "Auto (Langue de l'offre)",
      topNLabel: "Top-N bullets RAG",
      includeCompLabel: "Inclure les tâches complémentaires [+] du catalogue",
      runUrlBtn: "Adapter le CV",
      runningBtn: "Adaptation…",
      howItWorks: "Pipeline",
      step1Title: "Extraction URL & JobSpec",
      step1Desc:
        "Extrait l'annonce via Apify (acteurs dédiés LinkedIn & Indeed + repli HTML/JSON-LD), supprime les offres similaires et extrait compétences, outils, missions, diplômes attendus et wording ATS.",
      step2Title: "RAG Hybride",
      step2Desc:
        "Sélectionne les bullets atomiques les plus pertinents par similarité cosinus multi-requêtes + bonus outils exacts, en garantissant la couverture de toutes les expériences clés.",
      step3Title: "CV Zéro Invention & PDF LaTeX",
      step3Desc:
        "Rédige 20 bullets sourcés par ID catalogue, adapte diplômes et titres selon la pertinence du Doctorat, signale les écarts réels et compile un CV PDF LaTeX prêt à envoyer.",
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
      educationHeading: "Diplômes adaptés",
      phdIncludedBadge: "Doctorat inclus",
      phdOmittedBadge: "Diplôme d'ingénieur uniquement",
      clickIdHint: "Cliquez sur un ID source pour afficher la preuve catalogue",
      gapsHeading: "Écarts identifiés (Garde-fou zéro invention)",
      gapsNote:
        "Les outils ou compétences absents de catalog.yaml ne sont jamais inventés ni substitués : ils sont listés ici en toute transparence.",
      specTools: "Outils détectés (Présents vs Manquants)",
      specWording: "Wording exact de l'offre (ATS)",
      specSkills: "Compétences indispensables",
      specResp: "Responsabilités clés",
      ragNote:
        "Meilleurs bullets atomiques remontés par similarité cosinus multi-requêtes + bonus lexical sur les outils exacts (+0.08 par outil).",
      noGaps: "Aucun écart majeur détecté pour cette offre.",
      copiedToast: "CV adapté (Markdown) copié dans le presse-papiers.",
      pdfDownloadedToast: "CV PDF LaTeX compilé et téléchargé.",
      texDownloadedToast: "Source LaTeX (.tex) téléchargée.",
      pdfFailedErr: "Échec de la compilation du CV PDF.",
      invalidUrlErr: "Veuillez saisir une URL d'offre valide commençant par http:// ou https://.",
      stageUrl: "Extraction de l'offre via Apify, RAG hybride & adaptation du CV…",
      stageHint: "La première requête après mise en veille Render peut prendre ~25–50 s.",
      noResultsMsg: "Aucun CV adapté n'a pu être généré depuis cette URL. Essayez un autre lien.",
    },
  };

  // =========================================================================
  // State & Helpers
  // =========================================================================
  let currentLang = localStorage.getItem(LANG_STORAGE_KEY) === "fr" ? "fr" : "en";
  let currentResponse = null;
  let catalogBulletsByLang = { fr: {}, en: {} };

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

  async function syncCatalogProvenance(lang = "fr") {
    const normLang = lang === "en" ? "en" : "fr";
    try {
      const catResp = await fetch(`${getApiBase()}/catalog/summary?language=${normLang}`, {
        headers: buildAuthHeaders(),
      });
      if (catResp.ok) {
        const catData = await catResp.json();
        if (catData && catData.bullets_by_id) {
          catalogBulletsByLang[normLang] = catData.bullets_by_id;
        }
        return catData;
      }
    } catch {
      // Ignore background sync errors
    }
    return null;
  }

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
      catalogBarText.textContent = `${data.catalog_bullets ?? 254} bullets · ${
        data.embedding_model ?? "gemini-embedding-2"
      } · ${modelCount} LLMs`;

      const cat = await syncCatalogProvenance(currentLang);
      if (showFeedback) {
        feedback.textContent = cat
          ? `Connected & synced (${cat.total_bullets} bullets).`
          : "Health OK.";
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

    const payload = {
      url: offerUrl,
      include_complementary: includeComp,
      top_n_bullets: topN,
      language,
    };

    setLoading(true);
    const ctrl = new AbortController();
    const reqTimeout = setTimeout(() => ctrl.abort(), 120000);
    try {
      const resp = await fetch(`${getApiBase()}/jobs/adapt-url`, {
        method: "POST",
        headers: buildAuthHeaders({ "Content-Type": "application/json" }),
        body: JSON.stringify(payload),
        signal: ctrl.signal,
      });

      const body = await resp.json().catch(() => ({}));
      if (!resp.ok) {
        if (resp.status === 401) {
          document.getElementById("advancedDetails").open = true;
        }
        throw new Error(body.detail || `API returned HTTP ${resp.status}`);
      }

      const firstLang = resolveItemCvLang((body.results || [])[0]);
      if (!Object.keys(catalogBulletsByLang[firstLang] || {}).length) {
        await syncCatalogProvenance(firstLang);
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
    const fromRetrieved = (item.retrieved_bullets || []).find((b) => b.id === bulletId);
    if (fromRetrieved) return fromRetrieved;
    const cvLang = resolveItemCvLang(item);
    if (catalogBulletsByLang[cvLang]?.[bulletId]) return catalogBulletsByLang[cvLang][bulletId];
    const otherLang = cvLang === "en" ? "fr" : "en";
    if (catalogBulletsByLang[otherLang]?.[bulletId]) return catalogBulletsByLang[otherLang][bulletId];
    return null;
  }

  function buildMarkdownForOffer(item) {
    const cv = item.tailored_cv;
    const cvLang = resolveItemCvLang(item);
    const isEn = cvLang === "en";
    const diplomas = resolveDiplomaEntries(cvLang);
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
      const meta = resolveExperienceMeta(expId, includePhd, cvLang);
      lines.push(`\n### ${meta.company}${meta.role ? " — " + meta.role : ""} (${meta.period})`);
      bullets.forEach((b) => {
        lines.push(`- ${b.rewritten_text} _[${b.source_bullet_ids.join(", ")}]_`);
      });
    });

    lines.push("", isEn ? "## Education" : "## Diplômes");
    if (includePhd) {
      lines.push(`- **${diplomas.phd.institution}** (${diplomas.phd.year}) — ${diplomas.phd.degree}`);
    }
    lines.push(
      `- **${diplomas.engineering.institution}** (${diplomas.engineering.year}) — ${diplomas.engineering.degree}`
    );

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
    const diplomas = resolveDiplomaEntries(cvLang);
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
      const meta = resolveExperienceMeta(expId, includePhd, cvLang);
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

    // Adapted Diplomas / Education
    const eduSec = document.createElement("section");
    eduSec.className = "jm-cv-education";
    const diplomasToShow = includePhd
      ? [diplomas.phd, diplomas.engineering]
      : [diplomas.engineering];
    const diplomasHtml = diplomasToShow
      .map(
        (d) => `
          <div class="jm-edu-item">
            <div class="jm-edu-item__top">
              <strong>${escapeHtml(d.institution)}</strong>
              <span class="jm-exp-group__period">${escapeHtml(d.year)} · ${escapeHtml(d.location)}</span>
            </div>
            <p class="jm-edu-item__degree">${escapeHtml(d.degree)}</p>
          </div>
        `
      )
      .join("");
    eduSec.innerHTML = `
      <div class="jm-block-header">
        <h3 class="jm-block-label">${escapeHtml(t("educationHeading"))}</h3>
        <span class="${includePhd ? "jm-ok-chip" : "jm-rag-pill"}">${escapeHtml(
          t(includePhd ? "phdIncludedBadge" : "phdOmittedBadge")
        )}</span>
      </div>
      ${cv.phd_rationale ? `<p class="jm-gaps-note">${escapeHtml(cv.phd_rationale)}</p>` : ""}
      <div class="jm-edu-list">${diplomasHtml}</div>
    `;
    viewCv.appendChild(eduSec);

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
                <span class="jm-block-hint"> · ${escapeHtml(b.company)} (${escapeHtml(b.period)})</span>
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
      const fallbackName = `CV_Samy_Benhoussa_${idx + 1}.tex`;
      if (item.cv_tex) {
        triggerBlobDownload(new Blob([item.cv_tex], { type: "application/x-tex;charset=utf-8" }), fallbackName);
        showToast(t("texDownloadedToast"));
        return;
      }
      try {
        const resp = await fetch(`${getApiBase()}/cv/tex`, {
          method: "POST",
          headers: buildAuthHeaders({ "Content-Type": "application/json" }),
          body: JSON.stringify({
            tailored_cv: item.tailored_cv,
            company: item.job_spec?.company || item.offer?.company || "",
            language: cvLang,
          }),
        });
        if (!resp.ok) {
          const errBody = await resp.json().catch(() => ({}));
          throw new Error(errBody.detail || `HTTP ${resp.status}`);
        }
        const blob = await resp.blob();
        triggerBlobDownload(blob, extractFilenameFromHeader(resp, fallbackName));
        showToast(t("texDownloadedToast"));
      } catch (err) {
        showError(err.message || t("pdfFailedErr"));
      }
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
      const originalText = pdfBtn.textContent;
      pdfBtn.disabled = true;
      pdfBtn.textContent = t("downloadingPdf");
      try {
        const resp = await fetch(`${getApiBase()}/cv/pdf`, {
          method: "POST",
          headers: buildAuthHeaders({ "Content-Type": "application/json" }),
          body: JSON.stringify({
            tailored_cv: item.tailored_cv,
            company: item.job_spec?.company || item.offer?.company || "",
            language: cvLang,
          }),
        });
        if (!resp.ok) {
          const errBody = await resp.json().catch(() => ({}));
          throw new Error(errBody.detail || `HTTP ${resp.status}`);
        }
        const blob = await resp.blob();
        const filename = extractFilenameFromHeader(resp, `CV_Samy_Benhoussa_${idx + 1}.pdf`);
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
})();
