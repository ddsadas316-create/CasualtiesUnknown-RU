(function (CU) {
  "use strict";

  const { $, THEMES, state, calm, plural, utf8Bytes, fmtKB, setState, subscribe, showToast } = CU;

  const PX_PAL = {
    k: "#111111", w: "#ffffff", l: "#ececf2", g: "#c4c4ce", d: "#7a7a86",
    b: "#27348b", p: "#8e98e6", c: "#c9cdee", n: "#36c94d", s: "#2b80c4",
    a: "#76c8f2", m: "#f2b6dc", y: "#fff8c4", o: "#d6cb96", r: "#c93b2b",
    t: "#1c7c85", e: "#104e56", z: "#06181e"
  };
  const PX_SPRITES = {
    hd: ["................","................","................","..kkkkkkkkkkkk..",".kwwwwwwwwwwwwk.",".kllllllllllllk.",".klbbbblllllllk.",".kllllllllllllk.",".kggggggggggggk.",".kgkkkkkkkggngk.",".kggggggggggggk.","..kkkkkkkkkkkk..","................","................","................","................"],
    archive: ["................","..kkkkkkkkk.....","..kwwwwwwwkk....","..kwwwwwwwkck...","..kwwwwwwwkcck..","..kwwwwwwwkkkk..","..kwwwwwwwwwwk..","..kwwkkwwkkwwk..","..kwwkkwwkkwwk..","..kwwwwwwwwwwk..","..kwwwbbbbwwwk..","..kwwwwwwwwwwk..","..kwwwwwwwwwwk..","..kllllllllllk..","..kkkkkkkkkkkk..","................"],
    browser: ["................",".kkkkkkkkkkkkkk.",".keeeeeeeeeeeek.",".kettttttttttek.",".kettwwwwwwttek.",".ketwwttttwwtek.",".ketwwtttttttek.",".ketwwtttttttek.",".kzzwwzzzzzzzzk.",".kzzwwzzzzzzzzk.",".kzzwwzzzzwwzzk.",".kzzzwwwwwwzzzk.",".kzzzzzzzzzzzzk.",".keeeeeeeeeeeek.",".kkkkkkkkkkkkkk.","................"],
    prefs: ["................",".kkkkkkkkkkkkkk.",".kwwwwwwwwwwwwk.",".kllllllllllllk.",".kllllllkkklllk.",".klkkkkkpbkkklk.",".kllllllkkklllk.",".kllllllllllllk.",".klllkkkllllllk.",".klkkpbkkkkkklk.",".klllkkkllllllk.",".kllllllllllllk.",".kggggggggggggk.",".kkkkkkkkkkkkkk.","................","................"],
    calc: ["................","...kkkkkkkkkk...","..kkkkkkkkkkkk..","..kkwwwwwwwwkk..","..kkwwwwwkwwkk..","..kkwwwwwwwwkk..","..kkkkkkkkkkkk..","..kkwwkwwkwwkk..","..kkkkkkkkkkkk..","..kkwwkwwkwwkk..","..kkkkkkkkkkkk..","..kkwwkwwkppkk..","..kkwwkwwkppkk..","..kkwwwwwkppkk..","..kkkkkkkkkkkk..","...kkkkkkkkkk..."],
    pad: ["................","..kkkkkkkkkkkk..","..kyyyyyyyyyyk..","..kyyddddddyyk..","..kyyyyyyyyyyk..","..kyyddddddyyk..","..kyyyyyyyyyyk..","..kyyddddyyyyk..","..kyyyyyyyyyyk..","..kyyddddyyyyk..","..kkyyyyyyyyyk..","..kokyyyyyyyyk..","..kookyyyyyyyk..","..koookyyyyyyk..","..kkkkkkkkkkkk..","................"],
    trash: ["................",".....kkkkkk.....","....kllllllk....","..kkkkkkkkkkkk..","..kwwwwwwwwwwk..","..kkkkkkkkkkkk..","...kllgllgllk...","...kllgllgllk...","...kllgllgllk...","...kllgllgllk...","...kllgllgllk...","...kllgllgllk...","...kllgllgllk...","...kggggggggk...","...kkkkkkkkkk...","................"],
    wall: ["................",".kkkkkkkkkkkkkk.",".kppppppppppppk.",".kpccpccppccppk.",".kpccpccppccppk.",".kppppppppppppk.",".kppccppccpccpk.",".kppccppccpccpk.",".kppppppppppppk.",".kpccpccppccppk.",".kpccpccppccppk.",".kppppppppppppk.",".kbbbbbbbbbbbbk.",".kkkkkkkkkkkkkk.","................","................"],
    font: ["................",".kkkkkkkkkkkkkk.",".kwwwwwwwwwwwwk.",".kwwwwwkkwwwwwk.",".kwwwwkwwkwwwwk.",".kwwwkwwwwkwwwk.",".kwwwkwwwwkwwwk.",".kwwwkkkkkkwwwk.",".kwwwkwwwwkwwwk.",".kwwwkwwwwkwwwk.",".kwwkkwwwwkkwwk.",".kwwwwwwwwwwwwk.",".kggggggggggggk.",".kkkkkkkkkkkkkk.","................","................"],
    soundOn: ["................","................",".......kk.......","......kpk.......",".....kppk..k....","..kkkpppk...k...","..kpppppk.k..k..","..kpppppk..k.k..","..kpppppk..k.k..","..kpppppk.k..k..","..kkkpppk...k...",".....kppk..k....","......kpk.......",".......kk.......","................","................"],
    soundOff: ["................","................",".......kk.......","......kpk.......",".....kppk.......","..kkkpppk.r...r.","..kpppppk..r.r..","..kpppppk...r...","..kpppppk...r...","..kpppppk..r.r..","..kkkpppk.r...r.",".....kppk.......","......kpk.......",".......kk.......","................","................"],
    cd: ["................",".....kkkkkk.....","...kkwwaaaakk...","..kwwaaacccmmk..","..kwaaacccmmwk..",".kwaacckkccmmwk.",".kwaackwwkcmmwk.",".kwacckwwkccmwk.",".kwacckwwkccmwk.",".kwaackwwkcmmwk.",".kwaacckkccmmwk.","..kwmmcccaaawk..","..kmmcccaaawwk..","...kkaaaawwkk...",".....kkkkkk.....","................"],
    about: ["................",".kkkkkkkkkkkkkk.",".kcccccccccccck.",".kcbbbbbbbbbbck.",".kcbwwwkkwwwbck.",".kcbwwwkkwwwbck.",".kcbwwwwwwwwbck.",".kcbwwkkkwwwbck.",".kcbwwwkkwwwbck.",".kcbwwwkkwwwbck.",".kcbwwwkkwwwbck.",".kcbwwkkkkwwbck.",".kcbbbbbbbbbbck.",".kcccccccccccck.",".kkkkkkkkkkkkkk.","................"],
    exit: ["................","..kkkkkkkk......","..kwwwwwwk......","..kwwwwwwk......","..kwwwwwwk..k...","..kwwwwwwk..kk..","..kwwwbbbbbbbkk.","..kwwwbbbbbbbbk.","..kwwwbbbbbbbkk.","..kwwwwwwk..kk..","..kwwwwwwk..k...","..kwwwwwwk......","..kggggggk......","..kkkkkkkk......","................","................"],
    back: ["................","................","......kk........",".....kpk........","....kppk........","...kpppk........","..kppppkkkkkkk..",".kpppppppppppk..","..kppppkkkkkkk..","...kpppk........","....kppk........",".....kpk........","......kk........","................","................","................"],
    fwd: ["................","................","........kk......","........kpk.....","........kppk....","........kpppk...","..kkkkkkkppppk..","..kpppppppppppk.","..kkkkkkkppppk..","........kpppk...","........kppk....","........kpk.....","........kk......","................","................","................"],
    home: ["................",".......kk.......","......kppk......",".....kppppk.....","....kppppppk....","...kppppppppk...","..kppppppppppk..",".kkkkkkkkkkkkkk.","...kwwwwwwwwk...","...kwwkkkkwwk...","...kwwkbbkwwk...","...kwwkbbkwwk...","...kwwkbbkwwk...","...kkkkkkkkkk...","................","................"],
    reload: ["................","................",".....kkkkkk.....","...kkbbbbbbkk...","..kbbkkkkkkbbk..","..kbk......kbbk.","..kbk.....kbbbk.","..kbk.....kkkkk.","..kbk...........","..kbk......kbk..","..kbbkkkkkkbbk..","...kkbbbbbbkk...",".....kkkkkk.....","................","................","................"],
    list: ["................","..kkkkkkkkkkkk..","..kwwwwwwwwwwk..","..kwbwwbbbbwwk..","..kwwwwwwwwwwk..","..kwbwwbbbbwwk..","..kwwwwwwwwwwk..","..kwbwwbbbbwwk..","..kwwwwwwwwwwk..","..kwbwwbbbbwwk..","..kwwwwwwwwwwk..","..kggggggggggk..","..kkkkkkkkkkkk..","................","................","................"],
    stop: ["................","................",".....kkkkkk.....","....krrrrrrk....","...krrrrrrrrk...","..krrrrrrrrrrk..","..krrwwrrwwrrk..","..krrrwwwwrrrk..","..krrrwwwwrrrk..","..krrwwrrwwrrk..","..krrrrrrrrrrk..","...krrrrrrrrk...","....krrrrrrk....",".....kkkkkk.....","................","................"],
    doc: ["................","...kkkkkkkk.....","...kwwwwwwkk....","...kwwwwwwkck...","...kwwwwwwkkkk..","...kwwddddwwwk..","...kwwwwwwwwwk..","...kwwddddwwwk..","...kwwwwwwwwwk..","...kwwdddwwwwk..","...kwwwwwwwwwk..","...klllllllllk..","...kkkkkkkkkkk..","................","................","................"]
  };
  const pxCache = {};
  function pxSvg(name) {
    if (pxCache[name]) return pxCache[name];
    const rows = PX_SPRITES[name] || PX_SPRITES.doc;
    let out = '<svg viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true">';
    for (let y = 0; y < rows.length; y++) {
      const row = rows[y];
      for (let x = 0; x < row.length; x++) {
        const ch = row[x];
        if (ch === "." || !PX_PAL[ch]) continue;
        let w = 1;
        while (x + w < row.length && row[x + w] === ch) w++;
        out += '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="1" fill="' + PX_PAL[ch] + '"/>';
        x += w - 1;
      }
    }
    out += "</svg>";
    return (pxCache[name] = out);
  }
  function renderAllPx() {
    document.querySelectorAll("[data-px]").forEach((el) => {
      el.innerHTML = pxSvg(el.dataset.px);
    });
  }
  renderAllPx();

  CU.os9.pxSvg = pxSvg;
  CU.os9.renderAllPx = renderAllPx;

  const menuBar = $("os9Menu");
  if (!menuBar) return;

  const WALL_NAMES = { tile: "Плитка CU", wave: "Синяя волна", dots: "Точки Platinum" };
  const WALL_ORDER = ["tile", "wave", "dots"];
  const FONT_ORDER = ["ptsans", "pixelify", "dotgothic", "tiny5"];
  const FONT_NAMES = { ptsans: "PT Sans", pixelify: "Pixelify Sans", dotgothic: "DotGothic16", tiny5: "Tiny5" };

  const fontCmds = menuBar.querySelectorAll("[data-os9-font]");
  const wallCmds = menuBar.querySelectorAll("[data-os9-wall]");

  function syncMenuChecks() {
    const curFont = state.rfont || "ptsans";
    fontCmds.forEach((b) => b.setAttribute("aria-checked", b.dataset.os9Font === curFont ? "true" : "false"));
    const curWall = state.os9Wall || "tile";
    wallCmds.forEach((b) => b.setAttribute("aria-checked", b.dataset.os9Wall === curWall ? "true" : "false"));
  }
  fontCmds.forEach((b) => {
    b.onclick = () => {
      closeMenus();
      setState({ rfont: b.dataset.os9Font }, { skipTheme: true });
    };
  });
  wallCmds.forEach((b) => {
    b.onclick = () => {
      closeMenus();
      setState({ os9Wall: b.dataset.os9Wall }, { skipTheme: true });
    };
  });

  // Менеджер окон рабочего стола
  const ghost = $("os9DragGhost");
  const deskIcons = Array.from(document.querySelectorAll("#os9Desk .os9-ico, #os9TrashWrap .os9-ico"));
  const isOs9Now = () => document.documentElement.dataset.skin === "os9";
  const menuBottom = () => { const r = menuBar.getBoundingClientRect(); return r.bottom > 0 ? r.bottom : 26; };

  function updateDiskInfo() {
    const el = $("diskWinInfo");
    if (!el) return;
    const vis = document.querySelectorAll("#winDisk .pf-item:not([hidden])").length;
    const usedMB = CU.measureSiteBytes() / (1024 * 1024);
    const freeTxt = Math.max(0, 40 - usedMB).toFixed(1).replace(".", ",") + " МБ";
    el.textContent = vis + " " + plural(vis, "объект", "объекта", "объектов") + " · " + freeTxt + " доступно";
  }

  function refreshAbout() {
    const latest = document.querySelector("#log [data-v]");
    const verStr = latest ? "v" + latest.dataset.v : "v2.1";
    $("abSysVer").textContent = "CU.ARC OS 9 (" + verStr + ")";
    $("abGameVer").textContent = CU.GAME_VER;
    $("abBaseTheme").textContent = THEMES[state.theme] || "как в системе";
    const toneMap = {
      neutral: "Нейтральный (Сайт)",
      friendly: "Дружелюбный (Сайт)",
      tsundere: "Цундере (Страница)"
    };
    $("abTone").textContent = toneMap[state.tone] || "Нейтральный (Сайт)";

    const sysBytes = CU.measureSiteBytes();
    const ideasEl = $("ideaGrid");
    const ideasCount = ideasEl ? ideasEl.querySelectorAll("[data-cat]").length : 0;
    const ideasBytes = ideasEl ? utf8Bytes(ideasEl.innerHTML) : 0;
    const pollsEl = $("panelPolls");
    const pollsCount = pollsEl ? pollsEl.querySelectorAll("[data-poll-id]").length : 0;
    let savedVotesStr = "", myVoteCount = 0;
    try {
      savedVotesStr = localStorage.getItem("cu-ru-votes-v1") || "";
      const vo = JSON.parse(savedVotesStr || "{}");
      myVoteCount = Object.keys(vo || {}).length;
    } catch (e) {}
    const pollsBytes = (pollsEl ? utf8Bytes(pollsEl.innerHTML) : 0) + utf8Bytes(savedVotesStr);
    const faqBytes = utf8Bytes(JSON.stringify(CU.FAQ || []));
    let storeBytes = 0;
    try {
      storeBytes = utf8Bytes(localStorage.getItem(CU.STORE_KEY) || "") + utf8Bytes(savedVotesStr);
    } catch (e) {}

    const usedMB = sysBytes / (1024 * 1024);
    const freeTxt = Math.max(0, 40 - usedMB).toFixed(1).replace(".", ",") + " МБ";
    $("abDiskFree").textContent = freeTxt + " из 40,0 МБ";
    updateDiskInfo();

    $("abLblIdeas").textContent = "Мёртвые идеи (" + ideasCount + ")";
    $("abLblPolls").textContent = "Голосование (" + pollsCount + (myVoteCount ? " · голосов: " + myVoteCount : "") + ")";
    $("abLblFaq").textContent = "Вопросы и ответы (" + (CU.FAQ ? CU.FAQ.length : 0) + ")";

    const rows = [
      { val: $("abSzSys"), bar: $("abBarSys"), b: sysBytes },
      { val: $("abSzIdeas"), bar: $("abBarIdeas"), b: ideasBytes },
      { val: $("abSzPolls"), bar: $("abBarPolls"), b: pollsBytes },
      { val: $("abSzFaq"), bar: $("abBarFaq"), b: faqBytes },
      { val: $("abSzStore"), bar: $("abBarStore"), b: storeBytes }
    ];
    const maxB = Math.max(1, ...rows.map((r) => r.b));
    rows.forEach((r) => {
      r.val.textContent = fmtKB(r.b);
      const pct = r.b > 0 ? Math.max(6, Math.round((r.b / maxB) * 100)) : 0;
      r.bar.style.width = pct + "%";
      r.bar.classList.toggle("zero", pct === 0);
    });
  }

  function refreshTrash() {
    const grid = $("trashGrid"), info = $("trashWinInfo");
    if (!grid) return;
    grid.textContent = "";
    const cards = Array.from(document.querySelectorAll("#ideaGrid .card[data-cat]"));
    if (info) {
      info.textContent = cards.length + " " +
        plural(cards.length, "похороненная идея", "похороненные идеи", "похороненных идей") +
        " · двойной щелчок открывает в архиве";
    }
    const docSvg = pxSvg("doc");
    cards.forEach((card) => {
      const h3 = card.querySelector("h3");
      const title = h3 ? h3.textContent.trim() : "Идея";
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "pf-item";
      btn.innerHTML = docSvg;
      const sp = document.createElement("span");
      sp.textContent = title;
      btn.appendChild(sp);
      const jump = () => {
        winShow("main");
        CU.showTab(0);
        const allBtn = document.querySelector('#ideaFilters [data-cat="all"]');
        if (allBtn) allBtn.click();
        setTimeout(() => {
          card.scrollIntoView({ behavior: calm() ? "auto" : "smooth", block: "center" });
        }, 40);
      };
      btn.ondblclick = jump;
      btn.onkeydown = (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); jump(); } };
      grid.appendChild(btn);
    });
  }

  let syncCp = () => {};
  const WIN = {
    main: { el: document.querySelector("main.wrap"), bar: $("mainBar"), main: true },
    about: { el: $("winAbout"), bar: $("winAbout").querySelector(".pbar"), onShow: refreshAbout },
    disk: { el: $("winDisk"), bar: $("winDisk").querySelector(".pbar"), onShow: updateDiskInfo },
    calc: { el: $("winCalc"), bar: $("winCalc").querySelector(".pbar") },
    pad: { el: $("winPad"), bar: $("winPad").querySelector(".pbar") },
    trash: { el: $("winTrash"), bar: $("winTrash").querySelector(".pbar"), onShow: refreshTrash },
    browser: { el: $("winBrowser"), bar: $("winBrowser").querySelector(".pbar"), onShow: () => { if (CU.os9.onShowBrowser) CU.os9.onShowBrowser(); } },
    prefs: { el: $("winPrefs"), bar: $("winPrefs").querySelector(".pbar"), onShow: () => { CU.ensureOs9Fonts(); syncCp(); } }
  };
  const winOrder = ["disk", "trash", "pad", "calc", "prefs", "browser", "about", "main"];

  function winIsOpen(id) {
    const w = WIN[id];
    if (!w || !w.el) return false;
    return w.main ? !w.el.classList.contains("rclosed") : !w.el.hidden;
  }
  function deskSync() {
    deskIcons.forEach((b) => b.classList.toggle("open", winIsOpen(b.dataset.win)));
  }
  function winLayers() {
    winOrder.forEach((id, i) => {
      if (WIN[id] && WIN[id].el) WIN[id].el.style.zIndex = String(30 + i);
    });
    const top = winOrder.slice().reverse().find(winIsOpen);
    Object.keys(WIN).forEach((id) => {
      if (WIN[id] && WIN[id].bar) WIN[id].bar.classList.toggle("off", id !== top);
    });
    deskSync();
  }
  function winFront(id) {
    const k = winOrder.indexOf(id);
    if (k >= 0) winOrder.splice(k, 1);
    winOrder.push(id);
    winLayers();
  }
  function winClamp(el, x, y) {
    const w = el.offsetWidth || 260, top = menuBottom();
    return {
      x: Math.round(Math.min(Math.max(x, 64 - w), innerWidth - 64)),
      y: Math.round(Math.min(Math.max(y, top + 2), innerHeight - 28))
    };
  }
  function winPlace(id, x, y) {
    const el = WIN[id].el, p = winClamp(el, x, y);
    el.style.left = p.x + "px";
    el.style.top = p.y + "px";
    return p;
  }
  function winDefault(id) {
    const el = WIN[id].el, top = menuBottom();
    const presets = {
      about: { x: Math.max(24, (innerWidth - 118 - el.offsetWidth) / 2), y: top + 46 },
      disk: { x: Math.max(24, innerWidth - 130 - el.offsetWidth), y: top + 34 },
      calc: { x: 34, y: top + 44 },
      pad: { x: Math.max(24, innerWidth - 150 - el.offsetWidth), y: Math.max(top + 60, innerHeight - el.offsetHeight - 64) },
      trash: { x: Math.max(24, (innerWidth - 118 - el.offsetWidth) / 2 + 24), y: top + 90 },
      browser: { x: Math.max(20, (innerWidth - 118 - el.offsetWidth) / 2), y: top + 28 },
      prefs: { x: Math.max(24, (innerWidth - 118 - el.offsetWidth) / 2 - 20), y: top + 58 }
    };
    return presets[id] || { x: 80, y: top + 50 };
  }
  function winPosition(id) {
    const saved = state.os9Win && state.os9Win[id];
    winPlace(id, (saved || winDefault(id)).x, (saved || winDefault(id)).y);
  }
  function winShow(id) {
    const w = WIN[id];
    if (!w || !w.el) return;
    if (w.main) {
      w.el.classList.remove("rclosed", "rshaded");
    } else {
      const wasHidden = w.el.hidden;
      w.el.hidden = false;
      w.el.classList.remove("rshaded");
      if (w.onShow) w.onShow();
      if (wasHidden) winPosition(id);
    }
    winFront(id);
    if (!w.main) { try { w.el.focus({ preventScroll: true }); } catch (e) {} }
  }
  function winToggle(id) {
    if (winIsOpen(id)) winClose(id); else winShow(id);
  }
  function winClose(id) {
    const w = WIN[id];
    if (!w || !winIsOpen(id)) return;
    const had = w.el.contains(document.activeElement);
    if (w.main) w.el.classList.add("rclosed");
    else w.el.hidden = true;
    winLayers();
    if (had) {
      const to = document.querySelector('.os9-ico[data-win="' + id + '"]') || menuBar.querySelector(".om-item");
      if (to) { try { to.focus({ preventScroll: true }); } catch (e) {} }
    }
  }
  function winShade(id) {
    const w = WIN[id];
    if (w && w.el) w.el.classList.toggle("rshaded");
  }
  function winArrange() {
    setState({ os9Win: {} }, { skipTheme: true });
    Object.keys(WIN).forEach((id) => {
      if (WIN[id] && !WIN[id].main && winIsOpen(id)) winPosition(id);
    });
  }
  function winResetAll() {
    Object.keys(WIN).forEach((id) => {
      const w = WIN[id];
      if (!w || !w.el) return;
      w.el.classList.remove("rshaded");
      if (w.main) w.el.classList.remove("rclosed");
      else w.el.hidden = true;
    });
    winLayers();
  }

  if ($("mainCloseBtn")) $("mainCloseBtn").onclick = () => winClose("main");
  if ($("mainShadeBtn")) $("mainShadeBtn").onclick = () => winShade("main");

  Object.keys(WIN).forEach((id) => {
    const w = WIN[id];
    if (!w || !w.el || !w.bar) return;
    w.el.addEventListener("pointerdown", () => { if (isOs9Now()) winFront(id); }, true);
    if (w.main) return;
    const cBtn = w.bar.querySelector("[data-win-close]");
    const sBtn = w.bar.querySelector("[data-win-shade]");
    if (cBtn) cBtn.onclick = () => winClose(id);
    if (sBtn) sBtn.onclick = () => winShade(id);
    w.el.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !e.defaultPrevented) {
        e.preventDefault();
        winClose(id);
      }
    });

    let drag = null;
    const finish = (apply) => {
      if (!drag) return;
      const d = drag;
      drag = null;
      ghost.hidden = true;
      ["pointermove", "pointerup", "pointercancel", "mouseup"].forEach((t) => removeEventListener(t, onDrag, true));
      removeEventListener("blur", onBlur);
      try { w.bar.releasePointerCapture(d.pid); } catch (er) {}
      if (apply && d.moved) {
        const p = winPlace(id, d.x, d.y);
        setState({ os9Win: Object.assign({}, state.os9Win, { [id]: p }) }, { skipTheme: true });
      }
    };
    const onBlur = () => finish(true);
    function onDrag(e) {
      if (!drag) return;
      if (e.type === "mouseup") return finish(true);
      if (e.pointerId !== drag.pid) return;
      if (e.type !== "pointermove") return finish(true);
      if (e.buttons === 0) return finish(true);
      const p = winClamp(w.el, e.clientX - drag.dx, e.clientY - drag.dy);
      if (!drag.moved && Math.abs(p.x - drag.x0) + Math.abs(p.y - drag.y0) < 3) return;
      drag.moved = true;
      drag.x = p.x;
      drag.y = p.y;
      ghost.hidden = false;
      ghost.style.left = p.x + "px";
      ghost.style.top = p.y + "px";
    }
    w.bar.addEventListener("pointerdown", (e) => {
      if (!isOs9Now() || e.button !== 0 || e.target.closest("button")) return;
      e.preventDefault();
      finish(true);
      const r = w.el.getBoundingClientRect();
      drag = { pid: e.pointerId, dx: e.clientX - r.left, dy: e.clientY - r.top, x0: r.left, y0: r.top, x: r.left, y: r.top, moved: false };
      try { w.bar.setPointerCapture(e.pointerId); } catch (er) {}
      Object.assign(ghost.style, { width: r.width + "px", height: r.height + "px", left: r.left + "px", top: r.top + "px" });
      ["pointermove", "pointerup", "pointercancel", "mouseup"].forEach((t) => addEventListener(t, onDrag, true));
      addEventListener("blur", onBlur);
    });
  });

  addEventListener("resize", () => {
    Object.keys(WIN).forEach((id) => {
      const w = WIN[id];
      if (w && !w.main && winIsOpen(id)) {
        const r = w.el.getBoundingClientRect();
        winPlace(id, r.left, r.top);
      }
    });
  });

  deskIcons.forEach((b) => {
    let lastPtr = "mouse";
    b.addEventListener("pointerdown", (e) => { lastPtr = e.pointerType || "mouse"; });
    b.addEventListener("click", (e) => {
      deskIcons.forEach((x) => { if (x !== b) x.classList.remove("sel"); });
      b.classList.add("sel");
      if (e.detail === 0 || lastPtr === "touch") winShow(b.dataset.win);
    });
    b.addEventListener("dblclick", () => {
      b.classList.remove("sel");
      winShow(b.dataset.win);
    });
  });
  document.addEventListener("pointerdown", (e) => {
    if (!(e.target.closest && e.target.closest(".os9-ico"))) {
      deskIcons.forEach((x) => x.classList.remove("sel"));
    }
  });

  // Калькулятор (с корректным форматированием больших чисел и стиранием знака)
  let calcDiv0 = 0;
  (function () {
    const lcd = $("calcLcd"), keys = $("calcKeys"), win = $("winCalc");
    if (!lcd || !keys) return;
    let cur = "0", acc = null, op = null, fresh = false;

    const formatNum = (val) => {
      if (typeof val !== "number" || !Number.isFinite(val)) return "Ошибка";
      if (val === 0) return "0";
      const clean = Number(val.toPrecision(12));
      const str = String(clean);
      if (str.length <= 14) return str;
      return clean.toExponential(7).replace(/\.?0+e/, "e");
    };
    const show = (v) => { lcd.textContent = String(v); };
    const compute = (a, b, o) => {
      if (o === "+") return a + b;
      if (o === "-") return a - b;
      if (o === "*") return a * b;
      if (o === "/") return b === 0 ? "Ошибка" : a / b;
      return b;
    };
    const onDiv0 = () => {
      calcDiv0++;
      if (calcDiv0 >= 3) {
        calcDiv0 = 0;
        CU.sadCrash({
          codes: "00000000\n0000DIV0",
          note: "вы трижды поделили на ноль. калькулятор не выдержал.",
          toast: "Калькулятор перезапущен. Пожалуйста, больше не делите на ноль."
        });
      } else {
        showToast("На ноль делить нельзя. Даже в 1999 году.", "Калькулятор");
      }
    };
    const press = (k) => {
      if (k === "C") { cur = "0"; acc = null; op = null; fresh = false; return show(cur); }
      if (k === "BS") {
        if (fresh || cur === "Ошибка" || cur.includes("e")) { cur = "0"; fresh = false; }
        else {
          cur = cur.length > 1 ? cur.slice(0, -1) : "0";
          if (cur === "-" || cur === "-0") cur = "0";
        }
        return show(cur);
      }
      if (/^[0-9]$/.test(k)) {
        if (fresh || cur === "0" || cur === "Ошибка") { cur = k; fresh = false; }
        else if (cur.length < 12) cur += k;
        return show(cur);
      }
      if (k === ".") {
        if (fresh || cur === "Ошибка") { cur = "0."; fresh = false; }
        else if (!cur.includes(".") && !cur.includes("e")) cur += ".";
        return show(cur);
      }
      if ("+-*/".includes(k)) {
        const num = parseFloat(cur);
        if (isNaN(num)) return;
        if (acc != null && op && !fresh) {
          const res = compute(acc, num, op);
          const fmt = res === "Ошибка" ? "Ошибка" : formatNum(res);
          if (fmt === "Ошибка") { cur = "Ошибка"; acc = null; op = null; fresh = true; show(cur); onDiv0(); return; }
          acc = parseFloat(fmt);
          cur = fmt;
          show(cur);
        } else {
          acc = num;
        }
        op = k;
        fresh = true;
        return;
      }
      if (k === "=") {
        const num = parseFloat(cur);
        if (acc == null || !op) {
          if (cur === "1999") showToast("1999 — год расцвета классических систем Platinum.", "Калькулятор");
          else if (cur === "102") showToast("1.0.2 — текущая версия игры Casualties: Unknown.", "Калькулятор");
          else if (cur === "144") showToast("1,44 МБ — объём одной честной дискеты CU.ARC.", "Калькулятор");
          else if (cur === "440") showToast("440 мл в бутылке на 400 мл — знаменитая арифметика алкоголя из Casualties: Unknown.", "Калькулятор");
          return;
        }
        if (isNaN(num)) return;
        const res = compute(acc, num, op);
        cur = res === "Ошибка" ? "Ошибка" : formatNum(res);
        acc = null;
        op = null;
        fresh = true;
        show(cur);
        if (cur === "Ошибка") onDiv0();
        else if (cur === "440") showToast("440 мл в бутылке на 400 мл — знаменитая арифметика алкоголя из Casualties: Unknown.", "Калькулятор");
      }
    };
    keys.querySelectorAll("[data-ck]").forEach((b) => { b.onclick = () => press(b.dataset.ck); });
    win.addEventListener("keydown", (e) => {
      if (/^[0-9.]$/.test(e.key) || "+-*/".includes(e.key)) { e.preventDefault(); press(e.key); }
      else if (e.key === "Enter" || e.key === "=") { e.preventDefault(); press("="); }
      else if (e.key === "Backspace") { e.preventDefault(); press("BS"); }
      else if (e.key === "c" || e.key === "C") { e.preventDefault(); press("C"); }
    });
  })();

  // Блокнот (3 сохраняемые страницы)
  (function () {
    const area = $("padArea"), turn = $("padTurn"), lbl = $("padPageLbl");
    if (!area || !turn) return;
    if (!Array.isArray(state.os9Pad) || state.os9Pad.length < 3) state.os9Pad = ["", "", ""];
    const oldMemo = typeof state.os9Pad[2] === "string" && state.os9Pad[2].startsWith("ПАМЯТКА НА СПУСК (черновик)");
    if ((!state.os9PadSeeded && !state.os9Pad[2]) || oldMemo) {
      state.os9Pad[2] =
        "ЗАМЕТКИ ПОСЛЕ СПУСКА\n\n" +
        "1. Лампочку в рот не совать.\n" +
        "2. Шину на здоровую конечность не накладывать — всё равно обездвижит.\n" +
        "3. Грави-сумка: следить за зарядом батареи, при разряде растёт риск взрыва.\n" +
        "4. Фригиантовый фрукт вкусный, но на морозе лучше не есть.\n" +
        "5. Розосвет показывает скрытые инфекции, если посветить на конечность.\n" +
        "6. Рулон марли на здоровье мышц не влияет.";
      state.os9PadSeeded = true;
      CU.save();
    }
    let page = 0;
    const renderPad = () => {
      area.value = state.os9Pad[page] || "";
      lbl.textContent = "Страница " + (page + 1) + " из " + state.os9Pad.length;
    };
    area.addEventListener("input", () => {
      state.os9Pad[page] = area.value;
      state.os9PadSeeded = true;
      CU.save();
    });
    // Esc при вводе текста только снимает фокус, не закрывая окно Блокнота
    area.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        e.preventDefault();
        e.stopPropagation();
        area.blur();
      }
    });
    turn.onclick = () => {
      page = (page + 1) % state.os9Pad.length;
      renderPad();
      area.focus({ preventScroll: true });
    };
    renderPad();
  })();

  // Нижняя полоска управления (Control Strip)
  const strip = $("os9Strip"), stripTab = $("os9StripTab");
  function syncStrip() {
    if (!strip || !stripTab) return;
    const f = !!state.os9StripFolded;
    strip.classList.toggle("folded", f);
    stripTab.setAttribute("aria-expanded", f ? "false" : "true");
    stripTab.title = f ? "Развернуть панель" : "Свернуть панель";
  }
  if (stripTab) {
    stripTab.onclick = () => setState({ os9StripFolded: !state.os9StripFolded }, { skipTheme: true });
  }

  // Верхнее меню
  let openM = null;
  const closeMenus = () => {
    if (!openM) return;
    openM.btn.setAttribute("aria-expanded", "false");
    openM.drop.hidden = true;
    openM = null;
  };
  const openMenu = (btn) => {
    closeMenus();
    const ctrlId = btn.getAttribute("aria-controls");
    if (ctrlId === "omd-2") CU.ensureOs9Fonts();
    const drop = $(ctrlId);
    if (!drop) return;
    drop.hidden = false;
    btn.setAttribute("aria-expanded", "true");
    openM = { btn, drop };
  };
  const topBtns = Array.from(menuBar.querySelectorAll(".om-item"));
  topBtns.forEach((btn) => {
    btn.addEventListener("click", () => { if (openM && openM.btn === btn) closeMenus(); else openMenu(btn); });
    btn.addEventListener("pointerenter", () => { if (openM && openM.btn !== btn) openMenu(btn); });
    btn.addEventListener("keydown", (e) => {
      if (e.key === "ArrowDown") {
        e.preventDefault();
        openMenu(btn);
        const f = openM && openM.drop.querySelector(".om-cmd:not(:disabled)");
        if (f) f.focus();
      }
    });
  });
  menuBar.addEventListener("keydown", (e) => {
    if (!openM || !openM.drop.contains(e.target)) return;
    const its = Array.from(openM.drop.querySelectorAll(".om-cmd:not(:disabled)"));
    const k = its.indexOf(document.activeElement);
    if (e.key === "ArrowDown" && its.length) { e.preventDefault(); its[(k + 1) % its.length].focus(); }
    if (e.key === "ArrowUp" && its.length) { e.preventDefault(); its[(k - 1 + its.length) % its.length].focus(); }
    if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
      e.preventDefault();
      const t = topBtns[(topBtns.indexOf(openM.btn) + (e.key === "ArrowRight" ? 1 : -1) + topBtns.length) % topBtns.length];
      openMenu(t);
      const f = openM && openM.drop.querySelector(".om-cmd:not(:disabled)");
      (f || t).focus();
    }
  });
  document.addEventListener("pointerdown", (e) => { if (openM && !menuBar.contains(e.target)) closeMenus(); });
  // capture: true — Esc сначала закрывает открытое меню, не трогая плавающее окно под ним
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && openM) {
      e.preventDefault();
      e.stopPropagation();
      const b = openM.btn;
      closeMenus();
      b.focus();
    }
  }, true);

  const CMD = {
    about: () => winShow("about"),
    disk: () => winShow("disk"),
    calc: () => winShow("calc"),
    pad: () => winShow("pad"),
    trash: () => winShow("trash"),
    browser: () => winShow("browser"),
    prefs: () => winShow("prefs"),
    "open-main": () => winShow("main"),
    "tab-ideas": () => { winShow("main"); CU.showTab(0); },
    "tab-polls": () => { winShow("main"); CU.showTab(1); },
    "tab-faq": () => { winShow("main"); CU.showTab(2); },
    settings: () => winShow("prefs"),
    arrange: () => winArrange(),
    "toggle-strip": () => setState({ os9StripFolded: !state.os9StripFolded }, { skipTheme: true }),
    log: () => {
      winShow("main");
      const l = $("log");
      if (l && !l.open) $("ver").click();
      if (l) l.scrollIntoView({ behavior: calm() ? "auto" : "smooth", block: "start" });
    },
    reinstall: () => { if (CU.os9.openCdBoot) CU.os9.openCdBoot(); },
    normal: () => {
      winResetAll();
      setState({ os9: false });
    }
  };
  document.querySelectorAll("[data-os9-cmd]").forEach((b) => {
    b.addEventListener("click", () => {
      closeMenus();
      const fn = CMD[b.dataset.os9Cmd];
      if (fn) fn();
    });
  });

  function syncSoundIcon() {
    const ico = $("csSoundIco");
    if (ico) ico.innerHTML = pxSvg(state.os9Mute ? "soundOff" : "soundOn");
  }

  if (strip) {
    const csTip = $("os9CsTip");
    const csTipText = (el) => {
      if (el === stripTab) return state.os9StripFolded ? "Развернуть полоску" : "Свернуть полоску";
      const k = el.dataset.cs;
      if (k === "wall") return "Обои: " + (WALL_NAMES[state.os9Wall] || "Плитка CU");
      if (k === "font") return "Шрифт: " + (FONT_NAMES[state.rfont] || "PT Sans");
      if (k === "sound") return state.os9Mute ? "Звук: выключен (нажмите, чтобы включить)" : "Звук: включён (нажмите, чтобы выключить)";
      if (k === "cd") return "Установочный CD CU.ARC OS 9";
      if (k === "browser") return "Браузер (Вопросы и ответы)";
      if (k === "prefs") return "Панель управления";
      if (k === "calc") return "Калькулятор";
      if (k === "pad") return "Блокнот";
      if (k === "about") return "Об этом CU.ARC";
      if (k === "normal") return "Вернуться в обычный вид";
      return "";
    };
    const showCsTip = (el) => {
      if (!csTip) return;
      const txt = csTipText(el);
      if (!txt) return;
      csTip.textContent = txt;
      csTip.hidden = false;
      const r = el.getBoundingClientRect();
      const tw = csTip.offsetWidth || 120;
      const x = Math.round(Math.min(Math.max(r.left + r.width / 2 - tw / 2, 6), innerWidth - tw - 6));
      const y = Math.round(Math.max(6, r.top - csTip.offsetHeight - 6));
      csTip.style.left = x + "px";
      csTip.style.top = y + "px";
    };
    const hideCsTip = () => { if (csTip) csTip.hidden = true; };

    const CS = {
      wall: () => {
        const i = (WALL_ORDER.indexOf(state.os9Wall || "tile") + 1) % WALL_ORDER.length;
        setState({ os9Wall: WALL_ORDER[i] }, { skipTheme: true });
      },
      font: () => {
        if (state.os9Comps && state.os9Comps.fonts === false) {
          showToast("Пакет шрифтов Platinum не выбран при установке (можно доустановить с CD).", "CU.ARC OS 9");
          return;
        }
        const i = (FONT_ORDER.indexOf(state.rfont || "ptsans") + 1) % FONT_ORDER.length;
        setState({ rfont: FONT_ORDER[i] }, { skipTheme: true });
      },
      sound: () => {
        const muted = !state.os9Mute;
        setState({ os9Mute: muted }, { skipTheme: true });
        if (!muted) CU.chime();
      },
      cd: () => CMD.reinstall(),
      browser: () => winToggle("browser"),
      prefs: () => winToggle("prefs"),
      calc: () => winToggle("calc"),
      pad: () => winToggle("pad"),
      about: () => winToggle("about"),
      normal: () => CMD.normal()
    };
    strip.querySelectorAll("[data-cs], #os9StripTab").forEach((b) => {
      b.addEventListener("pointerenter", () => showCsTip(b));
      b.addEventListener("focus", () => showCsTip(b));
      b.addEventListener("pointerleave", hideCsTip);
      b.addEventListener("blur", hideCsTip);
    });
    strip.querySelectorAll("[data-cs]").forEach((b) => {
      b.onclick = () => {
        const fn = CS[b.dataset.cs];
        if (fn) fn();
        if (b.dataset.cs === "wall" || b.dataset.cs === "font" || b.dataset.cs === "sound") showCsTip(b);
        else hideCsTip();
      };
    });
  }

  // Панель управления (#winPrefs)
  (function () {
    const win = $("winPrefs");
    if (!win) return;
    const tabs = Array.from(win.querySelectorAll("[data-cp-tab]"));
    const panes = { look: $("cpPaneLook"), sys: $("cpPaneSys"), faq: $("cpPaneFaq") };
    tabs.forEach((t) => {
      t.onclick = () => {
        const id = t.dataset.cpTab;
        tabs.forEach((x) => x.setAttribute("aria-selected", x === t ? "true" : "false"));
        Object.keys(panes).forEach((k) => { if (panes[k]) panes[k].hidden = k !== id; });
      };
    });
    syncCp = () => {
      win.querySelectorAll("[data-cp-wall]").forEach((b) => {
        b.setAttribute("aria-pressed", b.dataset.cpWall === (state.os9Wall || "tile") ? "true" : "false");
      });
      win.querySelectorAll("[data-cp-font]").forEach((b) => {
        b.setAttribute("aria-pressed", b.dataset.cpFont === (state.rfont || "ptsans") ? "true" : "false");
      });
      win.querySelectorAll("[data-cp-tone]").forEach((b) => {
        b.setAttribute("aria-pressed", b.dataset.cpTone === state.tone ? "true" : "false");
      });
      if ($("cpSoundOn")) $("cpSoundOn").checked = !state.os9Mute;
      if ($("cpSkipBoot")) $("cpSkipBoot").checked = !!state.skipBoot;
      if ($("cpCalm")) $("cpCalm").checked = !!state.calm;
      if ($("cpToneLbl")) {
        $("cpToneLbl").textContent = state.tone === "tsundere"
          ? "Характер Страницы (в ответах FAQ)"
          : "Характер Сайта (в ответах FAQ)";
      }
    };
    win.querySelectorAll("[data-cp-wall]").forEach((b) => {
      b.onclick = () => setState({ os9Wall: b.dataset.cpWall }, { skipTheme: true });
    });
    win.querySelectorAll("[data-cp-font]").forEach((b) => {
      b.onclick = () => setState({ rfont: b.dataset.cpFont }, { skipTheme: true });
    });
    win.querySelectorAll("[data-cp-tone]").forEach((b) => {
      b.onclick = () => setState({ tone: b.dataset.cpTone }, { skipTheme: true });
    });
    if ($("cpSoundOn")) $("cpSoundOn").onchange = () => setState({ os9Mute: !$("cpSoundOn").checked }, { skipTheme: true });
    if ($("cpTestSound")) $("cpTestSound").onclick = () => CU.chime(null, { force: true });
    if ($("cpSkipBoot")) $("cpSkipBoot").onchange = () => setState({ skipBoot: $("cpSkipBoot").checked }, { skipTheme: true });
    if ($("cpCalm")) $("cpCalm").onchange = () => setState({ calm: $("cpCalm").checked }, { skipTheme: true });
    if ($("cpToggleStrip")) $("cpToggleStrip").onclick = () => setState({ os9StripFolded: !state.os9StripFolded }, { skipTheme: true });
  })();

  function applyComps() {
    const c = Object.assign({ browser: true, fonts: true, apps: true }, state.os9Comps || {});
    document.querySelectorAll('#os9Desk [data-win="browser"], #winDisk [data-os9-cmd="browser"], #os9Strip [data-cs="browser"], #os9Menu [data-os9-cmd="browser"]').forEach((el) => {
      el.hidden = !c.browser;
    });
    document.querySelectorAll('#os9Desk [data-win="calc"], #os9Desk [data-win="pad"], #winDisk [data-os9-cmd="calc"], #winDisk [data-os9-cmd="pad"], #os9Strip [data-cs="calc"], #os9Strip [data-cs="pad"], #os9Menu [data-os9-cmd="calc"], #os9Menu [data-os9-cmd="pad"]').forEach((el) => {
      el.hidden = !c.apps;
    });
    if (!c.browser && winIsOpen("browser")) winClose("browser");
    if (!c.apps) {
      if (winIsOpen("calc")) winClose("calc");
      if (winIsOpen("pad")) winClose("pad");
    }
    document.querySelectorAll("[data-os9-font], [data-cp-font]").forEach((b) => {
      const f = b.dataset.os9Font || b.dataset.cpFont;
      if (f && f !== "ptsans") b.disabled = !c.fonts;
    });
    if (!c.fonts && state.rfont !== "ptsans") {
      setState({ rfont: "ptsans" }, { skipTheme: true });
    }
    const faqBan = document.querySelector("#panelFaq .os9-faq-banner");
    if (faqBan) {
      const btn = faqBan.querySelector("button");
      const p = faqBan.querySelector("p");
      if (btn && p) {
        if (c.browser) {
          p.innerHTML = "В теме <b>CU.ARC OS 9</b> вместо современного чата работает отдельный <b>Браузер</b> с поисковой строкой и выпадающими подсказками по всем вопросам архива.";
          btn.textContent = "Открыть Браузер";
          btn.dataset.os9Cmd = "browser";
        } else {
          p.innerHTML = "Компонент <b>Браузер</b> был отключён при установке CU.ARC OS 9. Вы можете доустановить его с установочного диска.";
          btn.textContent = "Открыть установочный CD…";
          btn.dataset.os9Cmd = "reinstall";
        }
      }
    }
    updateDiskInfo();
  }

  let trashTries = 0;
  if ($("trashEmptyBtn")) {
    $("trashEmptyBtn").onclick = () => {
      trashTries++;
      const lines = [
        "Нельзя очистить Корзину: похороненные идеи всё равно вернутся в комментариях.",
        "Правда нельзя. Они лежат здесь ради истории архива.",
        "Ладно, пусто… шучу, все идеи на месте."
      ];
      showToast(lines[Math.min(trashTries - 1, lines.length - 1)], "Корзина");
    };
  }

  let clkClicks = 0, clkBackT = 0;
  const os9ClkEl = $("os9Clock");
  if (os9ClkEl) {
    os9ClkEl.style.cursor = "pointer";
    os9ClkEl.onclick = () => {
      clkClicks++;
      if (clkClicks >= 5) {
        clkClicks = 0;
        clearTimeout(clkBackT);
        os9ClkEl.textContent = "23.10.99";
        showToast("Системная дата переведена на 23 октября 1999 года.", "CU.ARC OS 9");
        clkBackT = setTimeout(() => { if (CU.os9.tickClocks) CU.os9.tickClocks(); }, 8000);
      }
    };
  }

  // Единая синхронизация всех элементов OS 9 при любом изменении state
  function syncAllOs9() {
    syncMenuChecks();
    syncStrip();
    syncSoundIcon();
    syncCp();
    if (winIsOpen("about")) refreshAbout();
    if (winIsOpen("disk")) updateDiskInfo();
  }
  subscribe(syncAllOs9);
  syncAllOs9();
  applyComps();
  winLayers();

  CU.os9.winShow = winShow;
  CU.os9.winClose = winClose;
  CU.os9.winToggle = winToggle;
  CU.os9.winIsOpen = winIsOpen;
  CU.os9.refreshAbout = refreshAbout;
  CU.os9.applyComps = applyComps;
  CU.os9.cmd = CMD;

})(window.CU);
