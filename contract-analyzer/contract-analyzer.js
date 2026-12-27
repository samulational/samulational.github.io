(() => {
  // =========================================================================
  // Configuration
  // =========================================================================
  const DEFAULT_API_BASE = "https://contract-analyzer-backend-quag.onrender.com";
  const urlParams = new URLSearchParams(window.location.search);
  const STORAGE_API_KEY = "ca-api-url";
  const SESSION_KEY_STORAGE = "ca-x-api-key";
  const LANG_STORAGE_KEY = "ca-lang";

  const I18N = {
    en: {
      apiChecking: "Connecting…",
      apiOnline: "Backend online",
      apiOffline: "Backend sleeping / offline",
      appTitle: "Contract Analysis Assistant",
      appSubtitle:
        "Upload a contract (PDF, DOCX, TXT, MD) to run a one-click legal compliance audit or ask clause-by-clause questions grounded in live official legal sources.",
      activeSessionLabel: "Active Session",
      noSessionOption: "No session yet — create one below",
      newSessionBtn: "+ New Session",
      deleteSessionBtn: "Delete",
      sessionTitleLabel: "Session Title",
      sessionTitlePlaceholder: "Employment Contract Review",
      jurisdictionLabel: "Jurisdiction",
      contractTypeLabel: "Contract Type",
      createSessionBtn: "Create Session",
      uploadTitle: "Attach contract documents",
      uploadHint: "Drop a legal contract (.pdf, .docx, .txt, or .md, max 15 MB) — non-contract files are automatically rejected.",
      browseFileBtn: "Upload File",
      auditFocusLabel: "1-Click Audit Focus (optional)",
      auditFocusPlaceholder: "e.g. non-compete clause, liability cap, IP ownership, termination notice...",
      runAuditBtn: "1-Click Legal Audit",
      advancedSettings: "Orchestration & API Settings",
      modeLabel: "Orchestration Mode",
      modeAuto: "Auto (Gemini research + Groq synthesis)",
      modeGemini: "Gemini (1M context + Google Search)",
      modeGroq: "Groq (BM25 excerpts + browser_search)",
      webSearchLabel: "Enable live legal web search grounding",
      apiUrlLabel: "Backend URL",
      apiKeyLabel: "Optional X-API-Key",
      apiKeyPlaceholder: "Not needed if APP_API_KEY is unset",
      testConn: "Test Connection",
      chatHeading: "Contract Q&A & Audit Thread",
      chatSubEmpty: "Upload a document or ask any legal question to start.",
      chatPlaceholder: "Ask a question about a clause, obligation, or legal compliance point...",
      sendBtn: "Send",
      disclaimer:
        "Legal notice: Contract Analysis Assistant provides AI-assisted legal analysis for informational purposes only and does not replace a qualified attorney.",
      howItWorks: "Architecture",
      step1Title: "Document Extraction & BM25 Retrieval",
      step1Desc:
        "Extracts text and tables from PDF, DOCX, TXT, and Markdown contracts (up to 15 MB), splits them into overlapping clause-aware chunks, and ranks excerpts with a lightweight pure-Python BM25 scorer.",
      step2Title: "Dual-LLM Orchestration & Live Legal Grounding",
      step2Desc:
        "In Auto mode, Gemini (1M context) reads the full contract and queries official legal portals via Google Search Grounding, then Groq synthesizes an actionable brief with automatic TPM guardrails and resilient fallback.",
      step3Title: "Zero-Invention Audit & Verified Citations",
      step3Desc:
        "Separates contractual wording, verified law and case law, concrete risks, and redline proposals, attaching every verified official URL and search query directly below each response.",
      sourcesLabel: "Verified Legal Sources",
      queriesLabel: "Search Queries Executed",
      youLabel: "You",
      assistantLabel: "Contract Analysis Assistant",
      uploadingStage: "Validating & indexing contract…",
      uploadingMsg: "Checking that the document is a legal contract, extracting text, and indexing clauses for BM25 retrieval.",
      auditingStage: "Running 1-click legal audit…",
      auditingMsg: "Reviewing all clauses and checking official legal sources in real time (Render free instances may take ~30s on cold start).",
      chatStage: "Analyzing legal question…",
      chatMsg: "Grounding answer against uploaded contracts and official legal portals.",
      toastSessionCreated: "Session created.",
      toastSessionDeleted: "Session deleted.",
      toastUploaded: "Contract uploaded and indexed.",
      toastContractDeleted: "Contract removed.",
      toastConnOk: "Connected to Contract Analysis Assistant backend.",
    },
    fr: {
      apiChecking: "Connexion…",
      apiOnline: "Backend en ligne",
      apiOffline: "Backend en veille / hors ligne",
      appTitle: "Contract Analysis Assistant",
      appSubtitle:
        "Téléversez un contrat (PDF, DOCX, TXT, MD) pour lancer un audit juridique complet en 1 clic ou poser vos questions clause par clause avec recherche web officielle en temps réel.",
      activeSessionLabel: "Session active",
      noSessionOption: "Aucune session — créez-en une ci-dessous",
      newSessionBtn: "+ Nouvelle session",
      deleteSessionBtn: "Supprimer",
      sessionTitleLabel: "Titre de la session",
      sessionTitlePlaceholder: "Revue contrat de travail CDI",
      jurisdictionLabel: "Juridiction",
      contractTypeLabel: "Type de contrat",
      createSessionBtn: "Créer la session",
      uploadTitle: "Joindre vos contrats",
      uploadHint: "Glissez un contrat juridique (.pdf, .docx, .txt ou .md, 15 Mo max) — les documents non contractuels sont automatiquement refusés.",
      browseFileBtn: "Téléverser un fichier",
      auditFocusLabel: "Points d'attention de l'audit (optionnel)",
      auditFocusPlaceholder: "ex. clause de non-concurrence, plafond de responsabilité, PI, préavis...",
      runAuditBtn: "Audit juridique 1 clic",
      advancedSettings: "Orchestration & Paramètres API",
      modeLabel: "Mode d'orchestration",
      modeAuto: "Auto (recherche Gemini + synthèse Groq)",
      modeGemini: "Gemini (contexte 1M + Google Search)",
      modeGroq: "Groq (extraits BM25 + browser_search)",
      webSearchLabel: "Activer la recherche web juridique en temps réel",
      apiUrlLabel: "URL du backend",
      apiKeyLabel: "Clé X-API-Key (optionnelle)",
      apiKeyPlaceholder: "Inutile si APP_API_KEY est vide",
      testConn: "Tester la connexion",
      chatHeading: "Fil d'analyse & Q&R juridique",
      chatSubEmpty: "Téléversez un contrat ou posez directement une question juridique.",
      chatPlaceholder: "Posez une question sur une clause, une obligation ou un point de conformité...",
      sendBtn: "Envoyer",
      disclaimer:
        "Avertissement légal : Contract Analysis Assistant fournit une aide à l'analyse par IA à titre informatif et ne remplace pas un avocat.",
      howItWorks: "Architecture",
      step1Title: "Extraction documentaire & Scoring BM25",
      step1Desc:
        "Extrait texte et tableaux des contrats PDF, DOCX, TXT et Markdown (jusqu'à 15 Mo), découpe par clauses avec recouvrement et classe les extraits par scoring lexical BM25 pur Python.",
      step2Title: "Orchestration Dual-LLM & Recherche juridique temps réel",
      step2Desc:
        "En mode Auto, Gemini (contexte 1M) lit le contrat intégral et interroge les portails officiels via Google Search Grounding, puis Groq structure la réponse avec garde-fou TPM et fallback résilient.",
      step3Title: "Audit anti-hallucination & Sources vérifiées",
      step3Desc:
        "Distingue ce qui est écrit dans le contrat, le droit vérifié, les risques concrets et les reformulations proposées, en affichant les URLs officielles et requêtes exécutées sous chaque réponse.",
      sourcesLabel: "Sources juridiques vérifiées",
      queriesLabel: "Requêtes de recherche exécutées",
      youLabel: "Vous",
      assistantLabel: "Contract Analysis Assistant",
      uploadingStage: "Vérification et indexation du contrat…",
      uploadingMsg: "Contrôle qu'il s'agit bien d'un contrat juridique, extraction du texte et indexation BM25.",
      auditingStage: "Audit juridique complet en cours…",
      auditingMsg: "Analyse de toutes les clauses et vérification sur les sources officielles (le réveil à froid Render peut prendre ~30 s).",
      chatStage: "Analyse juridique en cours…",
      chatMsg: "Vérification sur vos contrats et sur les sources juridiques officielles.",
      toastSessionCreated: "Session créée.",
      toastSessionDeleted: "Session supprimée.",
      toastUploaded: "Contrat téléversé et indexé.",
      toastContractDeleted: "Contrat supprimé.",
      toastConnOk: "Connecté au backend Contract Analysis Assistant.",
    },
  };

  // =========================================================================
  // State & DOM Refs
  // =========================================================================
  const state = {
    lang: localStorage.getItem(LANG_STORAGE_KEY) === "fr" ? "fr" : "en",
    apiBase: (urlParams.get("api") || localStorage.getItem(STORAGE_API_KEY) || DEFAULT_API_BASE).replace(/\/+$/, ""),
    apiKey: sessionStorage.getItem(SESSION_KEY_STORAGE) || "",
    sessions: [],
    activeSessionId: null,
    activeSession: null,
    busy: false,
  };

  const $ = (id) => document.getElementById(id);

  const els = {
    apiStatusPill: $("apiStatusPill"),
    apiStatusText: $("apiStatusText"),
    providerMetaBar: $("providerMetaBar"),
    providerMetaText: $("providerMetaText"),
    sessionSelect: $("sessionSelect"),
    toggleNewSessionBtn: $("toggleNewSessionBtn"),
    deleteSessionBtn: $("deleteSessionBtn"),
    newSessionPanel: $("newSessionPanel"),
    newSessionTitle: $("newSessionTitle"),
    jurisdictionSelect: $("jurisdictionSelect"),
    contractTypeSelect: $("contractTypeSelect"),
    createSessionBtn: $("createSessionBtn"),
    uploadDropzone: $("uploadDropzone"),
    contractFileInput: $("contractFileInput"),
    browseFileBtn: $("browseFileBtn"),
    contractsList: $("contractsList"),
    auditFocusInput: $("auditFocusInput"),
    runAuditBtn: $("runAuditBtn"),
    modeSelect: $("modeSelect"),
    webSearchCheckbox: $("webSearchCheckbox"),
    apiUrlInput: $("apiUrlInput"),
    apiKeyInput: $("apiKeyInput"),
    toggleKeyBtn: $("toggleKeyBtn"),
    testConnBtn: $("testConnBtn"),
    connFeedback: $("connFeedback"),
    progressCard: $("progressCard"),
    progressStage: $("progressStage"),
    progressMsg: $("progressMsg"),
    errorBanner: $("errorBanner"),
    chatSessionTitle: $("chatSessionTitle"),
    chatSessionMeta: $("chatSessionMeta"),
    messagesContainer: $("messagesContainer"),
    chatForm: $("chatForm"),
    chatInput: $("chatInput"),
    sendChatBtn: $("sendChatBtn"),
    toast: $("toast"),
  };

  function t(key) {
    return (I18N[state.lang] && I18N[state.lang][key]) || I18N.en[key] || key;
  }

  // =========================================================================
  // UI Utilities
  // =========================================================================
  let toastTimer = null;
  function showToast(message) {
    els.toast.textContent = message;
    els.toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      els.toast.hidden = true;
    }, 3200);
  }

  function showError(message) {
    if (!message) {
      els.errorBanner.hidden = true;
      els.errorBanner.textContent = "";
      return;
    }
    els.errorBanner.textContent = message;
    els.errorBanner.hidden = false;
  }

  function setBusy(busy, stageText = "", msgText = "") {
    state.busy = busy;
    els.progressCard.hidden = !busy;
    if (busy) {
      els.progressStage.textContent = stageText;
      els.progressMsg.textContent = msgText;
    }
    els.sendChatBtn.disabled = busy;
    els.createSessionBtn.disabled = busy;
    els.browseFileBtn.disabled = busy;
    updateAuditButtonState();
  }

  function updateAuditButtonState() {
    const hasContracts = Boolean(state.activeSession && state.activeSession.contracts && state.activeSession.contracts.length > 0);
    els.runAuditBtn.disabled = state.busy || !hasContracts;
  }

  function applyI18n() {
    document.documentElement.lang = state.lang;
    document.querySelectorAll("[data-lx-i18n]").forEach((node) => {
      const key = node.getAttribute("data-lx-i18n");
      if (key) node.textContent = t(key);
    });
    document.querySelectorAll("[data-lx-placeholder]").forEach((node) => {
      const key = node.getAttribute("data-lx-placeholder");
      if (key) node.setAttribute("placeholder", t(key));
    });
    document.querySelectorAll(".lx-lang-btn").forEach((btn) => {
      const active = btn.getAttribute("data-lang-option") === state.lang;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", String(active));
    });
    renderSessionHeader();
    renderMessages();
  }

  // =========================================================================
  // Safe Markdown Renderer (headings, lists, tables, links, inline formatting)
  // =========================================================================
  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function renderInline(text) {
    let out = escapeHtml(text);
    // Markdown links [label](https://...)
    out = out.replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, (_m, label, url) => {
      return `<a href="${url}" target="_blank" rel="noopener noreferrer">${label}</a>`;
    });
    // Bare URLs
    out = out.replace(/(^|[\s(])(https?:\/\/[^\s<)]+)/g, (_m, pre, url) => {
      return `${pre}<a href="${url}" target="_blank" rel="noopener noreferrer">${url}</a>`;
    });
    out = out.replace(/`([^`]+)`/g, "<code>$1</code>");
    out = out.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
    out = out.replace(/\*([^*]+)\*/g, "<em>$1</em>");
    return out;
  }

  function renderMarkdown(md) {
    const lines = String(md || "").replace(/\r\n/g, "\n").split("\n");
    const html = [];
    let i = 0;

    while (i < lines.length) {
      const line = lines[i].trimEnd();

      if (!line.trim()) {
        i++;
        continue;
      }

      // Headings
      const hMatch = line.match(/^(#{1,4})\s+(.+)$/);
      if (hMatch) {
        const level = Math.min(4, hMatch[1].length);
        html.push(`<h${level}>${renderInline(hMatch[2])}</h${level}>`);
        i++;
        continue;
      }

      // Markdown table
      if (line.includes("|") && i + 1 < lines.length && /^\s*\|?[\s:-]+\|[\s|:-]*$/.test(lines[i + 1])) {
        const splitRow = (row) =>
          row.trim().replace(/^\|/, "").replace(/\|$/, "").split("|").map((c) => c.trim());
        const headers = splitRow(line);
        i += 2;
        const rows = [];
        while (i < lines.length && lines[i].includes("|") && lines[i].trim()) {
          rows.push(splitRow(lines[i]));
          i++;
        }
        const thead = `<thead><tr>${headers.map((h) => `<th>${renderInline(h)}</th>`).join("")}</tr></thead>`;
        const tbody = `<tbody>${rows
          .map((r) => `<tr>${headers.map((_, idx) => `<td>${renderInline(r[idx] || "")}</td>`).join("")}</tr>`)
          .join("")}</tbody>`;
        html.push(`<div class="lx-table-wrap"><table>${thead}${tbody}</table></div>`);
        continue;
      }

      // Unordered list
      if (/^\s*[-*•]\s+/.test(line)) {
        const items = [];
        while (i < lines.length && /^\s*[-*•]\s+/.test(lines[i])) {
          items.push(`<li>${renderInline(lines[i].replace(/^\s*[-*•]\s+/, ""))}</li>`);
          i++;
        }
        html.push(`<ul>${items.join("")}</ul>`);
        continue;
      }

      // Ordered list
      if (/^\s*\d+\.\s+/.test(line)) {
        const items = [];
        while (i < lines.length && /^\s*\d+\.\s+/.test(lines[i])) {
          items.push(`<li>${renderInline(lines[i].replace(/^\s*\d+\.\s+/, ""))}</li>`);
          i++;
        }
        html.push(`<ol>${items.join("")}</ol>`);
        continue;
      }

      // Paragraph
      const paraLines = [];
      while (
        i < lines.length &&
        lines[i].trim() &&
        !/^(#{1,4})\s+/.test(lines[i]) &&
        !/^\s*[-*•]\s+/.test(lines[i]) &&
        !/^\s*\d+\.\s+/.test(lines[i])
      ) {
        paraLines.push(renderInline(lines[i]));
        i++;
      }
      html.push(`<p>${paraLines.join("<br>")}</p>`);
    }

    return html.join("");
  }

  // =========================================================================
  // API Helpers
  // =========================================================================
  function buildHeaders(extra = {}) {
    const h = { ...extra };
    if (state.apiKey) h["X-API-Key"] = state.apiKey;
    return h;
  }

  async function apiFetch(path, options = {}) {
    const url = `${state.apiBase}${path}`;
    const res = await fetch(url, {
      ...options,
      headers: buildHeaders(options.headers || {}),
    });
    const text = await res.text();
    let data = null;
    try {
      data = text ? JSON.parse(text) : null;
    } catch {
      data = { detail: text };
    }
    if (!res.ok) {
      throw new Error((data && data.detail) || `HTTP ${res.status}`);
    }
    return data;
  }

  async function checkHealth(showFeedback = false) {
    els.apiStatusPill.className = "lx-status-pill lx-status-pill--checking";
    els.apiStatusText.textContent = t("apiChecking");
    try {
      const data = await apiFetch("/api/health");
      els.apiStatusPill.className = "lx-status-pill lx-status-pill--online";
      els.apiStatusText.textContent = t("apiOnline");

      const gem = data.providers && data.providers.gemini;
      const grq = data.providers && data.providers.groq;
      const parts = [];
      if (gem) parts.push(`Gemini (${gem.model}): ${gem.available ? "ready" : "unconfigured"}`);
      if (grq) parts.push(`Groq (${grq.model}): ${grq.available ? "ready" : "unconfigured"}`);
      if (parts.length) {
        els.providerMetaText.textContent = parts.join(" · ");
        els.providerMetaBar.hidden = false;
      }
      if (showFeedback) {
        els.connFeedback.textContent = t("toastConnOk");
        showToast(t("toastConnOk"));
      }
      return true;
    } catch (err) {
      els.apiStatusPill.className = "lx-status-pill lx-status-pill--offline";
      els.apiStatusText.textContent = t("apiOffline");
      els.providerMetaBar.hidden = true;
      if (showFeedback) {
        els.connFeedback.textContent = err.message;
      }
      return false;
    }
  }

  // =========================================================================
  // Sessions, Contracts & Messages Rendering
  // =========================================================================
  async function loadSessions() {
    try {
      const list = await apiFetch("/api/sessions");
      state.sessions = Array.isArray(list) ? list : [];
      renderSessionDropdown();
      if (state.activeSessionId && state.sessions.some((s) => s.id === state.activeSessionId)) {
        await selectSession(state.activeSessionId);
      } else if (state.sessions.length > 0 && !state.activeSessionId) {
        await selectSession(state.sessions[0].id);
      } else {
        state.activeSessionId = null;
        state.activeSession = null;
        els.newSessionPanel.hidden = false;
        renderSessionHeader();
        renderContracts();
        renderMessages();
      }
    } catch {
      // Backend may be sleeping/offline; leave clean empty UI
    }
  }

  function renderSessionDropdown() {
    const sel = els.sessionSelect;
    sel.innerHTML = "";
    if (!state.sessions.length) {
      const opt = document.createElement("option");
      opt.value = "";
      opt.textContent = t("noSessionOption");
      sel.appendChild(opt);
      els.deleteSessionBtn.hidden = true;
      return;
    }
    state.sessions.forEach((s) => {
      const opt = document.createElement("option");
      opt.value = s.id;
      opt.textContent = `${s.title} (${s.jurisdiction} · ${s.contract_count} doc)`;
      if (s.id === state.activeSessionId) opt.selected = true;
      sel.appendChild(opt);
    });
    els.deleteSessionBtn.hidden = !state.activeSessionId;
  }

  async function selectSession(sessionId) {
    if (!sessionId) return;
    state.activeSessionId = sessionId;
    const detail = await apiFetch(`/api/sessions/${sessionId}`);
    state.activeSession = detail;
    els.newSessionPanel.hidden = true;
    renderSessionDropdown();
    renderSessionHeader();
    renderContracts();
    renderMessages();
    updateAuditButtonState();
  }

  function renderSessionHeader() {
    if (!state.activeSession) {
      els.chatSessionTitle.textContent = t("chatHeading");
      els.chatSessionMeta.textContent = t("chatSubEmpty");
      return;
    }
    const s = state.activeSession;
    els.chatSessionTitle.textContent = s.title;
    els.chatSessionMeta.textContent = `${s.jurisdiction} · ${s.contract_type} · ${s.contracts.length} doc(s)`;
  }

  function renderContracts() {
    const list = (state.activeSession && state.activeSession.contracts) || [];
    els.contractsList.innerHTML = "";
    els.contractsList.hidden = list.length === 0;
    list.forEach((c) => {
      const pill = document.createElement("div");
      pill.className = "lx-contract-pill";
      const charsK = c.char_count >= 1000 ? `${(c.char_count / 1000).toFixed(1)}k` : String(c.char_count);
      pill.innerHTML = `
        <span>${escapeHtml(c.filename)}</span>
        <span class="lx-contract-pill__meta">${charsK} ch · ${c.chunk_count} chunks</span>
      `;
      const del = document.createElement("button");
      del.type = "button";
      del.className = "lx-contract-pill__del";
      del.title = "Remove";
      del.textContent = "×";
      del.addEventListener("click", () => deleteContract(c.id));
      pill.appendChild(del);
      els.contractsList.appendChild(pill);
    });
    updateAuditButtonState();
  }

  function renderMessages() {
    const messages = (state.activeSession && state.activeSession.messages) || [];
    els.messagesContainer.innerHTML = "";
    messages.forEach((msg) => {
      const card = document.createElement("article");
      card.className = `lx-msg lx-msg--${msg.role}`;

      const head = document.createElement("div");
      head.className = "lx-msg__head";
      const roleSpan = document.createElement("span");
      roleSpan.className = "lx-msg__role";
      roleSpan.textContent = msg.role === "user" ? t("youLabel") : t("assistantLabel");
      head.appendChild(roleSpan);

      if (msg.provider || msg.model) {
        const badge = document.createElement("span");
        badge.className = "lx-msg__badge";
        badge.textContent = `${msg.provider || ""}${msg.model ? " · " + msg.model : ""}`;
        head.appendChild(badge);
      }
      card.appendChild(head);

      const body = document.createElement("div");
      body.className = "lx-md";
      body.innerHTML = msg.role === "assistant" ? renderMarkdown(msg.content) : `<p>${escapeHtml(msg.content).replace(/\n/g, "<br>")}</p>`;
      card.appendChild(body);

      if ((msg.sources && msg.sources.length) || (msg.search_queries && msg.search_queries.length)) {
        const footer = document.createElement("div");
        footer.className = "lx-msg__sources";

        if (msg.sources && msg.sources.length) {
          const lbl = document.createElement("div");
          lbl.className = "lx-sources-label";
          lbl.textContent = `${t("sourcesLabel")} (${msg.sources.length})`;
          footer.appendChild(lbl);

          const grid = document.createElement("div");
          grid.className = "lx-sources-grid";
          msg.sources.forEach((src) => {
            const a = document.createElement("a");
            a.className = "lx-source-chip";
            a.href = src.url;
            a.target = "_blank";
            a.rel = "noopener noreferrer";
            a.textContent = src.title || src.domain || src.url;
            grid.appendChild(a);
          });
          footer.appendChild(grid);
        }

        if (msg.search_queries && msg.search_queries.length) {
          const qlbl = document.createElement("div");
          qlbl.className = "lx-sources-label";
          qlbl.textContent = t("queriesLabel");
          footer.appendChild(qlbl);

          const qgrid = document.createElement("div");
          qgrid.className = "lx-sources-grid";
          msg.search_queries.forEach((q) => {
            const span = document.createElement("span");
            span.className = "lx-query-pill";
            span.textContent = q;
            qgrid.appendChild(span);
          });
          footer.appendChild(qgrid);
        }

        card.appendChild(footer);
      }

      els.messagesContainer.appendChild(card);
    });
    els.messagesContainer.scrollTop = els.messagesContainer.scrollHeight;
  }

  // =========================================================================
  // Actions
  // =========================================================================
  async function createSession() {
    showError("");
    const title = els.newSessionTitle.value.trim() || (state.lang === "fr" ? "Analyse de contrat" : "Contract Review");
    const jurisdiction = els.jurisdictionSelect.value;
    const contract_type = els.contractTypeSelect.value;
    try {
      const created = await apiFetch("/api/sessions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, jurisdiction, contract_type }),
      });
      els.newSessionTitle.value = "";
      await loadSessions();
      await selectSession(created.id);
      showToast(t("toastSessionCreated"));
      return created.id;
    } catch (err) {
      showError(err.message);
      return null;
    }
  }

  async function deleteActiveSession() {
    if (!state.activeSessionId) return;
    showError("");
    try {
      await apiFetch(`/api/sessions/${state.activeSessionId}`, { method: "DELETE" });
      state.activeSessionId = null;
      state.activeSession = null;
      await loadSessions();
      showToast(t("toastSessionDeleted"));
    } catch (err) {
      showError(err.message);
    }
  }

  async function uploadFile(file) {
    if (!file) return;
    showError("");
    let sessionId = state.activeSessionId;
    if (!sessionId) {
      sessionId = await createSession();
      if (!sessionId) return;
    }
    setBusy(true, t("uploadingStage"), t("uploadingMsg"));
    try {
      const form = new FormData();
      form.append("file", file);
      await apiFetch(`/api/sessions/${sessionId}/contracts`, {
        method: "POST",
        body: form,
      });
      await selectSession(sessionId);
      showToast(t("toastUploaded"));
    } catch (err) {
      showError(err.message);
    } finally {
      els.contractFileInput.value = "";
      setBusy(false);
    }
  }

  async function deleteContract(contractId) {
    if (!state.activeSessionId) return;
    showError("");
    try {
      await apiFetch(`/api/sessions/${state.activeSessionId}/contracts/${contractId}`, {
        method: "DELETE",
      });
      await selectSession(state.activeSessionId);
      showToast(t("toastContractDeleted"));
    } catch (err) {
      showError(err.message);
    }
  }

  async function runAudit() {
    if (!state.activeSessionId || state.busy) return;
    showError("");
    setBusy(true, t("auditingStage"), t("auditingMsg"));
    try {
      await apiFetch(`/api/sessions/${state.activeSessionId}/analyze`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: els.modeSelect.value,
          use_web_search: els.webSearchCheckbox.checked,
          focus: els.auditFocusInput.value.trim(),
        }),
      });
      await selectSession(state.activeSessionId);
    } catch (err) {
      showError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function sendChat(messageText) {
    const message = (messageText || "").trim();
    if (!message || state.busy) return;
    showError("");
    setBusy(true, t("chatStage"), t("chatMsg"));
    try {
      const resp = await apiFetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          session_id: state.activeSessionId || null,
          message,
          mode: els.modeSelect.value,
          use_web_search: els.webSearchCheckbox.checked,
          jurisdiction: els.jurisdictionSelect.value,
          contract_type: els.contractTypeSelect.value,
        }),
      });
      els.chatInput.value = "";
      state.activeSessionId = resp.session_id;
      await loadSessions();
    } catch (err) {
      showError(err.message);
    } finally {
      setBusy(false);
    }
  }

  // =========================================================================
  // Event Wiring & Bootstrap
  // =========================================================================
  els.apiUrlInput.value = state.apiBase;
  els.apiKeyInput.value = state.apiKey;

  document.querySelectorAll(".lx-lang-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.lang = btn.getAttribute("data-lang-option") === "fr" ? "fr" : "en";
      localStorage.setItem(LANG_STORAGE_KEY, state.lang);
      applyI18n();
    });
  });

  els.toggleNewSessionBtn.addEventListener("click", () => {
    els.newSessionPanel.hidden = !els.newSessionPanel.hidden;
  });

  els.createSessionBtn.addEventListener("click", createSession);
  els.deleteSessionBtn.addEventListener("click", deleteActiveSession);

  els.sessionSelect.addEventListener("change", () => {
    if (els.sessionSelect.value) selectSession(els.sessionSelect.value);
  });

  els.browseFileBtn.addEventListener("click", () => els.contractFileInput.click());
  els.contractFileInput.addEventListener("change", () => {
    if (els.contractFileInput.files && els.contractFileInput.files[0]) {
      uploadFile(els.contractFileInput.files[0]);
    }
  });

  ["dragenter", "dragover"].forEach((evt) => {
    els.uploadDropzone.addEventListener(evt, (e) => {
      e.preventDefault();
      els.uploadDropzone.classList.add("is-dragover");
    });
  });
  ["dragleave", "drop"].forEach((evt) => {
    els.uploadDropzone.addEventListener(evt, (e) => {
      e.preventDefault();
      els.uploadDropzone.classList.remove("is-dragover");
    });
  });
  els.uploadDropzone.addEventListener("drop", (e) => {
    const file = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
    if (file) uploadFile(file);
  });

  els.runAuditBtn.addEventListener("click", runAudit);

  els.chatForm.addEventListener("submit", (e) => {
    e.preventDefault();
    sendChat(els.chatInput.value);
  });

  els.chatInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendChat(els.chatInput.value);
    }
  });

  els.apiUrlInput.addEventListener("change", () => {
    const cleaned = els.apiUrlInput.value.trim().replace(/\/+$/, "");
    if (cleaned) {
      state.apiBase = cleaned;
      localStorage.setItem(STORAGE_API_KEY, cleaned);
    }
  });

  els.apiKeyInput.addEventListener("change", () => {
    state.apiKey = els.apiKeyInput.value.trim();
    if (state.apiKey) sessionStorage.setItem(SESSION_KEY_STORAGE, state.apiKey);
    else sessionStorage.removeItem(SESSION_KEY_STORAGE);
  });

  els.toggleKeyBtn.addEventListener("click", () => {
    els.apiKeyInput.type = els.apiKeyInput.type === "password" ? "text" : "password";
  });

  els.testConnBtn.addEventListener("click", async () => {
    const cleaned = els.apiUrlInput.value.trim().replace(/\/+$/, "");
    if (cleaned) {
      state.apiBase = cleaned;
      localStorage.setItem(STORAGE_API_KEY, cleaned);
    }
    state.apiKey = els.apiKeyInput.value.trim();
    const ok = await checkHealth(true);
    if (ok && (!window.ProjectAuth || window.ProjectAuth.isAuthenticated())) {
      await loadSessions();
    }
  });

  // Init
  applyI18n();
  checkHealth(false);
  if (window.ProjectAuth) {
    window.ProjectAuth.init({
      authBase: "https://dratesammy--contract-analyzer-auth-api.us-east.modal.run",
      getApiBase: () => state.apiBase,
      projectName: "Contract Analysis Assistant",
      langStorageKey: LANG_STORAGE_KEY,
      headerControlsSelector: ".lx-header-controls",
      onAuthenticated: () => {
        loadSessions();
      },
    });
  } else {
    checkHealth(false).then((ok) => {
      if (ok) loadSessions();
    });
  }
})();
