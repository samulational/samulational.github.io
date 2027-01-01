(() => {
  // =========================================================================
  // Configuration
  // =========================================================================
  const DEFAULT_API_BASE = "https://dratesammy--irrigation-advisor-api.us-east.modal.run";
  const LANG_STORAGE_KEY = "ci-lang";
  const urlParams = new URLSearchParams(window.location.search);
  const API_BASE = (urlParams.get("api") || DEFAULT_API_BASE).replace(/\/+$/, "");

  const FRANCE_BOUNDS = { minLon: -5.5, minLat: 41.2, maxLon: 9.8, maxLat: 51.3 };

  // Verified Puy-de-Dôme (63) agricultural demo parcels near Clermont-Ferrand (real IGN RPG interior points)
  const PRESETS = {
    limagne: {
      center: [45.878230, 3.171155],
      zoom: 16,
      point: [45.878230, 3.171155],
    },
    val_allier: {
      center: [45.790154, 3.280218],
      zoom: 16,
      point: [45.790154, 3.280218],
    },
    sarlieve: {
      center: [45.728274, 3.157746],
      zoom: 16,
      point: [45.728274, 3.157746],
    },
    cotes_auvergne: {
      center: [45.735948, 3.122892],
      zoom: 16,
      point: [45.735948, 3.122892],
    },
  };

  const FAMILY_COLORS = {
    annual_field: "#d97706",
    grassland: "#16a34a",
    perennial_row: "#7c3aed",
    vegetable: "#ea580c",
    unknown: "#64748b",
  };

  // =========================================================================
  // Translations (EN / FR)
  // =========================================================================
  const I18N = {
    en: {
      appTitle: "Crop Irrigation Advisor",
      appSubtitle:
        "Explore the map, select any agricultural parcel in France, confirm the crop type, and get a clear daily irrigation plan combining satellite imagery and local weather forecasts to save water and protect yields.",
      searchLabel: "Search a French commune or locality",
      searchPlaceholder: "e.g. Clermont-Ferrand, Gerzat, Pont-du-Château…",
      quickZones: "Quick demo parcels:",
      step1Heading: "1. Selected Parcel",
      selectParcelBtn: "Select Parcel on Map",
      changeParcelBtn: "Select Another Parcel",
      cancelSelectBtn: "Cancel Selection",
      selectBannerText: "Click an agricultural parcel on the map to select it",
      cancelSelect: "Cancel (Esc)",
      lookingUpParcel: "Identifying agricultural parcel…",
      notParcelTitle: "Not an agricultural parcel",
      notParcelMsg:
        "No registered agricultural parcel was found at this spot (e.g. road, building, forest, or non-agricultural land). Click inside a highlighted agricultural field.",
      outsideFranceTitle: "Outside Metropolitan France",
      outsideFranceMsg:
        "Agricultural parcel coverage is currently available in Metropolitan France only. Pan back to France and click a field.",
      showRpgLayer: "Show Field Boundaries",
      emptyParcelTitle: "No parcel selected yet",
      emptyParcelBody:
        "Pan and zoom freely on the map, then click \"Select Parcel on Map\" and click any highlighted agricultural field to inspect its details.",
      metaAreaLabel: "Area",
      metaRpgCodeLabel: "Parcel Code",
      metaSuggestedLabel: "Suggested Crop",
      metaGpsLabel: "Location (GPS)",
      clickAnotherHint: "Use \"Select Another Parcel\" to switch",
      openSkyWarning:
        "This parcel category may include covered or greenhouse crops. Satellite readings are only reliable for open-sky fields.",
      configHeading: "2. Crop & Field Parameters",
      cropLabel: "Crop / plantation type",
      advancedOptions: "Field & Irrigation Parameters (Optional)",
      optSoilTexture: "Soil texture",
      soilDefault: "Default (140 mm/m)",
      soilSandy: "Sandy (90 mm/m)",
      soilLoamySand: "Loamy sand (115 mm/m)",
      soilLoam: "Loam (145 mm/m)",
      soilSiltLoam: "Silt loam (170 mm/m)",
      soilClayLoam: "Clay loam (180 mm/m)",
      soilClay: "Clay (155 mm/m)",
      optSoilAwc: "Custom AWC",
      optSowingDate: "Sowing date",
      optHorizon: "Forecast horizon",
      optEfficiency: "System efficiency (η)",
      optWetted: "Wetted fraction (fw)",
      optMaxDose: "Max dose / event",
      optInterRow: "Inter-row grass cover",
      analyzeBtn: "Run Irrigation Analysis",
      analyzingBtn: "Analyzing…",
      recomputeBtn: "Recompute",
      resultsHeading: "3. Irrigation Recommendation",
      kpiDose: "Recommended Dose",
      kpiDepletion: "Soil Water Deficit",
      kpiKcKs: "Crop / Stress Index",
      kpiConfidence: "Confidence Score",
      heatmapCardTitle: "Intra-Parcel Irrigation Priority",
      hmHigh: "High",
      hmModerate: "Moderate",
      hmLow: "Low",
      hmOpacity: "Opacity",
      hmHoverTip: "Hover over the parcel on the map to inspect local irrigation priority and crop moisture.",
      hmDoseSpread: "Zone dose range:",
      hmNoDoseNeeded: "Relative moisture variation (no irrigation needed yet)",
      hmLegendTitle: "Irrigation Priority",
      hmScaleLow: "Low (Moist)",
      hmScaleMod: "Moderate",
      hmScaleHigh: "Urgent (Dry)",
      mapHeatmap: "Irrigation Heatmap",
      chartTitle: "Daily Soil Moisture & Irrigation Trigger",
      spectralTitle: "Satellite Crop & Moisture Indicators",
      logEventHeading: "Log Applied Irrigation or Rain Gauge",
      eventType: "Event type",
      eventIrr: "Applied Irrigation",
      eventRain: "Local Rain Gauge",
      eventDate: "Date",
      eventAmount: "Amount",
      recordEventBtn: "Record & Recompute",
      mapOrtho: "Satellite",
      mapPlan: "Map",
      mapRpgOverlay: "Field Boundaries",
      mapCadastre: "Cadastre",
      legendTitle: "Parcel Crop Family",
      legAnnual: "Annual Field",
      legGrass: "Grassland",
      legPerennial: "Vine / Orchard",
      legVeg: "Vegetable",
      mapHint:
        "Drag to explore the map, then click \"Select Parcel on Map\" (or pick a demo parcel) to highlight a field.",
      toastNotParcel: "Not an agricultural parcel — click inside a highlighted agricultural field.",
      toastOutsideFrance: "Outside Metropolitan France — parcel coverage is currently available in Metropolitan France only.",
      statusOptimal: "Optimal Moisture",
      statusWatch: "Watch Closely",
      statusSoon: "Irrigate Soon",
      statusNow: "Irrigate Now",
      noIrrigationNeeded: "No irrigation needed",
      groupPrefix: "Group",
    },
    fr: {
      appTitle: "Conseil d'Irrigation Parcellaire",
      appSubtitle:
        "Explorez la carte, sélectionnez n'importe quelle parcelle agricole en France, confirmez la culture et obtenez un plan d'irrigation journalier combinant imagerie satellite et prévisions météo locales pour économiser l'eau et sécuriser vos rendements.",
      searchLabel: "Rechercher une commune ou un lieu-dit en France",
      searchPlaceholder: "ex. Clermont-Ferrand, Gerzat, Pont-du-Château…",
      quickZones: "Parcelles de démo :",
      step1Heading: "1. Parcelle sélectionnée",
      selectParcelBtn: "Sélectionner une parcelle",
      changeParcelBtn: "Changer de parcelle",
      cancelSelectBtn: "Annuler la sélection",
      selectBannerText: "Cliquez sur une parcelle agricole sur la carte pour la sélectionner",
      cancelSelect: "Annuler (Échap)",
      lookingUpParcel: "Identification de la parcelle agricole…",
      notParcelTitle: "Ce n'est pas une parcelle agricole",
      notParcelMsg:
        "Aucune parcelle agricole enregistrée n'a été trouvée à cet endroit (route, bâtiment, forêt ou terrain non agricole). Cliquez à l'intérieur d'un champ agricole coloré.",
      outsideFranceTitle: "Hors France métropolitaine",
      outsideFranceMsg:
        "La couverture parcellaire est actuellement disponible en France métropolitaine uniquement. Revenez sur la France et cliquez sur une parcelle agricole.",
      showRpgLayer: "Afficher les parcelles",
      emptyParcelTitle: "Aucune parcelle sélectionnée",
      emptyParcelBody:
        "Déplacez et zoomez librement la carte, puis cliquez sur « Sélectionner une parcelle » avant de cliquer sur un champ agricole coloré.",
      metaAreaLabel: "Surface",
      metaRpgCodeLabel: "Code parcelle",
      metaSuggestedLabel: "Culture suggérée",
      metaGpsLabel: "Localisation (GPS)",
      clickAnotherHint: "Cliquez sur « Changer de parcelle » pour basculer",
      openSkyWarning:
        "Cette catégorie de parcelle peut inclure des cultures sous serre ou tunnel. Les mesures satellite ne sont fiables qu'en plein champ.",
      configHeading: "2. Culture & Paramètres",
      cropLabel: "Type de culture / plantation",
      advancedOptions: "Paramètres sol & irrigation (Optionnel)",
      optSoilTexture: "Texture du sol",
      soilDefault: "Par défaut (140 mm/m)",
      soilSandy: "Sableux (90 mm/m)",
      soilLoamySand: "Sablo-limoneux (115 mm/m)",
      soilLoam: "Limoneux (145 mm/m)",
      soilSiltLoam: "Limon fin (170 mm/m)",
      soilClayLoam: "Argilo-limoneux (180 mm/m)",
      soilClay: "Argileux (155 mm/m)",
      optSoilAwc: "RU personnalisée",
      optSowingDate: "Date de semis",
      optHorizon: "Horizon prévision",
      optEfficiency: "Efficience réseau (η)",
      optWetted: "Fraction humectée (fw)",
      optMaxDose: "Dose max / tour d'eau",
      optInterRow: "Enherbement inter-rang",
      analyzeBtn: "Lancer l'analyse irrigation",
      analyzingBtn: "Analyse en cours…",
      recomputeBtn: "Recalculer",
      resultsHeading: "3. Recommandation d'irrigation",
      kpiDose: "Dose recommandée",
      kpiDepletion: "Déficit hydrique du sol",
      kpiKcKs: "Indice culture / stress",
      kpiConfidence: "Indice de confiance",
      heatmapCardTitle: "Zones prioritaires d'irrigation",
      hmHigh: "Forte",
      hmModerate: "Modérée",
      hmLow: "Faible",
      hmOpacity: "Opacité",
      hmHoverTip: "Survolez la parcelle sur la carte pour visualiser le besoin local d'irrigation et l'humidité des cultures.",
      hmDoseSpread: "Dose estimée par zone :",
      hmNoDoseNeeded: "Variation relative d'humidité (pas d'irrigation requise)",
      hmLegendTitle: "Priorité d'irrigation",
      hmScaleLow: "Faible (Humide)",
      hmScaleMod: "Modéré",
      hmScaleHigh: "Urgent (Sec)",
      mapHeatmap: "Carte thermique",
      chartTitle: "Évolution de la réserve hydrique & seuil d'irrigation",
      spectralTitle: "Indicateurs satellite de végétation et d'humidité",
      logEventHeading: "Saisir une irrigation ou un pluviomètre local",
      eventType: "Type d'événement",
      eventIrr: "Irrigation appliquée",
      eventRain: "Pluviomètre local",
      eventDate: "Date",
      eventAmount: "Hauteur",
      recordEventBtn: "Enregistrer & Recalculer",
      mapOrtho: "Satellite",
      mapPlan: "Plan",
      mapRpgOverlay: "Parcelles agricoles",
      mapCadastre: "Cadastre",
      legendTitle: "Famille culturale",
      legAnnual: "Grande culture",
      legGrass: "Prairie",
      legPerennial: "Vigne / Verger",
      legVeg: "Maraîchage / PdT",
      mapHint:
        "Déplacez la carte librement, puis cliquez sur « Sélectionner une parcelle » (ou choisissez une parcelle de démo).",
      toastNotParcel: "Ce n'est pas une parcelle agricole — cliquez sur un champ agricole coloré.",
      toastOutsideFrance: "Hors France métropolitaine — la couverture parcellaire est disponible uniquement en France métropolitaine.",
      statusOptimal: "Réserve optimale",
      statusWatch: "Sous surveillance",
      statusSoon: "Irriguer bientôt",
      statusNow: "Irriguer maintenant",
      noIrrigationNeeded: "Pas d'irrigation requise",
      groupPrefix: "Groupe",
    },
  };

  let currentLang = localStorage.getItem(LANG_STORAGE_KEY) === "fr" ? "fr" : "en";
  const t = (key) => (I18N[currentLang] && I18N[currentLang][key]) || I18N.en[key] || key;

  // =========================================================================
  // DOM Elements
  // =========================================================================
  const el = {
    addressInput: document.getElementById("addressInput"),
    searchBtn: document.getElementById("searchBtn"),
    searchResults: document.getElementById("searchResults"),
    selectedParcelWrap: document.getElementById("selectedParcelWrap"),
    selectedParcelBadge: document.getElementById("selectedParcelBadge"),
    clearParcelBtn: document.getElementById("clearParcelBtn"),
    selectParcelBtn: document.getElementById("selectParcelBtn"),
    selectParcelBtnLabel: document.getElementById("selectParcelBtnLabel"),
    selectBanner: document.getElementById("selectBanner"),
    cancelSelectBtn: document.getElementById("cancelSelectBtn"),
    lookupLoading: document.getElementById("lookupLoading"),
    lookupLoadingText: document.getElementById("lookupLoadingText"),
    notParcelBanner: document.getElementById("notParcelBanner"),
    notParcelTitle: document.getElementById("notParcelTitle"),
    notParcelMessage: document.getElementById("notParcelMessage"),
    notParcelCoords: document.getElementById("notParcelCoords"),
    dismissNotParcelBtn: document.getElementById("dismissNotParcelBtn"),
    enableRpgLayerBtn: document.getElementById("enableRpgLayerBtn"),
    errorBanner: document.getElementById("errorBanner"),
    parcelEmptyState: document.getElementById("parcelEmptyState"),
    parcelDetailsCard: document.getElementById("parcelDetailsCard"),
    metaParcelId: document.getElementById("metaParcelId"),
    metaBioBadge: document.getElementById("metaBioBadge"),
    metaArea: document.getElementById("metaArea"),
    metaRpgCode: document.getElementById("metaRpgCode"),
    metaSuggestedCrop: document.getElementById("metaSuggestedCrop"),
    metaGps: document.getElementById("metaGps"),
    metaSourceBadge: document.getElementById("metaSourceBadge"),
    openSkyWarning: document.getElementById("openSkyWarning"),
    parcelConfigSection: document.getElementById("parcelConfigSection"),
    cropSelect: document.getElementById("cropSelect"),
    soilTextureSelect: document.getElementById("soilTextureSelect"),
    soilAwcInput: document.getElementById("soilAwcInput"),
    sowingDateInput: document.getElementById("sowingDateInput"),
    horizonSelect: document.getElementById("horizonSelect"),
    efficiencyInput: document.getElementById("efficiencyInput"),
    wettedFractionInput: document.getElementById("wettedFractionInput"),
    maxDoseInput: document.getElementById("maxDoseInput"),
    interRowGrassInput: document.getElementById("interRowGrassInput"),
    analyzeBtn: document.getElementById("analyzeBtn"),
    analyzeBtnLabel: document.getElementById("analyzeBtnLabel"),
    recomputeBtn: document.getElementById("recomputeBtn"),
    progressCard: document.getElementById("progressCard"),
    progressStage: document.getElementById("progressStage"),
    progressPct: document.getElementById("progressPct"),
    progressFill: document.getElementById("progressFill"),
    progressMsg: document.getElementById("progressMsg"),
    resultsSection: document.getElementById("resultsSection"),
    statusBanner: document.getElementById("statusBanner"),
    statusBadge: document.getElementById("statusBadge"),
    statusDate: document.getElementById("statusDate"),
    statusReason: document.getElementById("statusReason"),
    kpiDose: document.getElementById("kpiDose"),
    kpiVolume: document.getElementById("kpiVolume"),
    kpiDepletion: document.getElementById("kpiDepletion"),
    kpiRawTaw: document.getElementById("kpiRawTaw"),
    kpiKcKs: document.getElementById("kpiKcKs"),
    kpiRootDepth: document.getElementById("kpiRootDepth"),
    kpiConfidence: document.getElementById("kpiConfidence"),
    kpiConfLevel: document.getElementById("kpiConfLevel"),
    heatmapSummaryCard: document.getElementById("heatmapSummaryCard"),
    heatmapMetaBadge: document.getElementById("heatmapMetaBadge"),
    hmBarHigh: document.getElementById("hmBarHigh"),
    hmBarMod: document.getElementById("hmBarMod"),
    hmBarLow: document.getElementById("hmBarLow"),
    hmPctHigh: document.getElementById("hmPctHigh"),
    hmPctMod: document.getElementById("hmPctMod"),
    hmPctLow: document.getElementById("hmPctLow"),
    hmDoseRange: document.getElementById("hmDoseRange"),
    heatmapOpacitySlider: document.getElementById("heatmapOpacitySlider"),
    heatmapToggleWrap: document.getElementById("heatmapToggleWrap"),
    heatmapToggle: document.getElementById("heatmapToggle"),
    heatmapLegend: document.getElementById("heatmapLegend"),
    familyLegend: document.getElementById("familyLegend"),
    balanceChart: document.getElementById("balanceChart"),
    spectralDateBadge: document.getElementById("spectralDateBadge"),
    spectralGrid: document.getElementById("spectralGrid"),
    weatherMetaStrip: document.getElementById("weatherMetaStrip"),
    confidenceWarnings: document.getElementById("confidenceWarnings"),
    eventTypeSelect: document.getElementById("eventTypeSelect"),
    eventDateInput: document.getElementById("eventDateInput"),
    eventAmountInput: document.getElementById("eventAmountInput"),
    recordEventBtn: document.getElementById("recordEventBtn"),
    recordedEventsList: document.getElementById("recordedEventsList"),
    exportJsonBtn: document.getElementById("exportJsonBtn"),
    exportCsvBtn: document.getElementById("exportCsvBtn"),
    mapToast: document.getElementById("mapToast"),
    mapToastIcon: document.getElementById("mapToastIcon"),
    mapToastText: document.getElementById("mapToastText"),
    mapToastClose: document.getElementById("mapToastClose"),
    mapHint: document.getElementById("mapHint"),
    rpgOverlayToggle: document.getElementById("rpgOverlayToggle"),
    cadastreToggle: document.getElementById("cadastreToggle"),
  };

  // =========================================================================
  // Application State
  // =========================================================================
  let cropsCatalog = [];
  let cropsByKey = {};
  let selectedParcel = null;
  let selectedParcelSource = "IGN RPG";
  let currentPlan = null;
  let isSelectingParcel = false;
  let selectedParcelLayer = null;
  let heatmapOverlayLayer = null;
  let activeHeatmapData = null;
  let clickMarker = null;
  let activeLookupController = null;
  let lookupSeq = 0;
  let activePollTimer = null;
  let toastTimer = null;
  let missMarkerTimer = null;
  let lastNotParcelState = null;

  // =========================================================================
  // Language Switcher
  // =========================================================================
  function applyTranslations() {
    document.documentElement.lang = currentLang;
    document.querySelectorAll("[data-ci-i18n]").forEach((node) => {
      const k = node.getAttribute("data-ci-i18n");
      if (k) node.textContent = t(k);
    });
    document.querySelectorAll("[data-ci-placeholder]").forEach((node) => {
      const k = node.getAttribute("data-ci-placeholder");
      if (k) node.setAttribute("placeholder", t(k));
    });
    document.querySelectorAll("[data-lang-option]").forEach((btn) => {
      const active = btn.getAttribute("data-lang-option") === currentLang;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", String(active));
    });
    populateCropSelector(el.cropSelect.value);
    updateSelectButtonLabel();
    if (selectedParcel) renderSelectedParcelData(selectedParcel, selectedParcelSource);
    if (lastNotParcelState) {
      showNotParcelNotice(lastNotParcelState.reason, lastNotParcelState.lat, lastNotParcelState.lon, false);
    }
    if (currentPlan) renderPlan(currentPlan);
  }

  function initHeaderControls() {
    document.querySelectorAll("[data-lang-option]").forEach((opt) => {
      opt.addEventListener("click", () => {
        currentLang = opt.getAttribute("data-lang-option") === "fr" ? "fr" : "en";
        localStorage.setItem(LANG_STORAGE_KEY, currentLang);
        applyTranslations();
      });
    });
  }

  // =========================================================================
  // Leaflet Map & IGN Géoplateforme Layers
  // =========================================================================
  const map = L.map("map", {
    center: [45.7772, 3.0870],
    zoom: 13,
    zoomControl: true,
    maxZoom: 20,
  });

  const ignOrtho = L.tileLayer(
    "https://data.geopf.fr/wmts?SERVICE=WMTS&REQUEST=GetTile&VERSION=1.0.0&LAYER=ORTHOIMAGERY.ORTHOPHOTOS&STYLE=normal&FORMAT=image/jpeg&TILEMATRIXSET=PM&TILEMATRIX={z}&TILEROW={y}&TILECOL={x}",
    { maxZoom: 20, maxNativeZoom: 19, attribution: "© IGN Géoplateforme" }
  );
  const ignPlan = L.tileLayer(
    "https://data.geopf.fr/wmts?SERVICE=WMTS&REQUEST=GetTile&VERSION=1.0.0&LAYER=GEOGRAPHICALGRIDSYSTEMS.PLANIGNV2&STYLE=normal&FORMAT=image/png&TILEMATRIXSET=PM&TILEMATRIX={z}&TILEROW={y}&TILECOL={x}",
    { maxZoom: 20, maxNativeZoom: 19, attribution: "© IGN Géoplateforme" }
  );
  const osmTiles = L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    maxZoom: 19,
    attribution: "© OpenStreetMap",
  });

  const rpgOverlay = L.tileLayer.wms("https://data.geopf.fr/wms-r/wms", {
    layers: "LANDUSE.AGRICULTURE.LATEST",
    format: "image/png",
    transparent: true,
    opacity: 0.48,
    attribution: "© IGN RPG",
  });

  const cadastreOverlay = L.tileLayer(
    "https://data.geopf.fr/wmts?SERVICE=WMTS&REQUEST=GetTile&VERSION=1.0.0&LAYER=CADASTRALPARCELS.PARCELLAIRE_EXPRESS&STYLE=PCI%20vecteur&FORMAT=image/png&TILEMATRIXSET=PM&TILEMATRIX={z}&TILEROW={y}&TILECOL={x}",
    { maxZoom: 20, maxNativeZoom: 19, opacity: 0.65, attribution: "© IGN Cadastre" }
  );

  const basemaps = { ortho: ignOrtho, plan: ignPlan, osm: osmTiles };
  let activeBasemap = ignOrtho;
  activeBasemap.addTo(map);
  rpgOverlay.addTo(map);

  window.addEventListener("resize", () => map.invalidateSize());

  document.querySelectorAll("[data-basemap]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const key = btn.getAttribute("data-basemap");
      if (!basemaps[key] || basemaps[key] === activeBasemap) return;
      map.removeLayer(activeBasemap);
      activeBasemap = basemaps[key];
      activeBasemap.addTo(map);
      if (el.rpgOverlayToggle.checked) rpgOverlay.bringToFront();
      if (el.cadastreToggle.checked) cadastreOverlay.bringToFront();
      if (heatmapOverlayLayer && map.hasLayer(heatmapOverlayLayer)) heatmapOverlayLayer.bringToFront();
      if (selectedParcelLayer) selectedParcelLayer.bringToFront();
      document.querySelectorAll("[data-basemap]").forEach((b) => b.classList.toggle("is-active", b === btn));
    });
  });

  function setRpgOverlayVisible(visible) {
    el.rpgOverlayToggle.checked = visible;
    if (visible) {
      if (!map.hasLayer(rpgOverlay)) rpgOverlay.addTo(map);
      rpgOverlay.bringToFront();
      if (heatmapOverlayLayer && map.hasLayer(heatmapOverlayLayer)) heatmapOverlayLayer.bringToFront();
      if (selectedParcelLayer) selectedParcelLayer.bringToFront();
    } else if (map.hasLayer(rpgOverlay)) {
      map.removeLayer(rpgOverlay);
    }
    el.enableRpgLayerBtn.hidden = visible;
  }

  el.rpgOverlayToggle.addEventListener("change", () => setRpgOverlayVisible(el.rpgOverlayToggle.checked));
  el.enableRpgLayerBtn.addEventListener("click", () => setRpgOverlayVisible(true));

  el.cadastreToggle.addEventListener("change", () => {
    if (el.cadastreToggle.checked) {
      cadastreOverlay.addTo(map);
      cadastreOverlay.bringToFront();
      if (heatmapOverlayLayer && map.hasLayer(heatmapOverlayLayer)) heatmapOverlayLayer.bringToFront();
      if (selectedParcelLayer) selectedParcelLayer.bringToFront();
    } else {
      map.removeLayer(cadastreOverlay);
    }
  });

  // =========================================================================
  // Feedback Helpers (Errors, Not-a-Parcel Notice, Map Toast, Click Marker)
  // =========================================================================
  function showError(msg) {
    if (!msg) {
      el.errorBanner.hidden = true;
      el.errorBanner.textContent = "";
      return;
    }
    el.errorBanner.textContent = msg;
    el.errorBanner.hidden = false;
  }

  function hideMapToast() {
    if (toastTimer) {
      clearTimeout(toastTimer);
      toastTimer = null;
    }
    el.mapToast.hidden = true;
  }

  function showMapToast(message, variant = "warn", durationMs = 6000) {
    if (toastTimer) clearTimeout(toastTimer);
    el.mapToast.className = `ci-map-toast${variant === "warn" ? " ci-map-toast--warn" : ""}`;
    el.mapToastIcon.textContent = variant === "warn" ? "!" : "i";
    el.mapToastText.textContent = message;
    el.mapToast.hidden = false;
    if (durationMs > 0) {
      toastTimer = setTimeout(hideMapToast, durationMs);
    }
  }

  function clearClickMarker() {
    if (missMarkerTimer) {
      clearTimeout(missMarkerTimer);
      missMarkerTimer = null;
    }
    if (clickMarker) {
      map.removeLayer(clickMarker);
      clickMarker = null;
    }
  }

  function showClickMarker(lat, lon, kind = "loading") {
    clearClickMarker();
    const isMiss = kind === "miss";
    clickMarker = L.circleMarker([lat, lon], {
      radius: isMiss ? 8 : 7,
      color: isMiss ? "#dc2626" : "#141917",
      weight: 2.5,
      fillColor: isMiss ? "#f97316" : "#1b5e4a",
      fillOpacity: isMiss ? 0.55 : 0.85,
      interactive: false,
    }).addTo(map);

    if (isMiss) {
      missMarkerTimer = setTimeout(clearClickMarker, 5500);
    }
  }

  function hideNotParcelNotice() {
    lastNotParcelState = null;
    el.notParcelBanner.hidden = true;
  }

  function showNotParcelNotice(reason, lat, lon, triggerToast = true) {
    lastNotParcelState = { reason, lat, lon };
    const isOutside = reason === "outside_france";
    el.notParcelTitle.textContent = isOutside ? t("outsideFranceTitle") : t("notParcelTitle");
    el.notParcelMessage.textContent = isOutside ? t("outsideFranceMsg") : t("notParcelMsg");
    el.notParcelCoords.textContent = `GPS: ${lat.toFixed(5)}, ${lon.toFixed(5)}`;
    el.enableRpgLayerBtn.hidden = isOutside || el.rpgOverlayToggle.checked;
    el.notParcelBanner.hidden = false;

    if (triggerToast) {
      showClickMarker(lat, lon, "miss");
      showMapToast(isOutside ? t("toastOutsideFrance") : t("toastNotParcel"), "warn", 6500);
    }
  }

  el.dismissNotParcelBtn.addEventListener("click", () => {
    hideNotParcelNotice();
    hideMapToast();
    clearClickMarker();
  });
  el.mapToastClose.addEventListener("click", hideMapToast);

  // =========================================================================
  // Client-side Point-in-Polygon (Fallback only if /v1/parcels/lookup is 404)
  // =========================================================================
  function pointInRing(lon, lat, ring) {
    let inside = false;
    for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
      const xi = ring[i][0], yi = ring[i][1];
      const xj = ring[j][0], yj = ring[j][1];
      const intersect = ((yi > lat) !== (yj > lat)) && (lon < ((xj - xi) * (lat - yi)) / ((yj - yi) || 1e-12) + xi);
      if (intersect) inside = !inside;
    }
    return inside;
  }

  function pointInPolygonCoords(lon, lat, polyCoords) {
    if (!polyCoords || !polyCoords.length) return false;
    if (!pointInRing(lon, lat, polyCoords[0])) return false;
    for (let h = 1; h < polyCoords.length; h++) {
      if (pointInRing(lon, lat, polyCoords[h])) return false;
    }
    return true;
  }

  function pointInGeoJSON(lon, lat, geom) {
    if (!geom || !geom.type) return false;
    if (geom.type === "Polygon") return pointInPolygonCoords(lon, lat, geom.coordinates);
    if (geom.type === "MultiPolygon") {
      return (geom.coordinates || []).some((poly) => pointInPolygonCoords(lon, lat, poly));
    }
    return false;
  }

  function isInsideMetropolitanFrance(lat, lon) {
    return (
      lon >= FRANCE_BOUNDS.minLon &&
      lon <= FRANCE_BOUNDS.maxLon &&
      lat >= FRANCE_BOUNDS.minLat &&
      lat <= FRANCE_BOUNDS.maxLat
    );
  }

  // =========================================================================
  // Single-Parcel Selection Mode & Click Lookup
  // =========================================================================
  function updateSelectButtonLabel() {
    if (isSelectingParcel) {
      el.selectParcelBtnLabel.textContent = t("cancelSelectBtn");
    } else if (selectedParcel) {
      el.selectParcelBtnLabel.textContent = t("changeParcelBtn");
    } else {
      el.selectParcelBtnLabel.textContent = t("selectParcelBtn");
    }
  }

  function startParcelSelection() {
    isSelectingParcel = true;
    document.getElementById("map").classList.add("is-selecting");
    el.selectParcelBtn.classList.add("is-active");
    el.selectBanner.hidden = false;
    el.mapHint.hidden = true;
    showError(null);
    hideMapToast();
    updateSelectButtonLabel();
  }

  function stopParcelSelection() {
    isSelectingParcel = false;
    document.getElementById("map").classList.remove("is-selecting");
    el.selectParcelBtn.classList.remove("is-active");
    el.selectBanner.hidden = true;
    if (!selectedParcel) el.mapHint.hidden = false;
    updateSelectButtonLabel();
  }

  el.selectParcelBtn.addEventListener("click", () => {
    if (isSelectingParcel) {
      stopParcelSelection();
    } else {
      startParcelSelection();
    }
  });
  el.cancelSelectBtn.addEventListener("click", stopParcelSelection);
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && isSelectingParcel) stopParcelSelection();
  });

  async function fetchParcelAtPoint(lat, lon, signal) {
    const resp = await fetch(`${API_BASE}/v1/parcels/lookup`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ lat, lon }),
      signal,
    });

    if (resp.status === 404) {
      if (!isInsideMetropolitanFrance(lat, lon)) {
        return { found: false, reason: "outside_france", source: "bounds_check", parcel: null };
      }
      const d = 0.00025;
      const scanResp = await fetch(`${API_BASE}/v1/zones/scan`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ bbox: [lon - d, lat - d, lon + d, lat + d], max_parcels: 10 }),
        signal,
      });
      const scanData = await scanResp.json();
      if (!scanResp.ok) throw new Error(scanData.detail || `HTTP ${scanResp.status}`);
      const matches = (scanData.parcels || []).filter((p) => pointInGeoJSON(lon, lat, p.geometry));
      matches.sort((a, b) => a.area_ha - b.area_ha);
      if (matches.length > 0) {
        return { found: true, source: scanData.source || "IGN RPG", parcel: matches[0] };
      }
      return { found: false, reason: "not_a_parcel", source: scanData.source || "IGN RPG", parcel: null };
    }

    const data = await resp.json();
    if (!resp.ok) throw new Error(data.detail || `HTTP ${resp.status}`);
    return data;
  }

  async function lookupParcelAtPoint(lat, lon, { fitMap = true } = {}) {
    if (activeLookupController) activeLookupController.abort();
    const controller = new AbortController();
    activeLookupController = controller;
    const seq = ++lookupSeq;

    showError(null);
    hideMapToast();
    el.lookupLoading.hidden = false;
    showClickMarker(lat, lon, "loading");

    try {
      const data = await fetchParcelAtPoint(lat, lon, controller.signal);
      if (seq !== lookupSeq) return;

      el.lookupLoading.hidden = true;

      if (!data.found || !data.parcel) {
        showNotParcelNotice(data.reason || "not_a_parcel", lat, lon, true);
        return;
      }

      clearClickMarker();
      hideNotParcelNotice();
      stopParcelSelection();
      selectParcel(data.parcel, data.source || "IGN RPG", { fitMap });
    } catch (err) {
      if (err && err.name === "AbortError") return;
      if (seq !== lookupSeq) return;
      el.lookupLoading.hidden = true;
      clearClickMarker();
      showError(err.message || String(err));
    }
  }

  map.on("click", (e) => {
    if (!isSelectingParcel) return;
    const { lat, lng } = e.latlng;
    lookupParcelAtPoint(Number(lat.toFixed(6)), Number(lng.toFixed(6)), { fitMap: false });
  });

  function clearSelectedParcel() {
    if (activeLookupController) activeLookupController.abort();
    if (activePollTimer) clearTimeout(activePollTimer);
    stopParcelSelection();
    clearClickMarker();
    hideMapToast();
    hideNotParcelNotice();
    showError(null);

    if (selectedParcelLayer) {
      map.removeLayer(selectedParcelLayer);
      selectedParcelLayer = null;
    }
    clearHeatmapOverlay();

    selectedParcel = null;
    currentPlan = null;
    el.lookupLoading.hidden = true;
    el.selectedParcelWrap.hidden = true;
    el.parcelDetailsCard.hidden = true;
    el.parcelEmptyState.hidden = false;
    el.parcelConfigSection.hidden = true;
    el.resultsSection.hidden = true;
    el.recomputeBtn.hidden = true;
    el.progressCard.hidden = true;
    el.mapHint.hidden = false;
    updateSelectButtonLabel();
  }

  el.clearParcelBtn.addEventListener("click", clearSelectedParcel);

  function renderSelectedParcelData(parcel, source) {
    const rpgDisplay = parcel.rpg_code
      ? `${parcel.rpg_code}${parcel.rpg_group ? ` (${t("groupPrefix")} ${parcel.rpg_group})` : ""}`
      : "—";
    const suggestedDisplay = parcel.suggested_crop_type
      ? cropDisplayName(parcel.suggested_crop_type)
      : "—";

    el.selectedParcelBadge.textContent = `${parcel.area_ha.toFixed(2)} ha`;
    el.selectedParcelWrap.hidden = false;
    el.parcelEmptyState.hidden = true;
    el.parcelDetailsCard.hidden = false;

    el.metaParcelId.textContent = parcel.parcel_id;
    el.metaBioBadge.hidden = !parcel.bio;
    el.metaArea.textContent = `${parcel.area_ha.toFixed(2)} ha`;
    el.metaRpgCode.textContent = rpgDisplay;
    el.metaSuggestedCrop.textContent = suggestedDisplay;
    el.metaGps.textContent = `${parcel.centroid.lat.toFixed(4)}, ${parcel.centroid.lon.toFixed(4)}`;
    el.metaSourceBadge.textContent = (source || "IGN RPG").replace("ign_wfs:", "");
    el.openSkyWarning.hidden = !parcel.requires_open_sky_warning;
  }

  function highlightSingleParcelOnMap(parcel, { fitMap = false } = {}) {
    if (selectedParcelLayer) {
      map.removeLayer(selectedParcelLayer);
      selectedParcelLayer = null;
    }

    const col = getParcelColor(parcel);
    const feature = {
      type: "Feature",
      properties: { parcel_id: parcel.parcel_id },
      geometry: parcel.geometry,
    };

    selectedParcelLayer = L.geoJSON(feature, {
      style: {
        color: "#141917",
        weight: 3.5,
        fillColor: col,
        fillOpacity: 0.42,
      },
      onEachFeature: (_feat, layer) => {
        layer.bindTooltip(
          `<strong>${parcel.parcel_id}</strong> · ${parcel.area_ha.toFixed(2)} ha${parcel.rpg_code ? ` · RPG ${parcel.rpg_code}` : ""}`,
          { sticky: true }
        );
        layer.on("mousemove", (ev) => {
          if (!activeHeatmapData || !el.heatmapToggle.checked) return;
          const html = buildHeatmapHoverTooltip(ev.latlng.lat, ev.latlng.lng, activeHeatmapData, currentPlan);
          if (html) layer.setTooltipContent(html);
        });
        layer.on("mouseout", () => {
          layer.setTooltipContent(
            `<strong>${parcel.parcel_id}</strong> · ${parcel.area_ha.toFixed(2)} ha${parcel.rpg_code ? ` · RPG ${parcel.rpg_code}` : ""}`
          );
        });
        layer.on("click", (ev) => {
          L.DomEvent.stopPropagation(ev);
          if (isSelectingParcel) stopParcelSelection();
        });
      },
    }).addTo(map);
    selectedParcelLayer.bringToFront();

    if (fitMap) {
      map.fitBounds(selectedParcelLayer.getBounds(), { padding: [70, 70], maxZoom: 16 });
    }
  }

  function selectParcel(parcel, source = "IGN RPG", { fitMap = false } = {}) {
    if (activePollTimer) clearTimeout(activePollTimer);
    clearHeatmapOverlay();
    selectedParcel = parcel;
    selectedParcelSource = source;
    currentPlan = null;

    el.resultsSection.hidden = true;
    el.recomputeBtn.hidden = true;
    el.progressCard.hidden = true;
    el.analyzeBtn.disabled = false;
    el.analyzeBtnLabel.textContent = t("analyzeBtn");
    el.mapHint.hidden = true;

    renderSelectedParcelData(parcel, source);
    updateSelectButtonLabel();

    const initialCrop = parcel.suggested_crop_type || "mais_grain";
    populateCropSelector(initialCrop);
    applyCropDefaultsToPlaceholders(initialCrop);
    el.parcelConfigSection.hidden = false;

    highlightSingleParcelOnMap(parcel, { fitMap });
  }

  // =========================================================================
  // Address Search (French BAN) & Agricultural Demo Presets
  // =========================================================================
  async function runAddressSearch() {
    const q = el.addressInput.value.trim();
    if (q.length < 2) { el.searchResults.hidden = true; return; }
    try {
      const r = await fetch(`https://api-adresse.data.gouv.fr/search/?q=${encodeURIComponent(q)}&limit=5`);
      const data = await r.json();
      el.searchResults.innerHTML = "";
      (data.features || []).forEach((feat) => {
        const li = document.createElement("li");
        const [lon, lat] = feat.geometry.coordinates;
        li.innerHTML = `<strong>${feat.properties.label}</strong><small>${feat.properties.context || ""}</small>`;
        li.addEventListener("click", () => {
          map.setView([lat, lon], 15);
          el.addressInput.value = feat.properties.label;
          el.searchResults.hidden = true;
        });
        el.searchResults.appendChild(li);
      });
      el.searchResults.hidden = el.searchResults.children.length === 0;
    } catch {
      el.searchResults.hidden = true;
    }
  }

  let searchTimer = null;
  el.addressInput.addEventListener("input", () => {
    clearTimeout(searchTimer);
    searchTimer = setTimeout(runAddressSearch, 260);
  });
  el.searchBtn.addEventListener("click", runAddressSearch);
  document.addEventListener("click", (e) => {
    if (!el.searchResults.contains(e.target) && e.target !== el.addressInput) {
      el.searchResults.hidden = true;
    }
  });

  document.querySelectorAll("[data-preset]").forEach((chip) => {
    chip.addEventListener("click", () => {
      const p = PRESETS[chip.getAttribute("data-preset")];
      if (!p) return;
      stopParcelSelection();
      map.setView(p.center, p.zoom);
      lookupParcelAtPoint(p.point[0], p.point[1], { fitMap: true });
    });
  });

  // =========================================================================
  // API Integration: Crops, Analyze, Poll, Patch, Events
  // =========================================================================
  async function loadCropsCatalog() {
    try {
      const cRes = await fetch(`${API_BASE}/v1/crops`);
      if (!cRes.ok) throw new Error("Crops error");
      const cropsData = await cRes.json();
      cropsCatalog = cropsData.crops || [];
      cropsByKey = {};
      cropsCatalog.forEach((c) => { cropsByKey[c.key] = c; });
      populateCropSelector(selectedParcel ? selectedParcel.suggested_crop_type || "mais_grain" : undefined);
      if (selectedParcel) {
        renderSelectedParcelData(selectedParcel, selectedParcelSource);
        if (selectedParcelLayer) {
          selectedParcelLayer.setStyle({ fillColor: getParcelColor(selectedParcel) });
        }
      }
    } catch {
      // Handled by auth gate on 401 or retried on login
    }
  }

  function cropDisplayName(key) {
    const c = cropsByKey[key];
    if (!c) return key || "—";
    return currentLang === "fr" ? c.label_fr : c.label_en;
  }

  function populateCropSelector(selectedKey) {
    if (!cropsCatalog.length) return;
    const prev = selectedKey || el.cropSelect.value || "mais_grain";
    el.cropSelect.innerHTML = "";
    cropsCatalog.forEach((c) => {
      const opt = document.createElement("option");
      opt.value = c.key;
      opt.textContent = `${currentLang === "fr" ? c.label_fr : c.label_en} (${c.key})`;
      el.cropSelect.appendChild(opt);
    });
    if (cropsByKey[prev]) el.cropSelect.value = prev;
  }

  function getParcelColor(parcel) {
    const c = parcel.suggested_crop_type ? cropsByKey[parcel.suggested_crop_type] : null;
    return FAMILY_COLORS[c ? c.family : "unknown"] || FAMILY_COLORS.unknown;
  }

  function applyCropDefaultsToPlaceholders(cropKey) {
    const c = cropsByKey[cropKey];
    if (!c) return;
    el.efficiencyInput.placeholder = String(Math.round(c.default_efficiency * 100));
    el.wettedFractionInput.placeholder = String(Math.round(c.wetted_fraction * 100));
  }

  el.cropSelect.addEventListener("change", () => applyCropDefaultsToPlaceholders(el.cropSelect.value));

  function buildConfigPayload() {
    const cfg = { crop_type: el.cropSelect.value };
    if (el.soilAwcInput.value) {
      cfg.soil_awc_mm_per_m = Number(el.soilAwcInput.value);
    } else if (el.soilTextureSelect.value) {
      cfg.soil_texture = el.soilTextureSelect.value;
    }
    if (el.sowingDateInput.value) cfg.sowing_date = el.sowingDateInput.value;
    if (el.efficiencyInput.value) cfg.irrigation_efficiency = Number(el.efficiencyInput.value) / 100;
    if (el.wettedFractionInput.value) cfg.wetted_fraction = Number(el.wettedFractionInput.value) / 100;
    if (el.maxDoseInput.value) cfg.max_dose_mm = Number(el.maxDoseInput.value);
    cfg.inter_row_grass_cover = Boolean(el.interRowGrassInput.checked);
    return cfg;
  }

  async function runParcelAnalysis() {
    if (!selectedParcel) return;
    if (activePollTimer) clearTimeout(activePollTimer);
    showError(null);

    el.analyzeBtn.disabled = true;
    el.analyzeBtnLabel.textContent = t("analyzingBtn");
    el.progressCard.hidden = false;
    el.progressStage.textContent = "Pending…";
    el.progressPct.textContent = "5%";
    el.progressFill.style.width = "5%";
    el.progressMsg.textContent = "Spawning geospatial analysis worker…";

    const cfg = buildConfigPayload();
    const horizon = Number(el.horizonSelect.value) || 7;

    try {
      const resp = await fetch(`${API_BASE}/v1/parcels/${encodeURIComponent(selectedParcel.parcel_id)}/analyze`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          crop_type: cfg.crop_type,
          geometry: selectedParcel.geometry,
          rpg_code: selectedParcel.rpg_code,
          area_ha: selectedParcel.area_ha,
          config: cfg,
          horizon_days: horizon,
        }),
      });
      const data = await resp.json();
      if (!resp.ok) throw new Error(data.detail || `HTTP ${resp.status}`);
      pollJob(data.job_id);
    } catch (err) {
      showError(err.message || String(err));
      el.analyzeBtn.disabled = false;
      el.analyzeBtnLabel.textContent = t("analyzeBtn");
      el.progressCard.hidden = true;
    }
  }

  async function pollJob(jobId) {
    try {
      const resp = await fetch(`${API_BASE}/v1/jobs/${encodeURIComponent(jobId)}`);
      const jb = await resp.json();
      if (!resp.ok) throw new Error(jb.detail || `HTTP ${resp.status}`);

      el.progressStage.textContent = jb.stage || jb.status;
      el.progressPct.textContent = `${jb.progress || 0}%`;
      el.progressFill.style.width = `${jb.progress || 0}%`;
      el.progressMsg.textContent = jb.message || "";

      if (jb.status === "completed" && jb.result) {
        el.analyzeBtn.disabled = false;
        el.analyzeBtnLabel.textContent = t("analyzeBtn");
        el.progressCard.hidden = true;
        el.recomputeBtn.hidden = false;
        currentPlan = jb.result;
        renderPlan(currentPlan);
        return;
      }
      if (jb.status === "failed") {
        throw new Error(jb.error || "Analysis failed.");
      }
      activePollTimer = setTimeout(() => pollJob(jobId), 1800);
    } catch (err) {
      showError(err.message || String(err));
      el.analyzeBtn.disabled = false;
      el.analyzeBtnLabel.textContent = t("analyzeBtn");
      el.progressCard.hidden = true;
    }
  }

  async function recomputeConfig() {
    if (!selectedParcel || !currentPlan) return;
    showError(null);
    el.recomputeBtn.disabled = true;
    const cfg = buildConfigPayload();
    cfg.horizon_days = Number(el.horizonSelect.value) || 7;
    try {
      const resp = await fetch(`${API_BASE}/v1/parcels/${encodeURIComponent(selectedParcel.parcel_id)}/config`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(cfg),
      });
      const plan = await resp.json();
      if (!resp.ok) throw new Error(plan.detail || `HTTP ${resp.status}`);
      currentPlan = plan;
      renderPlan(currentPlan);
    } catch (err) {
      showError(err.message || String(err));
    } finally {
      el.recomputeBtn.disabled = false;
    }
  }

  async function recordFieldEvent() {
    if (!selectedParcel || !currentPlan) return;
    const day = el.eventDateInput.value || currentPlan.reference_date;
    const amount = Number(el.eventAmountInput.value);
    if (!Number.isFinite(amount) || amount < 0) return;

    showError(null);
    el.recordEventBtn.disabled = true;
    try {
      const resp = await fetch(`${API_BASE}/v1/parcels/${encodeURIComponent(selectedParcel.parcel_id)}/events`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          day,
          event_type: el.eventTypeSelect.value,
          amount_mm: amount,
        }),
      });
      const plan = await resp.json();
      if (!resp.ok) throw new Error(plan.detail || `HTTP ${resp.status}`);
      currentPlan = plan;
      renderPlan(currentPlan);
    } catch (err) {
      showError(err.message || String(err));
    } finally {
      el.recordEventBtn.disabled = false;
    }
  }

  el.analyzeBtn.addEventListener("click", runParcelAnalysis);
  el.recomputeBtn.addEventListener("click", recomputeConfig);
  el.recordEventBtn.addEventListener("click", recordFieldEvent);

  // =========================================================================
  // Intra-Parcel Irrigation Need Heatmap Renderer (Polygon-Clipped Canvas)
  // =========================================================================
  const HEATMAP_STOPS = [
    { v: 0.0, rgb: [14, 165, 233] },
    { v: 0.28, rgb: [34, 197, 94] },
    { v: 0.55, rgb: [250, 204, 21] },
    { v: 0.78, rgb: [249, 115, 22] },
    { v: 1.0, rgb: [220, 38, 38] },
  ];

  function scoreToRGB(score) {
    const s = Math.min(Math.max(Number(score) || 0, 0), 1);
    for (let i = 0; i < HEATMAP_STOPS.length - 1; i++) {
      const a = HEATMAP_STOPS[i];
      const b = HEATMAP_STOPS[i + 1];
      if (s <= b.v) {
        const f = (s - a.v) / Math.max(b.v - a.v, 1e-6);
        return [
          Math.round(a.rgb[0] + (b.rgb[0] - a.rgb[0]) * f),
          Math.round(a.rgb[1] + (b.rgb[1] - a.rgb[1]) * f),
          Math.round(a.rgb[2] + (b.rgb[2] - a.rgb[2]) * f),
        ];
      }
    }
    return HEATMAP_STOPS[HEATMAP_STOPS.length - 1].rgb;
  }

  function dilateGridEdges(grid, rows, cols, passes = 3) {
    let cur = grid.map((r) => r.slice());
    const dirs = [[-1, 0], [1, 0], [0, -1], [0, 1], [-1, -1], [-1, 1], [1, -1], [1, 1]];
    for (let p = 0; p < passes; p++) {
      const next = cur.map((r) => r.slice());
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          if (cur[r][c] != null) continue;
          let sum = 0;
          let cnt = 0;
          for (const [dr, dc] of dirs) {
            const nr = r + dr;
            const nc = c + dc;
            if (nr >= 0 && nr < rows && nc >= 0 && nc < cols && cur[nr][nc] != null) {
              sum += cur[nr][nc];
              cnt += 1;
            }
          }
          if (cnt > 0) next[r][c] = sum / cnt;
        }
      }
      cur = next;
    }
    return cur;
  }

  function traceParcelGeoJSONPath(ctx, geom, bounds, width, height) {
    const [minLon, minLat, maxLon, maxLat] = bounds;
    const lonSpan = Math.max(maxLon - minLon, 1e-9);
    const latSpan = Math.max(maxLat - minLat, 1e-9);
    const toX = (lon) => ((lon - minLon) / lonSpan) * width;
    const toY = (lat) => ((maxLat - lat) / latSpan) * height;

    const polygons = geom.type === "MultiPolygon" ? geom.coordinates : [geom.coordinates];
    ctx.beginPath();
    polygons.forEach((poly) => {
      poly.forEach((ring) => {
        ring.forEach((pt, idx) => {
          const x = toX(pt[0]);
          const y = toY(pt[1]);
          if (idx === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        });
        ctx.closePath();
      });
    });
  }

  function buildHeatmapCanvasDataUrl(heatmap, parcelGeometry) {
    const { rows, cols, bounds, values } = heatmap;
    if (!rows || !cols || !values || !values.length) return null;

    const filled = dilateGridEdges(values, rows, cols, 4);
    const srcCanvas = document.createElement("canvas");
    srcCanvas.width = cols;
    srcCanvas.height = rows;
    const sctx = srcCanvas.getContext("2d");
    const imgData = sctx.createImageData(cols, rows);

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const val = filled[r][c];
        const idx = (r * cols + c) * 4;
        if (val == null) {
          imgData.data[idx + 3] = 0;
        } else {
          const [R, G, B] = scoreToRGB(val);
          imgData.data[idx] = R;
          imgData.data[idx + 1] = G;
          imgData.data[idx + 2] = B;
          imgData.data[idx + 3] = 255;
        }
      }
    }
    sctx.putImageData(imgData, 0, 0);

    const [minLon, minLat, maxLon, maxLat] = bounds;
    const midLatRad = ((minLat + maxLat) * 0.5 * Math.PI) / 180;
    const aspect = ((maxLon - minLon) * Math.cos(midLatRad)) / Math.max(maxLat - minLat, 1e-9);
    const maxSide = 512;
    const outW = aspect >= 1 ? maxSide : Math.max(128, Math.round(maxSide * aspect));
    const outH = aspect >= 1 ? Math.max(128, Math.round(maxSide / aspect)) : maxSide;

    const outCanvas = document.createElement("canvas");
    outCanvas.width = outW;
    outCanvas.height = outH;
    const octx = outCanvas.getContext("2d");
    octx.imageSmoothingEnabled = true;
    octx.imageSmoothingQuality = "high";
    octx.drawImage(srcCanvas, 0, 0, outW, outH);

    if (parcelGeometry && (parcelGeometry.type === "Polygon" || parcelGeometry.type === "MultiPolygon")) {
      octx.globalCompositeOperation = "destination-in";
      traceParcelGeoJSONPath(octx, parcelGeometry, bounds, outW, outH);
      octx.fillStyle = "#000000";
      octx.fill("evenodd");
      octx.globalCompositeOperation = "source-over";
    }

    return outCanvas.toDataURL("image/png");
  }

  function buildHeatmapHoverTooltip(lat, lon, heatmap, plan) {
    const [minLon, minLat, maxLon, maxLat] = heatmap.bounds;
    if (lon < minLon || lon > maxLon || lat < minLat || lat > maxLat) return null;
    const c = Math.min(heatmap.cols - 1, Math.max(0, Math.floor(((lon - minLon) / (maxLon - minLon)) * heatmap.cols)));
    const r = Math.min(heatmap.rows - 1, Math.max(0, Math.floor(((maxLat - lat) / (maxLat - minLat)) * heatmap.rows)));

    const score = heatmap.values[r] && heatmap.values[r][c];
    if (score == null) return null;

    const pct = Math.round(score * 100);
    const tier = score >= 0.66 ? t("hmHigh") : score >= 0.33 ? t("hmModerate") : t("hmLow");
    const ndmi = heatmap.ndmi_values && heatmap.ndmi_values[r] ? heatmap.ndmi_values[r][c] : null;
    const ndvi = heatmap.ndvi_values && heatmap.ndvi_values[r] ? heatmap.ndvi_values[r][c] : null;

    let dosePart = "";
    if (plan && plan.recommendation && plan.recommendation.gross_dose_mm > 0 && heatmap.dose_max_mm > 0) {
      const span = Math.max(heatmap.max_score - heatmap.min_score, 0.05);
      const frac = Math.min(Math.max((score - heatmap.min_score) / span, 0), 1);
      const localDose = heatmap.dose_min_mm + frac * (heatmap.dose_max_mm - heatmap.dose_min_mm);
      dosePart = ` · ~${localDose.toFixed(0)} mm`;
    }

    const idxParts = [];
    if (ndmi != null) idxParts.push(`NDMI ${ndmi.toFixed(2)}`);
    if (ndvi != null) idxParts.push(`NDVI ${ndvi.toFixed(2)}`);

    return `<strong>${tier} (${pct}%)</strong>${dosePart}${idxParts.length ? `<br/>${idxParts.join(" · ")}` : ""}`;
  }

  function clearHeatmapOverlay() {
    if (heatmapOverlayLayer) {
      map.removeLayer(heatmapOverlayLayer);
      heatmapOverlayLayer = null;
    }
    activeHeatmapData = null;
    el.heatmapSummaryCard.hidden = true;
    el.heatmapToggleWrap.hidden = true;
    el.heatmapLegend.hidden = true;
    el.familyLegend.hidden = false;
  }

  function syncHeatmapVisibility() {
    const visible = Boolean(heatmapOverlayLayer && el.heatmapToggle.checked);
    if (heatmapOverlayLayer) {
      if (visible) {
        if (!map.hasLayer(heatmapOverlayLayer)) heatmapOverlayLayer.addTo(map);
        heatmapOverlayLayer.setOpacity(Number(el.heatmapOpacitySlider.value) / 100);
        heatmapOverlayLayer.bringToFront();
      } else if (map.hasLayer(heatmapOverlayLayer)) {
        map.removeLayer(heatmapOverlayLayer);
      }
    }
    el.heatmapLegend.hidden = !visible;
    el.familyLegend.hidden = visible;

    if (selectedParcelLayer && selectedParcel) {
      const col = getParcelColor(selectedParcel);
      selectedParcelLayer.setStyle({
        color: "#141917",
        weight: visible ? 3 : 3.5,
        fillColor: col,
        fillOpacity: visible ? 0.0 : 0.42,
      });
      selectedParcelLayer.bringToFront();
    }
  }

  function renderIrrigationHeatmap(heatmap, parcel) {
    const isNewHeatmap = activeHeatmapData !== heatmap;
    if (heatmapOverlayLayer) {
      map.removeLayer(heatmapOverlayLayer);
      heatmapOverlayLayer = null;
    }
    activeHeatmapData = heatmap || null;

    if (!heatmap || !parcel) {
      el.heatmapSummaryCard.hidden = true;
      el.heatmapToggleWrap.hidden = true;
      el.heatmapLegend.hidden = true;
      el.familyLegend.hidden = false;
      return;
    }

    el.heatmapSummaryCard.hidden = false;
    el.heatmapMetaBadge.textContent = `${Math.round(heatmap.resolution_m)}m · ${heatmap.acquisition_date}`;
    el.hmBarHigh.style.width = `${heatmap.high_priority_pct}%`;
    el.hmBarMod.style.width = `${heatmap.moderate_priority_pct}%`;
    el.hmBarLow.style.width = `${heatmap.low_priority_pct}%`;
    el.hmPctHigh.textContent = `${Math.round(heatmap.high_priority_pct)}%`;
    el.hmPctMod.textContent = `${Math.round(heatmap.moderate_priority_pct)}%`;
    el.hmPctLow.textContent = `${Math.round(heatmap.low_priority_pct)}%`;
    el.hmDoseRange.textContent =
      heatmap.dose_max_mm > 0
        ? `${t("hmDoseSpread")} ${heatmap.dose_min_mm.toFixed(0)}–${heatmap.dose_max_mm.toFixed(0)} mm`
        : t("hmNoDoseNeeded");

    const dataUrl = buildHeatmapCanvasDataUrl(heatmap, parcel.geometry);
    if (!dataUrl) return;

    const [minLon, minLat, maxLon, maxLat] = heatmap.bounds;
    const opacity = Number(el.heatmapOpacitySlider.value) / 100;
    heatmapOverlayLayer = L.imageOverlay(
      dataUrl,
      [
        [minLat, minLon],
        [maxLat, maxLon],
      ],
      { opacity, interactive: false }
    );

    el.heatmapToggleWrap.hidden = false;
    if (isNewHeatmap) el.heatmapToggle.checked = true;
    syncHeatmapVisibility();
  }

  el.heatmapToggle.addEventListener("change", syncHeatmapVisibility);
  el.heatmapOpacitySlider.addEventListener("input", () => {
    if (heatmapOverlayLayer) {
      heatmapOverlayLayer.setOpacity(Number(el.heatmapOpacitySlider.value) / 100);
    }
  });

  // =========================================================================
  // Render Irrigation Plan, SVG Water Balance Chart, Spectral Strip & Events
  // =========================================================================
  function renderPlan(plan) {
    el.resultsSection.hidden = false;
    const rec = plan.recommendation;
    const conf = plan.confidence;
    const ws = plan.weather_summary;

    const statusMap = {
      optimal: t("statusOptimal"),
      watch: t("statusWatch"),
      irrigate_soon: t("statusSoon"),
      irrigate_now: t("statusNow"),
    };
    el.statusBanner.className = `ci-status-card ci-status-card--${rec.status}`;
    el.statusBadge.textContent = statusMap[rec.status] || rec.status;
    el.statusDate.textContent = rec.recommended_date ? rec.recommended_date : t("noIrrigationNeeded");
    el.statusReason.textContent = rec.reason;

    el.kpiDose.textContent = rec.needs_irrigation ? `${rec.gross_dose_mm.toFixed(1)} mm` : "0 mm";
    el.kpiVolume.textContent = `${rec.gross_volume_m3_per_ha.toFixed(0)} m³/ha (η=${Math.round(rec.efficiency_used * 100)}%)`;
    el.kpiDepletion.textContent = `${rec.current_depletion_mm.toFixed(1)} mm`;
    el.kpiRawTaw.textContent = `RAW ${rec.current_raw_mm.toFixed(0)} / TAW ${rec.current_taw_mm.toFixed(0)} mm`;

    const refStep = plan.daily_series.find((s) => s.day === plan.reference_date) || plan.daily_series[0];
    el.kpiKcKs.textContent = refStep ? `${refStep.kc.toFixed(2)} / ${refStep.ks.toFixed(2)}` : "—";
    el.kpiRootDepth.textContent = refStep ? `Zr: ${refStep.root_depth_m.toFixed(2)} m · ETc: ${refStep.etc_mm.toFixed(1)} mm/d` : "";

    el.kpiConfidence.textContent = `${conf.score}/100`;
    el.kpiConfLevel.textContent = `${conf.level.toUpperCase()} · S2 ${conf.sentinel_age_days != null ? `${conf.sentinel_age_days}d` : "GDD"}`;

    renderIrrigationHeatmap(plan.irrigation_heatmap, selectedParcel);
    renderBalanceChart(plan.daily_series, plan.reference_date);

    const sp = plan.latest_spectral;
    el.spectralDateBadge.textContent = sp
      ? `${sp.acquisition_date} · ${Math.round(sp.valid_pixel_ratio * 100)}% clear`
      : "GDD fallback";
    el.spectralGrid.innerHTML = "";
    ["ndvi", "osavi", "ndre", "ndmi", "ndwi"].forEach((idxKey) => {
      const stat = sp && sp[idxKey];
      const div = document.createElement("div");
      div.className = "ci-idx-tile";
      div.innerHTML = `
        <span class="ci-idx-tile__name">${idxKey.toUpperCase()}</span>
        <span class="ci-idx-tile__val">${stat ? stat.median.toFixed(2) : "—"}</span>
      `;
      el.spectralGrid.appendChild(div);
    });

    el.weatherMetaStrip.innerHTML = `
      <span><strong>Weather:</strong> ${ws.source.replace("open_meteo_", "")} (${ws.grid_cell})</span>
      <span><strong>7d Rain:</strong> ${ws.forecast_rain_7d_mm} mm</span>
      <span><strong>7d ET0:</strong> ${ws.forecast_et0_7d_mm} mm</span>
      ${ws.mean_vpd_kpa_7d != null ? `<span><strong>VPD:</strong> ${ws.mean_vpd_kpa_7d} kPa</span>` : ""}
    `;

    el.confidenceWarnings.innerHTML = "";
    if (conf.warnings && conf.warnings.length) {
      conf.warnings.forEach((w) => {
        const li = document.createElement("li");
        li.textContent = w;
        el.confidenceWarnings.appendChild(li);
      });
      el.confidenceWarnings.hidden = false;
    } else {
      el.confidenceWarnings.hidden = true;
    }

    if (!el.eventDateInput.value) el.eventDateInput.value = plan.reference_date;
    el.recordedEventsList.innerHTML = "";
    (plan.events || []).forEach((ev) => {
      const row = document.createElement("div");
      row.className = "ci-event-pill";
      row.innerHTML = `<span>${ev.day} · ${ev.event_type === "irrigation" ? t("eventIrr") : t("eventRain")}</span><strong>+${ev.amount_mm} mm</strong>`;
      el.recordedEventsList.appendChild(row);
    });
  }

  function renderBalanceChart(series, refDate) {
    if (!series || !series.length) {
      el.balanceChart.innerHTML = "";
      return;
    }
    const W = 380;
    const H = 155;
    const padL = 32;
    const padR = 10;
    const padT = 12;
    const padB = 22;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;

    const maxY = Math.max(
      ...series.map((s) => Math.max(s.taw_mm, s.depletion_mm, s.trigger_depletion_mm)),
      40
    );
    const maxWater = Math.max(...series.map((s) => s.effective_rain_mm + s.applied_irrigation_mm), 20);
    const xAt = (i) => padL + (series.length > 1 ? (i / (series.length - 1)) * plotW : plotW / 2);
    const yAt = (v) => padT + plotH - (Math.min(Math.max(v, 0), maxY) / maxY) * plotH;

    const drPoints = series.map((s, i) => `${xAt(i).toFixed(1)},${yAt(s.depletion_mm).toFixed(1)}`).join(" ");
    const trigPoints = series.map((s, i) => `${xAt(i).toFixed(1)},${yAt(s.trigger_depletion_mm).toFixed(1)}`).join(" ");
    const rawPoints = series.map((s, i) => `${xAt(i).toFixed(1)},${yAt(s.raw_mm).toFixed(1)}`).join(" ");

    const refIdx = series.findIndex((s) => s.day === refDate);
    const refX = refIdx >= 0 ? xAt(refIdx) : null;

    const bars = series
      .map((s, i) => {
        const w = s.effective_rain_mm + s.applied_irrigation_mm;
        if (w <= 0.2) return "";
        const bh = Math.max(3, (w / maxWater) * (plotH * 0.35));
        const bx = xAt(i) - 3;
        const by = padT + plotH - bh;
        return `<rect x="${bx.toFixed(1)}" y="${by.toFixed(1)}" width="6" height="${bh.toFixed(1)}" rx="1.5" fill="#16a34a" opacity="0.72"><title>${s.day}: +${w.toFixed(1)} mm</title></rect>`;
      })
      .join("");

    const firstLabel = series[0].day.slice(5);
    const midLabel = refDate ? refDate.slice(5) : "";
    const lastLabel = series[series.length - 1].day.slice(5);

    el.balanceChart.innerHTML = `
      <svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="FAO-56 soil water depletion chart">
        ${refX != null ? `<rect x="${refX.toFixed(1)}" y="${padT}" width="${(padL + plotW - refX).toFixed(1)}" height="${plotH}" fill="#f3f5f4" />` : ""}
        <line x1="${padL}" y1="${padT}" x2="${padL + plotW}" y2="${padT}" stroke="#e2e6e3" stroke-dasharray="2,3" />
        <line x1="${padL}" y1="${padT + plotH / 2}" x2="${padL + plotW}" y2="${padT + plotH / 2}" stroke="#e2e6e3" stroke-dasharray="2,3" />
        <line x1="${padL}" y1="${padT + plotH}" x2="${padL + plotW}" y2="${padT + plotH}" stroke="#cfd6d1" />
        ${bars}
        <polyline fill="none" stroke="#9ca3af" stroke-width="1.2" stroke-dasharray="3,3" points="${rawPoints}" />
        <polyline fill="none" stroke="#d97706" stroke-width="1.8" stroke-dasharray="4,3" points="${trigPoints}" />
        <polyline fill="none" stroke="#2563eb" stroke-width="2.4" stroke-linejoin="round" points="${drPoints}" />
        ${refX != null ? `<line x1="${refX.toFixed(1)}" y1="${padT}" x2="${refX.toFixed(1)}" y2="${padT + plotH}" stroke="#141917" stroke-width="1" stroke-dasharray="2,2" />` : ""}
        <text x="${padL - 4}" y="${padT + 8}" text-anchor="end" font-size="9" fill="#58635e">${Math.round(maxY)}</text>
        <text x="${padL - 4}" y="${padT + plotH}" text-anchor="end" font-size="9" fill="#58635e">0</text>
        <text x="${padL}" y="${H - 6}" text-anchor="start" font-size="9" fill="#58635e">${firstLabel}</text>
        ${refX != null ? `<text x="${refX.toFixed(1)}" y="${H - 6}" text-anchor="middle" font-size="9" font-weight="700" fill="#141917">${midLabel}</text>` : ""}
        <text x="${padL + plotW}" y="${H - 6}" text-anchor="end" font-size="9" fill="#58635e">${lastLabel}</text>
      </svg>
    `;
  }

  // =========================================================================
  // Exports (JSON & CSV)
  // =========================================================================
  function downloadFile(content, filename, mime) {
    const blob = new Blob([content], { type: mime });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = filename;
    a.click();
    URL.revokeObjectURL(a.href);
  }

  el.exportJsonBtn.addEventListener("click", () => {
    if (!currentPlan) return;
    downloadFile(
      JSON.stringify(currentPlan, null, 2),
      `irrigation-plan-${currentPlan.parcel_id}.json`,
      "application/json"
    );
  });

  el.exportCsvBtn.addEventListener("click", () => {
    if (!currentPlan) return;
    const cols = [
      "day", "is_forecast", "ndvi", "kc", "et0_mm", "etc_mm", "ks",
      "root_depth_m", "taw_mm", "raw_mm", "trigger_depletion_mm",
      "precipitation_mm", "effective_rain_mm", "applied_irrigation_mm", "depletion_mm",
    ];
    const rows = [
      cols.join(","),
      ...currentPlan.daily_series.map((s) => cols.map((k) => s[k]).join(",")),
    ];
    downloadFile(rows.join("\n"), `irrigation-plan-${currentPlan.parcel_id}.csv`, "text/csv");
  });

  // =========================================================================
  // Bootstrap
  // =========================================================================
  initHeaderControls();
  applyTranslations();
  setTimeout(() => map.invalidateSize(), 120);

  if (window.ProjectAuth) {
    window.ProjectAuth.init({
      apiBase: API_BASE,
      projectName: "Crop Irrigation Advisor",
      langStorageKey: LANG_STORAGE_KEY,
      onAuthenticated: () => {
        map.invalidateSize();
        loadCropsCatalog();
      },
    });
  } else {
    loadCropsCatalog();
  }
})();
