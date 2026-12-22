(() => {
  "use strict";

  const STORAGE_TEXT_KEY = "lonetyper_text_v1";
  const STORAGE_PREFS_KEY = "lonetyper_prefs_v1";
  const DEMO_TEXT = "The desk lamp hums softly in the quiet room.\nAt least tonight, the words come easily.";

  const FONTS = [
    {
      id: "special-elite",
      label: "Special Elite",
      shortLabel: "Special Elite",
      meta: "Vintage · Apache 2.0",
      family: '"Special Elite", "Courier Prime", ui-monospace, monospace',
      weight: 400,
      sample: "Type 1954"
    },
    {
      id: "courier-prime",
      label: "Courier Prime",
      shortLabel: "Courier Prime",
      meta: "Manuscript · OFL",
      family: '"Courier Prime", ui-monospace, "Courier New", monospace',
      weight: 400,
      sample: "Type 1954"
    },
    {
      id: "courier-bold",
      label: "Courier Bold",
      shortLabel: "Courier Prime Bold",
      meta: "Heavy Ink · OFL",
      family: '"Courier Prime", ui-monospace, "Courier New", monospace',
      weight: 700,
      sample: "Type 1954"
    },
    {
      id: "cutive-mono",
      label: "Cutive Mono",
      shortLabel: "Cutive Mono",
      meta: "Classic Press · OFL",
      family: '"Cutive Mono", "Courier Prime", ui-monospace, monospace',
      weight: 400,
      sample: "Type 1954"
    },
    {
      id: "plex-light",
      label: "Plex Light",
      shortLabel: "IBM Plex Mono Light",
      meta: "Fine Draft · OFL",
      family: '"IBM Plex Mono", ui-monospace, monospace',
      weight: 300,
      sample: "Type 1954"
    },
    {
      id: "plex-regular",
      label: "IBM Plex Mono",
      shortLabel: "IBM Plex Mono",
      meta: "Crisp · OFL",
      family: '"IBM Plex Mono", ui-monospace, monospace',
      weight: 400,
      sample: "Type 1954"
    }
  ];

  const DEFAULT_PREFS = {
    fontId: "special-elite",
    theme: "warm-lamp",
    carriage: "traveling",
    fontSize: 21,
    dim: 38,
    spotlight: 110,
    sound: true,
    volume: 65,
    bell: true,
    inkJitter: true
  };

  // DOM References
  const root = document.documentElement;
  const desk = document.getElementById("desk");
  const editor = document.getElementById("editor");
  const paperStage = document.getElementById("paperStage");
  const paperFlow = document.getElementById("paperFlow");
  const paperRender = document.getElementById("paperRender");
  const spotlightBeam = document.getElementById("spotlightBeam");
  const beamPulse = document.getElementById("beamPulse");
  const shuttleWrap = document.getElementById("shuttleWrap");
  const typeguide = document.getElementById("typeguide");
  const inkCaret = document.getElementById("inkCaret");
  const ledTyping = document.getElementById("ledTyping");
  const ledLive = document.getElementById("ledLive");
  const ledMargin = document.getElementById("ledMargin");
  const wordCountEl = document.getElementById("wordCount");
  const currentFontLabel = document.getElementById("currentFontLabel");

  // Panels & Controls
  const searchToggle = document.getElementById("searchToggle");
  const searchPanel = document.getElementById("searchPanel");
  const searchInput = document.getElementById("searchInput");
  const searchCount = document.getElementById("searchCount");
  const searchPrev = document.getElementById("searchPrev");
  const searchNext = document.getElementById("searchNext");
  const searchClose = document.getElementById("searchClose");

  const moreToggle = document.getElementById("moreToggle");
  const moreMenu = document.getElementById("moreMenu");
  const btnNewBlank = document.getElementById("btnNewBlank");
  const btnLoadDemo = document.getElementById("btnLoadDemo");
  const btnCopyAll = document.getElementById("btnCopyAll");
  const btnExportTxt = document.getElementById("btnExportTxt");
  const btnExportMd = document.getElementById("btnExportMd");
  const btnFullscreen = document.getElementById("btnFullscreen");

  const modesToggle = document.getElementById("modesToggle");
  const fontQuickToggle = document.getElementById("fontQuickToggle");
  const modesPanel = document.getElementById("modesPanel");
  const modesClose = document.getElementById("modesClose");
  const fontGrid = document.getElementById("fontGrid");
  const themeGroup = document.getElementById("themeGroup");
  const carriageGroup = document.getElementById("carriageGroup");
  const fontSizeSlider = document.getElementById("fontSizeSlider");
  const fontSizeVal = document.getElementById("fontSizeVal");
  const dimSlider = document.getElementById("dimSlider");
  const dimVal = document.getElementById("dimVal");
  const spotlightSlider = document.getElementById("spotlightSlider");
  const spotlightVal = document.getElementById("spotlightVal");
  const soundToggle = document.getElementById("soundToggle");
  const volumeSlider = document.getElementById("volumeSlider");
  const volumeVal = document.getElementById("volumeVal");
  const bellToggle = document.getElementById("bellToggle");
  const inkToggle = document.getElementById("inkToggle");
  const toastEl = document.getElementById("toast");

  const audio = new window.TypewriterAudio();
  let prefs = loadPrefs();
  let searchQuery = "";
  let searchMatches = [];
  let searchIdx = -1;
  let lastLineHadBell = false;
  let prevLineIndex = 0;
  let typingIdleTimer = null;
  let caretBlinkTimer = null;
  let toastTimer = null;
  let saveTimer = null;
  let rafPending = false;

  // ------------------------------------------------------------------------
  // Persistence Helpers
  // ------------------------------------------------------------------------
  function loadPrefs() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_PREFS_KEY) || "{}");
      const merged = { ...DEFAULT_PREFS, ...saved };
      if (!FONTS.some((f) => f.id === merged.fontId)) {
        merged.fontId = DEFAULT_PREFS.fontId;
      }
      return merged;
    } catch {
      return { ...DEFAULT_PREFS };
    }
  }

  function savePrefs() {
    try {
      localStorage.setItem(STORAGE_PREFS_KEY, JSON.stringify(prefs));
    } catch {}
  }

  function loadInitialText() {
    try {
      const saved = localStorage.getItem(STORAGE_TEXT_KEY);
      if (saved !== null) return saved;
    } catch {}
    return DEMO_TEXT;
  }

  function scheduleSaveText() {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => {
      try {
        localStorage.setItem(STORAGE_TEXT_KEY, editor.value);
      } catch {}
    }, 180);
  }

  // ------------------------------------------------------------------------
  // UI Toast
  // ------------------------------------------------------------------------
  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("show"), 1900);
  }

  // ------------------------------------------------------------------------
  // Preferences & Font Picker Application
  // ------------------------------------------------------------------------
  function buildFontCards() {
    fontGrid.innerHTML = "";
    for (const f of FONTS) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "font-card";
      btn.dataset.fontId = f.id;
      btn.setAttribute("role", "radio");
      btn.setAttribute("aria-checked", String(prefs.fontId === f.id));

      const sample = document.createElement("span");
      sample.className = "font-card-sample";
      sample.style.fontFamily = f.family;
      sample.style.fontWeight = String(f.weight);
      sample.textContent = f.sample;

      const name = document.createElement("span");
      name.className = "font-card-name";
      name.textContent = f.label;

      const meta = document.createElement("span");
      meta.className = "font-card-meta";
      meta.textContent = f.meta;

      btn.append(sample, name, meta);
      btn.addEventListener("click", () => {
        prefs.fontId = f.id;
        applyPrefs();
        savePrefs();
        showToast(`Font: ${f.shortLabel}`);
        syncRenderAndCarriage(false);
      });
      fontGrid.appendChild(btn);
    }
  }

  function applyPrefs() {
    const font = FONTS.find((f) => f.id === prefs.fontId) || FONTS[0];
    root.style.setProperty("--editor-font", font.family);
    root.style.setProperty("--editor-weight", String(font.weight));
    root.style.setProperty("--editor-size", `${prefs.fontSize}px`);
    root.style.setProperty("--ambient-dim", String(prefs.dim / 100));
    root.style.setProperty("--beam-opacity", String(prefs.spotlight / 100));
    root.dataset.theme = prefs.theme;
    root.dataset.carriage = prefs.carriage;
    desk.dataset.inkJitter = String(Boolean(prefs.inkJitter));

    currentFontLabel.textContent = font.label;
    fontSizeSlider.value = String(prefs.fontSize);
    fontSizeVal.textContent = `${prefs.fontSize}px`;
    dimSlider.value = String(prefs.dim);
    dimVal.textContent = `${prefs.dim}%`;
    spotlightSlider.value = String(prefs.spotlight);
    spotlightVal.textContent = `${prefs.spotlight}%`;
    soundToggle.checked = Boolean(prefs.sound);
    volumeSlider.value = String(prefs.volume);
    volumeVal.textContent = `${prefs.volume}%`;
    bellToggle.checked = Boolean(prefs.bell);
    inkToggle.checked = Boolean(prefs.inkJitter);

    audio.enabled = Boolean(prefs.sound);
    audio.volume = prefs.volume / 100;
    audio.bellEnabled = Boolean(prefs.bell);

    for (const card of fontGrid.querySelectorAll(".font-card")) {
      const active = card.dataset.fontId === font.id;
      card.classList.toggle("active", active);
      card.setAttribute("aria-checked", String(active));
    }
    for (const btn of themeGroup.querySelectorAll(".seg-btn")) {
      btn.classList.toggle("active", btn.dataset.themeValue === prefs.theme);
    }
    for (const btn of carriageGroup.querySelectorAll(".seg-btn")) {
      btn.classList.toggle("active", btn.dataset.carriageValue === prefs.carriage);
    }

    // Wait for font load/layout and re-measure caret precisely
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => syncRenderAndCarriage(false));
    }
  }

  // ------------------------------------------------------------------------
  // Word Count & Search Matching
  // ------------------------------------------------------------------------
  function updateWordCount() {
    const trimmed = editor.value.trim();
    const count = trimmed ? trimmed.split(/\s+/).length : 0;
    wordCountEl.textContent = count === 1 ? "1 word" : `${count} words`;
  }

  function computeSearchMatches(text) {
    searchMatches = [];
    if (!searchQuery) return;
    const lowerText = text.toLowerCase();
    const lowerQuery = searchQuery.toLowerCase();
    let pos = 0;
    while ((pos = lowerText.indexOf(lowerQuery, pos)) !== -1) {
      searchMatches.push({ start: pos, end: pos + lowerQuery.length });
      pos += Math.max(1, lowerQuery.length);
    }
  }

  function updateSearchCounter() {
    if (!searchQuery || searchMatches.length === 0) {
      searchCount.textContent = searchQuery ? "0/0" : "";
    } else {
      const safe = ((searchIdx % searchMatches.length) + searchMatches.length) % searchMatches.length;
      searchIdx = safe;
      searchCount.textContent = `${safe + 1}/${searchMatches.length}`;
    }
  }

  function jumpToSearchMatch(delta) {
    if (!searchQuery || searchMatches.length === 0) return;
    if (searchIdx < 0) searchIdx = 0;
    else searchIdx = (searchIdx + delta + searchMatches.length) % searchMatches.length;
    const m = searchMatches[searchIdx];
    editor.focus({ preventScroll: true });
    editor.setSelectionRange(m.start, m.end);
    syncRenderAndCarriage(false);
  }

  // ------------------------------------------------------------------------
  // Synchronized DOM Renderer (keeps highlights & exact caret anchor pixel-synced)
  // ------------------------------------------------------------------------
  function buildHighlightedFragment(text, caretPos) {
    const frag = document.createDocumentFragment();
    const len = text.length;

    // Collect segment boundaries: 0, caretPos, match start/ends, len
    const points = new Set([0, Math.min(Math.max(0, caretPos), len), len]);
    for (const m of searchMatches) {
      if (m.start >= 0 && m.start <= len) points.add(m.start);
      if (m.end >= 0 && m.end <= len) points.add(m.end);
    }
    const sorted = Array.from(points).sort((a, b) => a - b);

    let anchorInserted = false;
    const insertAnchor = () => {
      if (!anchorInserted) {
        const anchor = document.createElement("span");
        anchor.className = "caret-anchor";
        anchor.id = "caretAnchor";
        // Zero-width space ensures proper vertical baseline even on empty line
        anchor.textContent = "\u200b";
        frag.appendChild(anchor);
        anchorInserted = true;
      }
    };

    for (let i = 0; i < sorted.length - 1; i++) {
      const a = sorted[i];
      const b = sorted[i + 1];
      if (a === caretPos) insertAnchor();
      if (b <= a) continue;

      const slice = text.slice(a, b);
      // Determine if slice lies inside a search match
      let matchIndex = -1;
      for (let m = 0; m < searchMatches.length; m++) {
        if (a >= searchMatches[m].start && b <= searchMatches[m].end) {
          matchIndex = m;
          break;
        }
      }

      if (matchIndex !== -1) {
        const mark = document.createElement("mark");
        mark.className = "search-mark" + (matchIndex === searchIdx ? " current" : "");
        mark.textContent = slice;
        frag.appendChild(mark);
      } else {
        frag.appendChild(document.createTextNode(slice));
      }
    }
    if (caretPos >= len) insertAnchor();

    // Preserve trailing newline height
    if (text.endsWith("\n")) {
      frag.appendChild(document.createTextNode("\u200b"));
    }

    return frag;
  }

  // ------------------------------------------------------------------------
  // Exact Carriage, Rail, Spotlight & Paper Scroll Measurement
  // ------------------------------------------------------------------------
  function syncRenderAndCarriage(isReturn) {
    const text = editor.value;
    const caretPos = editor.selectionEnd ?? text.length;

    computeSearchMatches(text);
    updateSearchCounter();

    paperRender.innerHTML = "";
    paperRender.appendChild(buildHighlightedFragment(text, caretPos));

    // Sync textarea scroll height so native hit-testing covers full content
    const renderHeight = Math.max(paperRender.scrollHeight, 60);
    editor.style.height = `${renderHeight}px`;

    const anchor = document.getElementById("caretAnchor");
    if (!anchor) return;

    // Measure relative to paperFlow untransformed coordinate system
    const anchorOffsetX = anchor.offsetLeft;
    const anchorOffsetY = anchor.offsetTop;
    const anchorHeight = anchor.offsetHeight || prefs.fontSize * 1.15;

    const vw = window.innerWidth;
    const flowRect = paperFlow.getBoundingClientRect();
    const stageRect = paperStage.getBoundingClientRect();

    // Compute carriage rail Y baseline target (just above the T-bar anvil head)
    const activeLineBottomTarget = stageRect.height - 6;
    const targetFlowY = activeLineBottomTarget - (anchorOffsetY + anchorHeight);

    let shuttleX;
    let targetFlowX = 0;

    if (prefs.carriage === "centered") {
      shuttleX = vw * 0.5;
      targetFlowX = shuttleX - anchorOffsetX;
    } else {
      const flowBaseLeft = parseFloat(getComputedStyle(paperFlow).marginLeft) || 0;
      const rawShuttleX = flowBaseLeft + anchorOffsetX;
      // Keep shuttle safely inside visible viewport margins
      const minX = 48;
      const maxX = vw - 48;
      if (rawShuttleX > maxX) {
        shuttleX = maxX;
        targetFlowX = maxX - rawShuttleX;
      } else if (rawShuttleX < minX) {
        shuttleX = minX;
        targetFlowX = minX - rawShuttleX;
      } else {
        shuttleX = rawShuttleX;
        targetFlowX = 0;
      }
    }

    // Apply snappy mechanical step vs smooth carriage return glide
    const easeDuration = isReturn
      ? "280ms cubic-bezier(0.22, 1, 0.36, 1)"
      : "68ms cubic-bezier(0.2, 0.9, 0.3, 1)";
    root.style.setProperty("--shuttle-ease", `transform ${easeDuration}`);
    root.style.setProperty("--flow-ease", isReturn
      ? "transform 260ms cubic-bezier(0.22, 1, 0.36, 1)"
      : "transform 130ms cubic-bezier(0.22, 1, 0.36, 1)");

    root.style.setProperty("--shuttle-x", `${shuttleX.toFixed(1)}px`);
    root.style.setProperty("--flow-x", `${targetFlowX.toFixed(1)}px`);
    root.style.setProperty("--flow-y", `${targetFlowY.toFixed(1)}px`);

    // Margin warning LED (dot 3) & authentic margin bell ding
    const colWidth = paperFlow.clientWidth || 1;
    const ratio = anchorOffsetX / colWidth;
    const nearMargin = ratio >= 0.84;
    ledMargin.classList.toggle("active", nearMargin);

    const lineBeforeCaret = text.slice(0, caretPos);
    const currentLineIdx = lineBeforeCaret.split("\n").length - 1;
    if (currentLineIdx !== prevLineIndex) {
      lastLineHadBell = false;
      prevLineIndex = currentLineIdx;
    }
    if (nearMargin && !lastLineHadBell && document.activeElement === editor) {
      lastLineHadBell = true;
      audio.playBell();
    }

    // Avoid unused warning on flowRect in case we extend later
    void flowRect;
    updateWordCount();
  }

  function scheduleSync(isReturn = false) {
    if (rafPending && !isReturn) return;
    rafPending = true;
    requestAnimationFrame(() => {
      rafPending = false;
      syncRenderAndCarriage(isReturn);
    });
  }

  // ------------------------------------------------------------------------
  // Mechanical Strike Visual Effects (T-bar, LED, tungsten pulse, caret)
  // ------------------------------------------------------------------------
  function triggerStrikeEffects() {
    // Restart T-bar hammer strike animation
    typeguide.classList.remove("striking");
    void typeguide.offsetWidth;
    typeguide.classList.add("striking");

    // Subtle warm tungsten keystroke bloom
    beamPulse.classList.remove("flash");
    void beamPulse.offsetWidth;
    beamPulse.classList.add("flash");

    // Dot 1: Green typing indicator LED stays bright while typing
    ledTyping.classList.add("active");
    clearTimeout(typingIdleTimer);
    typingIdleTimer = setTimeout(() => {
      ledTyping.classList.remove("active");
    }, 620);

    // Keep caret solid during active typing, resume gentle blink after idle
    inkCaret.classList.remove("blink");
    clearTimeout(caretBlinkTimer);
    caretBlinkTimer = setTimeout(() => {
      inkCaret.classList.add("blink");
    }, 520);
  }

  // ------------------------------------------------------------------------
  // Keyboard & Editor Events
  // ------------------------------------------------------------------------
  editor.addEventListener("focus", () => {
    desk.classList.add("focused");
    ledLive.classList.add("active");
    inkCaret.classList.add("blink");
    scheduleSync(false);
  });

  editor.addEventListener("blur", () => {
    desk.classList.remove("focused");
    ledLive.classList.remove("active");
    inkCaret.classList.remove("blink");
  });

  editor.addEventListener("keydown", (e) => {
    audio.unlock();

    // Keyboard shortcut: Ctrl/Cmd+F opens built-in Search
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "f") {
      e.preventDefault();
      openPanel("search");
      return;
    }

    if (e.key === "Escape") {
      closeAllPanels();
      return;
    }

    if (e.ctrlKey || e.metaKey || e.altKey) return;

    if (e.key === "Enter") {
      audio.playReturn();
      triggerStrikeEffects();
      requestAnimationFrame(() => syncRenderAndCarriage(true));
      return;
    }

    if (e.key === "Backspace" || e.key === "Delete") {
      audio.playBackspace();
      ledTyping.classList.add("active");
      clearTimeout(typingIdleTimer);
      typingIdleTimer = setTimeout(() => ledTyping.classList.remove("active"), 520);
      return;
    }

    if (e.key === " ") {
      audio.playSpace();
      triggerStrikeEffects();
      return;
    }

    if (e.key.length === 1 || e.key === "Tab") {
      if (e.key === "Tab") {
        e.preventDefault();
        const s = editor.selectionStart;
        const end = editor.selectionEnd;
        const val = editor.value;
        editor.value = val.slice(0, s) + "    " + val.slice(end);
        editor.setSelectionRange(s + 4, s + 4);
        scheduleSaveText();
        syncRenderAndCarriage(false);
      }
      audio.playKey();
      triggerStrikeEffects();
    }
  });

  editor.addEventListener("input", (e) => {
    scheduleSaveText();
    const isLineBreak = e.inputType === "insertLineBreak" || e.inputType === "insertParagraph";
    const beforeLen = editor.value.slice(0, editor.selectionEnd).split("\n").length - 1;
    const lineChanged = beforeLen !== prevLineIndex;
    syncRenderAndCarriage(isLineBreak || lineChanged);
  });

  // Track cursor movement via arrows/mouse click
  for (const ev of ["keyup", "mouseup", "click", "select"]) {
    editor.addEventListener(ev, () => scheduleSync(false));
  }

  // Clicking empty area on desk focuses the editor gracefully
  desk.addEventListener("mousedown", (e) => {
    if (e.target.closest(".floating-ui") || e.target.closest(".popover")) return;
    if (e.target !== editor) {
      e.preventDefault();
      editor.focus({ preventScroll: true });
      const end = editor.value.length;
      if (e.target === desk || e.target === paperStage || e.target.classList.contains("lower-apron") || e.target.classList.contains("paper-bg")) {
        editor.setSelectionRange(end, end);
      }
      scheduleSync(false);
    }
  });

  window.addEventListener("resize", () => scheduleSync(false));

  // Global keyboard shortcuts
  window.addEventListener("keydown", (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "f") {
      e.preventDefault();
      openPanel("search");
    } else if (e.key === "Escape") {
      closeAllPanels();
      editor.focus({ preventScroll: true });
    }
  });

  // ------------------------------------------------------------------------
  // Popover Management
  // ------------------------------------------------------------------------
  function closeAllPanels() {
    searchPanel.hidden = true;
    moreMenu.hidden = true;
    modesPanel.hidden = true;
    desk.classList.remove("search-open");
    searchToggle.setAttribute("aria-expanded", "false");
    moreToggle.setAttribute("aria-expanded", "false");
    modesToggle.setAttribute("aria-expanded", "false");
    fontQuickToggle.setAttribute("aria-expanded", "false");
  }

  function openPanel(which) {
    const isAlreadyOpen =
      (which === "search" && !searchPanel.hidden) ||
      (which === "more" && !moreMenu.hidden) ||
      (which === "modes" && !modesPanel.hidden);

    closeAllPanels();
    if (isAlreadyOpen) {
      editor.focus({ preventScroll: true });
      return;
    }

    if (which === "search") {
      searchPanel.hidden = false;
      desk.classList.add("search-open");
      searchToggle.setAttribute("aria-expanded", "true");
      searchInput.focus();
      searchInput.select();
    } else if (which === "more") {
      moreMenu.hidden = false;
      moreToggle.setAttribute("aria-expanded", "true");
    } else if (which === "modes") {
      modesPanel.hidden = false;
      modesToggle.setAttribute("aria-expanded", "true");
      fontQuickToggle.setAttribute("aria-expanded", "true");
    }
  }

  searchToggle.addEventListener("click", () => openPanel("search"));
  moreToggle.addEventListener("click", () => openPanel("more"));
  modesToggle.addEventListener("click", () => openPanel("modes"));
  fontQuickToggle.addEventListener("click", () => openPanel("modes"));
  modesClose.addEventListener("click", () => {
    closeAllPanels();
    editor.focus({ preventScroll: true });
  });

  document.addEventListener("mousedown", (e) => {
    if (!e.target.closest(".popover") && !e.target.closest(".floating-ui")) {
      closeAllPanels();
    }
  });

  // Search interactions
  searchInput.addEventListener("input", () => {
    searchQuery = searchInput.value;
    searchIdx = searchQuery ? 0 : -1;
    syncRenderAndCarriage(false);
  });
  searchInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      jumpToSearchMatch(e.shiftKey ? -1 : 1);
    } else if (e.key === "Escape") {
      searchQuery = "";
      searchInput.value = "";
      closeAllPanels();
      syncRenderAndCarriage(false);
      editor.focus({ preventScroll: true });
    }
  });
  searchPrev.addEventListener("click", () => jumpToSearchMatch(-1));
  searchNext.addEventListener("click", () => jumpToSearchMatch(1));
  searchClose.addEventListener("click", () => {
    searchQuery = "";
    searchInput.value = "";
    closeAllPanels();
    syncRenderAndCarriage(false);
    editor.focus({ preventScroll: true });
  });

  // Theme & Carriage selectors
  themeGroup.addEventListener("click", (e) => {
    const btn = e.target.closest(".seg-btn");
    if (!btn) return;
    prefs.theme = btn.dataset.themeValue;
    applyPrefs();
    savePrefs();
  });

  carriageGroup.addEventListener("click", (e) => {
    const btn = e.target.closest(".seg-btn");
    if (!btn) return;
    prefs.carriage = btn.dataset.carriageValue;
    applyPrefs();
    savePrefs();
    syncRenderAndCarriage(true);
  });

  // Sliders & Switches
  fontSizeSlider.addEventListener("input", () => {
    prefs.fontSize = Number(fontSizeSlider.value);
    applyPrefs();
    savePrefs();
    syncRenderAndCarriage(false);
  });

  dimSlider.addEventListener("input", () => {
    prefs.dim = Number(dimSlider.value);
    applyPrefs();
    savePrefs();
  });

  spotlightSlider.addEventListener("input", () => {
    prefs.spotlight = Number(spotlightSlider.value);
    applyPrefs();
    savePrefs();
  });

  soundToggle.addEventListener("change", () => {
    prefs.sound = soundToggle.checked;
    applyPrefs();
    savePrefs();
    if (prefs.sound) audio.playKey();
  });

  volumeSlider.addEventListener("input", () => {
    prefs.volume = Number(volumeSlider.value);
    applyPrefs();
    savePrefs();
  });

  bellToggle.addEventListener("change", () => {
    prefs.bell = bellToggle.checked;
    applyPrefs();
    savePrefs();
    if (prefs.bell) audio.playBell();
  });

  inkToggle.addEventListener("change", () => {
    prefs.inkJitter = inkToggle.checked;
    applyPrefs();
    savePrefs();
  });

  // Overflow Menu Actions
  function downloadFile(filename, content, mime) {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  btnNewBlank.addEventListener("click", () => {
    closeAllPanels();
    editor.value = "";
    prevLineIndex = 0;
    lastLineHadBell = false;
    scheduleSaveText();
    editor.focus({ preventScroll: true });
    editor.setSelectionRange(0, 0);
    syncRenderAndCarriage(true);
    audio.playReturn();
    showToast("Fresh page loaded");
  });

  btnLoadDemo.addEventListener("click", () => {
    closeAllPanels();
    editor.value = DEMO_TEXT;
    scheduleSaveText();
    editor.focus({ preventScroll: true });
    editor.setSelectionRange(DEMO_TEXT.length, DEMO_TEXT.length);
    syncRenderAndCarriage(true);
    showToast("Starter text loaded");
  });

  btnCopyAll.addEventListener("click", async () => {
    closeAllPanels();
    try {
      await navigator.clipboard.writeText(editor.value);
      showToast("Copied to clipboard");
    } catch {
      editor.select();
      document.execCommand("copy");
      showToast("Copied to clipboard");
    }
    editor.focus({ preventScroll: true });
  });

  btnExportTxt.addEventListener("click", () => {
    closeAllPanels();
    downloadFile("lonetyper-manuscript.txt", editor.value, "text/plain;charset=utf-8");
    showToast("Exported lonetyper-manuscript.txt");
  });

  btnExportMd.addEventListener("click", () => {
    closeAllPanels();
    downloadFile("lonetyper-manuscript.md", editor.value, "text/markdown;charset=utf-8");
    showToast("Exported lonetyper-manuscript.md");
  });

  btnFullscreen.addEventListener("click", () => {
    closeAllPanels();
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
    editor.focus({ preventScroll: true });
  });

  // ------------------------------------------------------------------------
  // Boot
  // ------------------------------------------------------------------------
  buildFontCards();
  applyPrefs();

  editor.value = loadInitialText();
  const end = editor.value.length;
  prevLineIndex = editor.value.split("\n").length - 1;
  editor.setSelectionRange(end, end);
  desk.classList.add("focused");
  ledLive.classList.add("active");
  inkCaret.classList.add("blink");
  syncRenderAndCarriage(false);

  // Subtle focus right away so user can type immediately
  setTimeout(() => {
    editor.focus({ preventScroll: true });
    editor.setSelectionRange(end, end);
    syncRenderAndCarriage(false);
  }, 60);
})();
