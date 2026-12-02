(function (CU) {
  "use strict";

  const { $, state, calm, tok, mascotName, pageMascotSVG, setState, subscribe } = CU;

  /* =========================================================================
     Всплывающий тост и экран краша
     ========================================================================= */
  function showToast(text, sub) {
    document.querySelectorAll(".toast").forEach((e) => e.remove());
    const d = document.createElement("div");
    d.className = "toast";
    d.setAttribute("role", "status");
    const t = document.createElement("span");
    t.textContent = text;
    d.appendChild(t);
    if (sub) {
      const s = document.createElement("small");
      s.textContent = sub;
      d.appendChild(s);
    }
    d.onclick = () => d.remove();
    document.body.appendChild(d);
    setTimeout(() => d.remove(), 6000);
  }

  function sadCrash(o) {
    o = o || {};
    if (document.querySelector(".sadpage")) return;
    const ov = document.createElement("div");
    ov.className = "sadpage";
    ov.setAttribute("role", "alert");
    const box = document.createElement("div");
    box.className = "sad-box";
    const ico = document.createElement("div");
    ico.className = "sad-icon";
    ico.innerHTML = pageMascotSVG("crash", "#ffffff", "#000000", null);
    const codes = document.createElement("p");
    codes.className = "sad-codes";
    codes.textContent = o.codes || "0000000F\n0000CU_RU";
    const note = document.createElement("p");
    note.className = "sad-note";
    note.textContent = o.note || "страница не выдержала и упала.";
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "sad-btn";
    btn.textContent = "Перезапуск";
    btn.hidden = true;
    box.append(ico, codes, note, btn);
    ov.appendChild(box);
    document.body.appendChild(ov);
    CU.sadCrashSound();

    const t1 = setTimeout(() => {
      btn.hidden = false;
      try { btn.focus({ preventScroll: true }); } catch (e) {}
    }, 1500);
    const trap = (e) => {
      if (e.key === "Tab") {
        e.preventDefault();
        if (!btn.hidden) btn.focus();
      }
    };
    document.addEventListener("keydown", trap, true);

    let done = false;
    btn.onclick = () => {
      if (done) return;
      done = true;
      clearTimeout(t1);
      document.removeEventListener("keydown", trap, true);
      CU.crashSoundStop();
      box.remove();
      setTimeout(() => {
        if (o.onRestart) o.onRestart();
        const after = () => showToast(o.toast || "Перезагрузились. Больше так не ломай.", "CU RU");
        if (!rebootScreen(after)) { CU.chime(); after(); }
        ov.classList.add("out");
        setTimeout(() => ov.remove(), 450);
      }, 600);
    };
  }

  /* =========================================================================
     Журнал изменений
     ========================================================================= */
  function smoothDetails(d) {
    const sum = d.querySelector("summary");
    if (!sum) return;
    let anim = null, closing = false;
    const still = () => calm() || !d.animate;
    const finish = (open) => { d.open = open; anim = null; closing = false; d.style.height = ""; d.style.overflow = ""; };
    const run = (from, to, open) => {
      if (anim) anim.cancel();
      anim = d.animate({ height: [from + "px", to + "px"] }, { duration: open ? 340 : 260, easing: "cubic-bezier(.4, 0, .2, 1)" });
      anim.onfinish = () => finish(open);
    };
    d.smoothToggle = () => {
      if (still()) { d.open = !d.open; return; }
      d.style.overflow = "hidden";
      const cs = getComputedStyle(d);
      const shut = sum.offsetHeight + parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom) + parseFloat(cs.borderTopWidth) + parseFloat(cs.borderBottomWidth);
      if (closing || !d.open) {
        const from = anim ? d.getBoundingClientRect().height : shut;
        closing = false; d.open = true; d.style.height = "";
        const to = d.getBoundingClientRect().height;
        d.style.height = from + "px";
        run(from, to, true);
      } else {
        const from = d.getBoundingClientRect().height;
        closing = true;
        run(from, shut, false);
      }
    };
    sum.addEventListener("click", (e) => { e.preventDefault(); d.smoothToggle(); });
  }

  const logEl = $("log"), verBtn = $("ver");
  if (logEl && verBtn) {
    smoothDetails(logEl);
    const latest = logEl.querySelector("[data-v]");
    if (latest) verBtn.textContent = "v" + latest.dataset.v;
    const syncVer = () => verBtn.setAttribute("aria-expanded", logEl.open ? "true" : "false");
    logEl.addEventListener("toggle", syncVer);
    verBtn.onclick = () => { logEl.smoothToggle(); syncVer(); };
    syncVer();
  }

  /* =========================================================================
     Вкладки с плавной полоской и фильтр карточек
     ========================================================================= */
  const tabsWrap = $("tabs");
  const tabBtns = Array.from(document.querySelectorAll('#tabs [role="tab"]'));
  const tabPanels = tabBtns.map((b) => $(b.getAttribute("aria-controls")));
  const tabInk = document.createElement("span");
  tabInk.className = "tab-ink";
  tabInk.setAttribute("aria-hidden", "true");
  if (tabsWrap) tabsWrap.appendChild(tabInk);

  function moveInk() {
    const active = tabBtns.find((b) => b.getAttribute("aria-selected") === "true") || tabBtns[0];
    if (!active) return;
    tabInk.style.width = active.offsetWidth + "px";
    tabInk.style.transform = "translateX(" + active.offsetLeft + "px)";
  }

  function showTab(index) {
    tabBtns.forEach((b, i) => {
      const on = i === index;
      b.setAttribute("aria-selected", on ? "true" : "false");
      b.tabIndex = on ? 0 : -1;
      const p = tabPanels[i];
      if (!p) return;
      p.hidden = !on;
      if (on && !calm()) {
        Array.from(p.children).forEach((c, ci) => c.style.setProperty("--i", ci));
        p.classList.remove("in");
        void p.offsetWidth;
        p.classList.add("in");
      }
    });
    moveInk();
    if (tabPanels[index] === $("panelPolls") && CU.onOpenPolls) CU.onOpenPolls();
  }

  tabBtns.forEach((b, i) => { b.onclick = () => showTab(i); });
  if (tabsWrap) {
    tabsWrap.addEventListener("keydown", (e) => {
      if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
      e.preventDefault();
      const cur = tabBtns.findIndex((b) => b.getAttribute("aria-selected") === "true");
      const next = (cur + (e.key === "ArrowRight" ? 1 : -1) + tabBtns.length) % tabBtns.length;
      showTab(next);
      tabBtns[next].focus();
    });
    moveInk();
    requestAnimationFrame(() => tabsWrap.classList.add("ready"));
  }
  try { document.fonts.ready.then(moveInk); } catch (e) {}
  window.addEventListener("resize", moveInk);

  const filterBtns = Array.from(document.querySelectorAll("#ideaFilters [data-cat]"));
  const ideaCards = Array.from(document.querySelectorAll("#ideaGrid [data-cat]"));
  filterBtns.forEach((btn) => {
    btn.onclick = () => {
      const cat = btn.dataset.cat;
      filterBtns.forEach((b) => b.setAttribute("aria-pressed", b === btn ? "true" : "false"));
      ideaCards.forEach((c) => { c.hidden = (cat !== "all" && c.dataset.cat !== cat); });
    };
  });

  /* =========================================================================
     Переключатель тем с круговым View Transition
     ========================================================================= */
  const themeBtn = $("theme");
  if (themeBtn) {
    themeBtn.onclick = () => {
      if (CU.hooks.onThemeClick && CU.hooks.onThemeClick() === false) return;
      const go = () => {
        const next = { system: "light", light: "color", color: "space", space: "dark", dark: "system" }[state.theme] || "system";
        setState({ theme: next });
      };
      if (!document.startViewTransition || calm()) return go();
      const r = themeBtn.getBoundingClientRect();
      const x = r.left + r.width / 2, y = r.top + r.height / 2;
      const end = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
      const root = document.documentElement;
      root.classList.add("vt");
      const t = document.startViewTransition(go);
      const pc = (v) => v.toFixed(3) + "%";
      const cx = pc(x / innerWidth * 100), cy = pc(y / innerHeight * 100);
      const cr = pc(end / Math.sqrt((innerWidth * innerWidth + innerHeight * innerHeight) / 2) * 100);
      t.ready.then(() => root.animate(
        { clipPath: ["circle(0% at " + cx + " " + cy + ")", "circle(" + cr + " at " + cx + " " + cy + ")"] },
        { duration: 700, easing: "cubic-bezier(.4, 0, .2, 1)", pseudoElement: "::view-transition-new(root)" }
      )).catch(() => {});
      t.finished.finally(() => root.classList.remove("vt"));
    };
  }

  /* =========================================================================
     Окно настроек (синхронизируется через общий CU.subscribe)
     ========================================================================= */
  (function () {
    const modal = $("settingsModal"), openBtn = $("settingsBtn"), closeBtn = $("setClose");
    const toneBtns = Array.from(document.querySelectorAll("[data-tone-opt]"));
    const fontBtns = Array.from(document.querySelectorAll("[data-font-opt]"));
    const tsunBtn = $("toneTsun"), tsunNote = $("tsunNote");
    const skipChk = $("setSkipBoot"), calmChk = $("setCalm");
    if (!modal || !openBtn) return;

    const modalBox = modal.querySelector(".modal-box");
    let dodges = 0, curTx = 0, curTy = 0, dodgeLockUntil = 0;
    const DODGE_LINES = [
      "Эй, не наводись! (；￣Д￣)",
      "Я сказала — не трогай! (╬ Ò﹏Ó)"
    ];

    function resetTsunBtn() {
      dodges = 0; curTx = 0; curTy = 0; dodgeLockUntil = 0;
      tsunBtn.style.transform = "";
      tsunBtn.classList.remove("shiver");
      tsunNote.textContent = state.tone === "tsundere" ? "…Ладно, сам напросился. (・へ・)" : "";
    }

    function syncPrefsUI() {
      toneBtns.forEach((b) => b.setAttribute("aria-pressed", b.dataset.toneOpt === state.tone ? "true" : "false"));
      const tl = $("toneLabel"), tr = $("toneRow");
      if (tl) tl.textContent = state.tone === "tsundere" ? "Характер Страницы (в FAQ-чате)" : "Характер Сайта (в FAQ-чате)";
      if (tr) tr.setAttribute("aria-label", state.tone === "tsundere" ? "Характер Страницы" : "Характер Сайта");
      fontBtns.forEach((b) => b.setAttribute("aria-pressed", b.dataset.fontOpt === state.font ? "true" : "false"));
      skipChk.checked = !!state.skipBoot;
      calmChk.checked = !!state.calm;
    }

    function pickAwaySpot(mx, my) {
      const br = tsunBtn.getBoundingClientRect();
      const box = modalBox.getBoundingClientRect();
      const restL = br.left - curTx, restR = br.right - curTx;
      const restT = br.top - curTy, restB = br.bottom - curTy;
      const minTx = (box.left + 12) - restL, maxTx = (box.right - 12) - restR;
      const minTy = (box.top + 52) - restT, maxTy = (box.bottom - 12) - restB;
      const clamp = (v, lo, hi) => lo > hi ? 0 : Math.max(lo, Math.min(hi, v));

      const cx = (br.left + br.right) / 2, cy = (br.top + br.bottom) / 2;
      let vx = cx - mx, vy = cy - my;
      const len = Math.hypot(vx, vy) || 1;
      vx /= len; vy /= len;

      const cands = [
        [curTx + vx * 95, curTy + vy * 55],
        [curTx + vx * 130, curTy + vy * 80],
        [curTx - vx * 120, curTy + 60],
        [minTx, maxTy], [maxTx, maxTy], [minTx, minTy], [maxTx, minTy],
        [(minTx + maxTx) / 2, maxTy]
      ].map(([x, y]) => [clamp(x, minTx, maxTx), clamp(y, minTy, maxTy)]);

      const clearance = (tx, ty) => {
        const l = restL + tx, r = restR + tx, t = restT + ty, b = restB + ty;
        const dx = mx < l ? l - mx : (mx > r ? mx - r : -Math.min(mx - l, r - mx));
        const dy = my < t ? t - my : (my > b ? my - b : -Math.min(my - t, b - my));
        return (dx > 0 || dy > 0) ? Math.hypot(Math.max(0, dx), Math.max(0, dy)) : Math.max(dx, dy);
      };

      let best = cands[0], bestClear = -1e9;
      for (const [tx, ty] of cands) {
        const cl = clearance(tx, ty);
        const moved = Math.hypot(tx - curTx, ty - curTy);
        if (cl >= 24 && moved >= 35) return [tx, ty];
        if (cl > bestClear) { bestClear = cl; best = [tx, ty]; }
      }
      return best;
    }

    tsunBtn.addEventListener("pointerenter", (e) => {
      if (e.pointerType !== "mouse" || state.tone === "tsundere" || calm()) return;
      if (performance.now() < dodgeLockUntil) return;
      if (dodges < DODGE_LINES.length) {
        const [tx, ty] = pickAwaySpot(e.clientX, e.clientY);
        const rot = (tx >= curTx ? 1 : -1) * (5 + dodges * 2);
        curTx = tx; curTy = ty;
        dodgeLockUntil = performance.now() + 360;
        tsunBtn.style.transform = "translate(" + Math.round(tx) + "px," + Math.round(ty) + "px) rotate(" + rot + "deg)";
        tsunNote.textContent = DODGE_LINES[dodges++];
      } else {
        curTx = 0; curTy = 0;
        dodgeLockUntil = performance.now() + 360;
        tsunBtn.style.transform = "";
        tsunBtn.classList.add("shiver");
        tsunNote.textContent = "…Ладно, жми уже, раз такой упёртый! (￣^￣)";
      }
    });
    tsunBtn.addEventListener("pointerleave", () => {
      if (dodges >= DODGE_LINES.length) tsunBtn.classList.remove("shiver");
    });

    toneBtns.forEach((b) => {
      b.onclick = () => {
        setState({ tone: b.dataset.toneOpt }, { skipTheme: true });
        curTx = 0; curTy = 0;
        tsunBtn.style.transform = "";
        tsunBtn.classList.remove("shiver");
        if (state.tone === "tsundere") {
          tsunNote.textContent = "Доволен? Только не жди, что я буду вежливой. (ᓀ‸ᓂ)";
          if (!calm()) {
            tsunBtn.classList.add("shiver");
            setTimeout(() => tsunBtn.classList.remove("shiver"), 650);
          }
        } else if (state.tone === "friendly") {
          tsunNote.textContent = "Ура, будем дружить!";
        } else {
          tsunNote.textContent = "";
        }
      };
    });

    fontBtns.forEach((b) => {
      b.onclick = () => setState({ font: b.dataset.fontOpt }, { skipTheme: true });
    });
    skipChk.onchange = () => setState({ skipBoot: skipChk.checked }, { skipTheme: true });
    calmChk.onchange = () => setState({ calm: calmChk.checked }, { skipTheme: true });

    function openSet() {
      CU.ensureFont("comic");
      syncPrefsUI();
      resetTsunBtn();
      modal.hidden = false;
      closeBtn.focus({ preventScroll: true });
    }
    function closeSet() {
      modal.hidden = true;
      openBtn.focus({ preventScroll: true });
    }
    openBtn.onclick = () => {
      if (document.documentElement.dataset.skin === "os9" && CU.os9.winShow) {
        CU.os9.winShow("prefs");
        return;
      }
      openSet();
    };
    closeBtn.onclick = closeSet;
    modal.addEventListener("click", (e) => { if (e.target === modal) closeSet(); });
    CU.bindDialogKeys(modal, { onEscape: closeSet });

    subscribe(syncPrefsUI);
    syncPrefsUI();
  })();

  /* =========================================================================
     Экран загрузки с дискетой (через общий CU.attachSlotDrag)
     ========================================================================= */
  function rebootScreen(onDone) {
    if (!CU.BOOT_TPL || document.querySelector(".boot")) return false;
    const ov = CU.BOOT_TPL.cloneNode(true);
    ov.hidden = false;
    document.body.appendChild(ov);
    document.body.classList.add("booting");
    runBoot(ov, onDone);
    return true;
  }

  function runBoot(ov, onDone) {
    const q = (s) => ov.querySelector(s);
    const disk = q(".boot-disk"), drive = q(".boot-drive"), icon = q(".boot-icon");
    const title = q(".boot-title"), slot = q(".boot-slot"), skip = q(".boot-skip"), hint = q(".boot-hint");
    if (document.documentElement.dataset.skin === "os9") {
      if (title) title.textContent = "Вставьте дискету";
      if (hint) hint.innerHTML = 'Перетащите дискету в дисковод<span class="boot-esc"> · Esc — пропустить</span>';
    }
    const face = (mood) => {
      icon.innerHTML = pageMascotSVG(
        mood,
        tok("--ink", "#3b2830"),
        tok("--surface", "#faeaee"),
        mood === "happy" ? tok("--accent", "#b5436a") : null
      );
    };
    let gone = false, misses = 0;
    face("sleep");

    function leave() {
      if (gone) return;
      gone = true;
      if (drag) drag.cleanup();
      document.removeEventListener("keydown", key, true);
      document.body.classList.remove("booting");
      if (onDone) setTimeout(onDone, calm() ? 0 : 350);
      else if (CU.hooks.onBootFinish) CU.hooks.onBootFinish();
      if (calm() || !ov.animate) { ov.remove(); return; }
      ov.classList.add("out");
      setTimeout(() => ov.remove(), 520);
      const m = document.querySelector("main");
      if (m && m.animate) m.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 480, easing: "ease-out" });
    }

    function wake() {
      if (gone) return;
      ov.classList.add("awake");
      drive.classList.add("on");
      face("happy");
      title.textContent = "Загрузка…";
      CU.chime();
      setTimeout(leave, calm() ? 900 : 1500);
    }

    const drag = CU.attachSlotDrag({
      disc: disk,
      drive,
      slot,
      nearPadX: 24,
      nearPadY: 30,
      moveBase: 140,
      moveCap: 420,
      sliceMs: 360,
      onStart: () => CU.getAudio(),
      onInsert: wake,
      onMiss: (moved) => {
        if (moved <= 36) return;
        misses++;
        if (misses === 4) title.textContent = "Дисковод выше. Не промахивайся.";
        else if (misses >= 7) {
          title.textContent = "Ладно, сам вставлю.";
          setTimeout(() => { if (drag.getPhase() === "idle" && !gone) drag.insert(); }, 450);
        }
      }
    });

    if (skip) skip.onclick = () => leave();
    const key = (e) => {
      if (gone) return;
      if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); leave(); }
      else if (e.key === "Tab") { e.preventDefault(); if (drag.getPhase() === "idle") disk.focus(); }
    };
    document.addEventListener("keydown", key, true);
  }

  CU.showToast = showToast;
  CU.sadCrash = sadCrash;
  CU.moveInk = moveInk;
  CU.showTab = showTab;
  CU.rebootScreen = rebootScreen;
  CU.runBoot = runBoot;

  CU.applyTheme();
  window.__cuBoot = true;
  const initialBoot = $("boot");
  if (initialBoot && !state.skipBoot) {
    initialBoot.hidden = false;
    runBoot(initialBoot);
  } else {
    if (initialBoot) initialBoot.remove();
    document.body.classList.remove("booting");
  }
})(window.CU);
