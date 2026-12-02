(function () {
  "use strict";

  const $ = (id) => document.getElementById(id);
  const STORE_KEY = "cu-ru-archive-v1";
  const GAME_VER = "1.0.2";
  const SITE_BYTES_FALLBACK = 362772;
  const THEMES = {
    system: "как в системе",
    light: "светлая",
    color: "цветная",
    space: "космос",
    dark: "тёмная классика"
  };

  // Сохраняем чистый шаблон экрана загрузки до возможного скрытия/удаления при skipBoot
  let BOOT_TPL = null;
  const bootEl = $("boot");
  if (bootEl) {
    BOOT_TPL = bootEl.cloneNode(true);
    BOOT_TPL.hidden = false;
  }

  let state = {
    theme: "system",
    tone: "neutral",
    font: "pt",
    skipBoot: false,
    calm: false,
    os9: false,
    os9Installed: false,
    rfont: "ptsans",
    os9Wall: "tile",
    os9StripFolded: false,
    os9Mute: false,
    os9Win: {},
    os9Pad: ["", "", ""],
    os9Comps: { browser: true, fonts: true, apps: true }
  };
  try {
    const saved = JSON.parse(localStorage.getItem(STORE_KEY) || "null");
    if (saved && typeof saved === "object") state = Object.assign(state, saved);
  } catch (e) {}
  if (!state.os9Comps || typeof state.os9Comps !== "object") state.os9Comps = { browser: true, fonts: true, apps: true };
  if (!["neutral", "friendly", "tsundere"].includes(state.tone)) state.tone = "neutral";
  if (!["pt", "comic"].includes(state.font)) state.font = "pt";
  if (!["ptsans", "pixelify", "dotgothic", "tiny5"].includes(state.rfont)) state.rfont = "ptsans";
  if (!["tile", "wave", "dots"].includes(state.os9Wall)) state.os9Wall = "tile";
  if (!Array.isArray(state.os9Pad) || state.os9Pad.length !== 3) state.os9Pad = ["", "", ""];
  if (!state.os9Win || typeof state.os9Win !== "object") state.os9Win = {};

  function isDesktopPointer() {
    const mm = (q) => !!(window.matchMedia && matchMedia(q).matches);
    return !(mm("(hover: none)") && mm("(pointer: coarse)") && !mm("(any-pointer: fine)"));
  }
  function save() {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch (e) {}
  }
  const calm = () => !!state.calm || !!(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches);
  const tok = (k, d) => getComputedStyle(document.documentElement).getPropertyValue(k).trim() || d;
  const mascotName = () => state.tone === "tsundere" ? "Страница" : "Сайт";
  const hostDark = () => !!(window.matchMedia && matchMedia("(prefers-color-scheme: dark)").matches);

  const plural = (n, a, b, c) => {
    const m10 = n % 10, m100 = n % 100;
    return m10 === 1 && m100 !== 11 ? a : (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14) ? b : c);
  };
  const esc = (s) => String(s || "").replace(/[&<>"]/g, (m) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;"
  }[m]));
  const stripHtml = (html) => String(html || "").replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
  const utf8Bytes = (str) => {
    try { return new TextEncoder().encode(String(str || "")).length; }
    catch (e) { return String(str || "").length * 2; }
  };
  const fmtKB = (bytes) => bytes < 1024 ? (bytes + " Б") : ((bytes / 1024).toFixed(1).replace(".", ",") + " КБ");

  // Ленивая подгрузка необязательных шрифтов Google Fonts (в <head> грузится только PT Sans)
  const FONT_URLS = {
    comic: "https://fonts.googleapis.com/css2?family=Comic+Neue:wght@400;700&display=swap",
    pixelify: "https://fonts.googleapis.com/css2?family=Pixelify+Sans:wght@400;700&display=swap",
    dotgothic: "https://fonts.googleapis.com/css2?family=DotGothic16&display=swap",
    tiny5: "https://fonts.googleapis.com/css2?family=Tiny5&display=swap"
  };
  const loadedFonts = new Set();
  function ensureFont(key) {
    if (!key || !FONT_URLS[key] || loadedFonts.has(key)) return;
    loadedFonts.add(key);
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = FONT_URLS[key];
    document.head.appendChild(link);
  }
  function ensureOs9Fonts() {
    ensureFont("pixelify");
    ensureFont("dotgothic");
    ensureFont("tiny5");
  }

  // Подсчёт веса сайта по реальным ресурсам без тяжёлой сериализации всего DOM
  let cachedSiteBytes = 0;
  function measureSiteBytes() {
    if (cachedSiteBytes > 0) return cachedSiteBytes;
    let total = 0;
    try {
      const origin = location.origin && location.origin !== "null" ? location.origin : "";
      const nav = performance.getEntriesByType("navigation") || [];
      nav.forEach((e) => { total += e.decodedBodySize || e.transferSize || 0; });
      const res = performance.getEntriesByType("resource") || [];
      res.forEach((e) => {
        if (origin && e.name && !e.name.startsWith(origin)) return;
        if (/\.(css|js|html)(\?|$)/i.test(e.name || "")) {
          total += e.decodedBodySize || e.transferSize || 0;
        }
      });
    } catch (e) {}
    cachedSiteBytes = total >= 20000 ? total : CU.SITE_BYTES_FALLBACK;
    return cachedSiteBytes;
  }

  /* =========================================================================
     Маскот-листок 32×32 (пиксельный SVG, положение лица dy = -2)
     ========================================================================= */
  function pageMascotSVG(mood, ink, fill, blush) {
    let face = "";
    if (mood === "sleep") {
      face =
        '<rect x="10" y="15" width="3" height="1" fill="' + ink + '"/>' +
        '<rect x="19" y="15" width="3" height="1" fill="' + ink + '"/>' +
        '<rect x="14" y="20" width="4" height="1" fill="' + ink + '"/>';
    } else if (mood === "happy") {
      face =
        '<rect x="10" y="15" width="1" height="1" fill="' + ink + '"/>' +
        '<rect x="11" y="14" width="1" height="1" fill="' + ink + '"/>' +
        '<rect x="12" y="15" width="1" height="1" fill="' + ink + '"/>' +
        '<rect x="19" y="15" width="1" height="1" fill="' + ink + '"/>' +
        '<rect x="20" y="14" width="1" height="1" fill="' + ink + '"/>' +
        '<rect x="21" y="15" width="1" height="1" fill="' + ink + '"/>' +
        (blush
          ? '<rect x="8" y="17" width="2" height="1" fill="' + blush + '"/><rect x="22" y="17" width="2" height="1" fill="' + blush + '"/>'
          : "") +
        '<rect x="12" y="19" width="1" height="1" fill="' + ink + '"/>' +
        '<rect x="13" y="20" width="1" height="1" fill="' + ink + '"/>' +
        '<rect x="14" y="21" width="4" height="1" fill="' + ink + '"/>' +
        '<rect x="18" y="20" width="1" height="1" fill="' + ink + '"/>' +
        '<rect x="19" y="19" width="1" height="1" fill="' + ink + '"/>';
    } else {
      face =
        '<rect x="10" y="13" width="1" height="1" fill="' + ink + '"/><rect x="12" y="13" width="1" height="1" fill="' + ink + '"/>' +
        '<rect x="11" y="14" width="1" height="1" fill="' + ink + '"/>' +
        '<rect x="10" y="15" width="1" height="1" fill="' + ink + '"/><rect x="12" y="15" width="1" height="1" fill="' + ink + '"/>' +
        '<rect x="19" y="13" width="1" height="1" fill="' + ink + '"/><rect x="21" y="13" width="1" height="1" fill="' + ink + '"/>' +
        '<rect x="20" y="14" width="1" height="1" fill="' + ink + '"/>' +
        '<rect x="19" y="15" width="1" height="1" fill="' + ink + '"/><rect x="21" y="15" width="1" height="1" fill="' + ink + '"/>' +
        '<rect x="12" y="21" width="1" height="1" fill="' + ink + '"/>' +
        '<rect x="13" y="20" width="1" height="1" fill="' + ink + '"/>' +
        '<rect x="14" y="19" width="4" height="1" fill="' + ink + '"/>' +
        '<rect x="18" y="20" width="1" height="1" fill="' + ink + '"/>' +
        '<rect x="19" y="21" width="1" height="1" fill="' + ink + '"/>';
    }
    return (
      '<svg viewBox="0 0 32 32" shape-rendering="crispEdges" aria-hidden="true">' +
        '<polygon points="7,4 19,4 19,9 25,9 25,28 7,28" fill="' + fill + '"/>' +
        '<polygon points="19,4 25,9 19,9" fill="' + ink + '" fill-opacity="0.16"/>' +
        '<rect x="6" y="3" width="14" height="1" fill="' + ink + '"/>' +
        '<rect x="6" y="4" width="1" height="24" fill="' + ink + '"/>' +
        '<rect x="6" y="28" width="20" height="1" fill="' + ink + '"/>' +
        '<rect x="25" y="9" width="1" height="19" fill="' + ink + '"/>' +
        '<rect x="20" y="4" width="1" height="1" fill="' + ink + '"/>' +
        '<rect x="21" y="5" width="1" height="1" fill="' + ink + '"/>' +
        '<rect x="22" y="6" width="1" height="1" fill="' + ink + '"/>' +
        '<rect x="23" y="7" width="1" height="1" fill="' + ink + '"/>' +
        '<rect x="24" y="8" width="1" height="1" fill="' + ink + '"/>' +
        '<rect x="19" y="4" width="1" height="6" fill="' + ink + '"/>' +
        '<rect x="19" y="9" width="6" height="1" fill="' + ink + '"/>' +
        face +
      "</svg>"
    );
  }

  function renderBrandIcon() {
    const svg = pageMascotSVG("happy", tok("--ink", "#3b2830"), tok("--surface", "#faeaee"), tok("--accent", "#b5436a"));
    const el = $("brandIcon");
    if (el) el.innerHTML = svg;
    document.querySelectorAll("[data-ava]").forEach((a) => { a.innerHTML = svg; });
    const mi = $("os9MenuIcon");
    if (mi) mi.innerHTML = pageMascotSVG("happy", "#111111", "#ffffff", "#27348b");
  }

  function applyRootAttrs() {
    const r = document.documentElement;
    if (state.font === "comic") {
      r.dataset.font = "comic";
      ensureFont("comic");
    } else {
      delete r.dataset.font;
    }
    if (state.calm) r.dataset.calm = "1";
    else delete r.dataset.calm;
    if (state.rfont && state.rfont !== "ptsans") {
      r.dataset.rfont = state.rfont;
      if (state.os9) ensureFont(state.rfont);
    } else {
      delete r.dataset.rfont;
    }
    if (state.os9Wall && state.os9Wall !== "tile") r.dataset.wall = state.os9Wall;
    else delete r.dataset.wall;
  }

  function applyTheme() {
    if (!THEMES[state.theme]) state.theme = "system";
    const deskOk = isDesktopPointer();
    const os9Btn = $("os9Btn");
    if (os9Btn) os9Btn.hidden = !deskOk;
    const skin = (state.os9 && deskOk)
      ? "os9"
      : (state.theme === "system" ? (hostDark() ? "space" : "light") : state.theme);
    if (document.documentElement.dataset.skin !== skin) document.documentElement.dataset.skin = skin;
    if (skin === "os9" && state.rfont !== "ptsans") ensureFont(state.rfont);
    const thBtn = $("theme");
    if (thBtn) thBtn.textContent = "тема: " + THEMES[state.theme];
    renderBrandIcon();
  }

  const listeners = new Set();
  function subscribe(fn) {
    listeners.add(fn);
    return () => listeners.delete(fn);
  }
  function setState(patch, opts) {
    const keys = Object.keys(patch || {});
    if (!keys.length) return;
    Object.assign(state, patch);
    save();
    applyRootAttrs();
    if (!opts || !opts.skipTheme) applyTheme();
    listeners.forEach((fn) => { try { fn(state, keys); } catch (e) {} });
    if (CU.moveInk) CU.moveInk();
  }

  try {
    matchMedia("(prefers-color-scheme: dark)").addEventListener("change", () => {
      if (state.theme === "system") applyTheme();
    });
  } catch (e) {}

  // Общий перехват Tab и Esc на document для модальных окон
  function bindDialogKeys(container, opts) {
    const isActive = () => !container.hidden && (!opts.isActive || opts.isActive());
    document.addEventListener("keydown", (e) => {
      if (!isActive()) return;
      if (e.key === "Escape") {
        if (opts.canEscape && !opts.canEscape()) return;
        if (opts.onEscape) {
          e.preventDefault();
          e.stopPropagation();
          opts.onEscape();
        }
        return;
      }
      if (e.key !== "Tab") return;
      const scope = (opts.focusScope && opts.focusScope()) || container;
      const focusable = Array.from(
        scope.querySelectorAll('button, input, textarea, select, a[href], [tabindex]:not([tabindex="-1"])')
      ).filter((el) => !el.disabled && !el.hidden && el.offsetParent !== null);
      if (!focusable.length) return;
      const idx = focusable.indexOf(document.activeElement);
      e.preventDefault();
      const next = idx < 0
        ? (e.shiftKey ? focusable.length - 1 : 0)
        : (idx + (e.shiftKey ? -1 : 1) + focusable.length) % focusable.length;
      focusable[next].focus();
    });
  }

  // Общее перетаскивание носителя (дискета / CD) и срез в слоте
  function attachSlotDrag(opts) {
    const {
      disc, drive, slot,
      nearPadX = 24, nearPadY = 30,
      moveBase = 140, moveCap = 420, sliceMs = 360,
      onStart, onInsert, onMiss
    } = opts;
    let phase = "idle", dx = 0, dy = 0, sx = 0, sy = 0, pid = null;

    const place = () => { disc.style.transform = "translate(" + dx + "px, " + dy + "px)"; };
    const isNear = () => {
      const d = disc.getBoundingClientRect(), r = drive.getBoundingClientRect();
      const cx = d.left + d.width / 2;
      return cx > r.left - nearPadX && cx < r.right + nearPadX && d.top < r.bottom + nearPadY && d.bottom > r.top;
    };

    function stopWindowDrag() {
      ["pointermove", "pointerup", "pointercancel", "mouseup"].forEach((t) => {
        window.removeEventListener(t, onWinEvent, true);
      });
      window.removeEventListener("blur", onWinBlur);
    }

    function reset() {
      stopWindowDrag();
      try { if (pid != null) disc.releasePointerCapture(pid); } catch (er) {}
      phase = "idle";
      dx = 0; dy = 0; pid = null;
      disc.classList.remove("drag", "back", "in");
      disc.style.transform = "";
      disc.style.clipPath = "";
      disc.style.webkitClipPath = "";
      disc.style.visibility = "";
      drive.classList.remove("near", "on");
    }

    function insert() {
      if (phase === "in" || phase === "done") return;
      stopWindowDrag();
      try { if (pid != null) disc.releasePointerCapture(pid); } catch (er) {}
      pid = null;
      phase = "in";
      disc.classList.remove("back", "drag");
      disc.classList.add("in");
      drive.classList.remove("near");
      if (onStart) onStart();
      const d = disc.getBoundingClientRect(), s = slot.getBoundingClientRect(), H = d.height;
      const tx = dx + (s.left + s.width / 2) - (d.left + d.width / 2);
      const ty = dy + (s.top + s.height / 2) - d.top;
      const finish = () => {
        phase = "done";
        disc.style.visibility = "hidden";
        if (onInsert) onInsert();
      };
      if (calm()) return finish();
      const tr = (a, b) => "translate(" + a + "px, " + b + "px)";
      const clip = (v) => { disc.style.clipPath = v; disc.style.webkitClipPath = v; };
      const run = (ms, ease, f, end) => {
        const t0 = performance.now();
        const tick = (now) => {
          const p = Math.min(1, (now - t0) / ms);
          f(ease(p));
          if (p < 1) requestAnimationFrame(tick); else end();
        };
        requestAnimationFrame(tick);
      };
      const out3 = (p) => 1 - Math.pow(1 - p, 3);
      const in3 = (p) => p * p * p;
      run(Math.min(moveCap, moveBase + Math.hypot(tx - dx, ty - dy) * 0.5), out3, (p) => {
        disc.style.transform = tr(dx + (tx - dx) * p, dy + (ty - dy) * p);
      }, () => {
        run(sliceMs, in3, (p) => {
          disc.style.transform = tr(tx, ty - H * p);
          clip("inset(" + (H * p).toFixed(2) + "px 0px 0px 0px)");
        }, finish);
      });
    }

    function finishDrop(ok) {
      if (phase !== "drag") return;
      const prevPid = pid;
      pid = null;
      stopWindowDrag();
      try { if (prevPid != null) disc.releasePointerCapture(prevPid); } catch (er) {}
      disc.classList.remove("drag");
      drive.classList.remove("near");
      if (ok && isNear()) return insert();
      const moved = Math.hypot(dx, dy);
      phase = "idle";
      disc.classList.add("back");
      dx = 0; dy = 0;
      place();
      if (ok && onMiss) onMiss(moved);
    }

    function onWinBlur() {
      finishDrop(false);
    }

    function onWinEvent(e) {
      if (phase !== "drag") return;
      if (e.type === "mouseup") return finishDrop(true);
      if (e.pointerId !== pid) return;
      if (e.type === "pointercancel") return finishDrop(false);
      if (e.type === "pointerup") return finishDrop(true);
      if (e.type === "pointermove") {
        if (e.pointerType === "mouse" && e.buttons === 0) return finishDrop(true);
        dx = e.clientX - sx;
        dy = e.clientY - sy;
        place();
        drive.classList.toggle("near", isNear());
      }
    }

    disc.addEventListener("dragstart", (e) => e.preventDefault());
    disc.addEventListener("pointerdown", (e) => {
      if (phase === "in" || phase === "done") return;
      if (e.pointerType === "mouse" && e.button !== 0) return;
      if (phase === "drag") finishDrop(false);
      e.preventDefault();
      if (onStart) onStart();
      phase = "drag";
      pid = e.pointerId;
      try { disc.setPointerCapture(pid); } catch (er) {}
      disc.classList.remove("back");
      disc.classList.add("drag");
      sx = e.clientX - dx;
      sy = e.clientY - dy;
      ["pointermove", "pointerup", "pointercancel", "mouseup"].forEach((t) => {
        window.addEventListener(t, onWinEvent, true);
      });
      window.addEventListener("blur", onWinBlur);
    });
    disc.addEventListener("keydown", (e) => {
      if (phase === "idle" && (e.key === "Enter" || e.key === " ")) {
        e.preventDefault();
        insert();
      }
    });

    return {
      insert,
      reset,
      cleanup: stopWindowDrag,
      getPhase: () => phase
    };
  }

  const CU = window.CU = {
    $, STORE_KEY, GAME_VER, SITE_BYTES_FALLBACK, THEMES, BOOT_TPL, state,
    isDesktopPointer, save, calm, tok, mascotName, hostDark,
    plural, esc, stripHtml, utf8Bytes, fmtKB,
    ensureFont, ensureOs9Fonts, measureSiteBytes,
    pageMascotSVG, renderBrandIcon, applyRootAttrs, applyTheme,
    subscribe, setState, bindDialogKeys, attachSlotDrag,
    os9: {},
    hooks: {}
  };

  applyRootAttrs();
})();
