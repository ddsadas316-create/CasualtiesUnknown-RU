(function (CU) {
  "use strict";

  const { $, state, calm, mascotName, showToast, sadCrash, ensureFont, measureSiteBytes } = CU;

  const themeT = [];
  let dizzyT = 0;
  CU.hooks.onThemeClick = () => {
    const now = Date.now();
    themeT.push(now);
    while (themeT.length && now - themeT[0] > 4200) themeT.shift();
    if (themeT.length === 8) {
      document.body.classList.add("dizzy");
      clearTimeout(dizzyT);
      dizzyT = setTimeout(() => document.body.classList.remove("dizzy"), 3600);
      showToast("Хватит крутить темы, у меня уже голова кружится.", mascotName());
    } else if (themeT.length >= 14) {
      themeT.length = 0;
      document.body.classList.remove("dizzy");
      sadCrash({
        codes: "000000EE\n0000ТЕМА",
        note: "переключатель тем перегрелся.",
        toast: "Темы не карусель. Выбери уже одну."
      });
      return false;
    }
    return true;
  };

  CU.hooks.onBootFinish = () => {
    if (new Date().getHours() >= 5) return;
    let seen = false;
    try {
      seen = !!sessionStorage.getItem("cu-ru-night");
      if (!seen) sessionStorage.setItem("cu-ru-night", "1");
    } catch (e) {}
    if (!seen) {
      setTimeout(() => showToast("Глубокая ночь, а ты листаешь архив перевода. Спи давай.", mascotName()), 900);
    }
  };

  let pokeCount = 0, pokeTimer = 0;
  const brandBtn = $("brandIcon");
  if (brandBtn) {
    brandBtn.onclick = () => {
      pokeCount++;
      clearTimeout(pokeTimer);
      pokeTimer = setTimeout(() => { pokeCount = 0; }, 2200);
      if (pokeCount === 5) {
        showToast(state.tone === "tsundere" ? "Хватит тыкать в страницу." : "Хватит тыкать в сайт.", mascotName());
      }
      if (pokeCount >= 10) {
        pokeCount = 0;
        sadCrash({
          codes: "0000000A\n0000ПОК!",
          note: "ты дотыкался до краша.",
          toast: state.tone === "tsundere" ? "Я же предупреждала: не тыкай в страницу." : "Я же предупреждал: не тыкай в сайт."
        });
      }
    };
  }

  let authorPokes = 0, authorT = 0;
  const authorEl = $("authorMark");
  if (authorEl) {
    authorEl.addEventListener("click", () => {
      authorPokes++;
      clearTimeout(authorT);
      authorT = setTimeout(() => { authorPokes = 0; }, 2500);
      if (authorPokes >= 5) {
        authorPokes = 0;
        showToast("Да, это я. Перевод сам себя не скачает.", "Огурец");
      }
    });
  }

  function cucumberRain() {
    showToast("Огуречный протокол активирован.", "CU RU");
    if (calm()) return;
    const svg = '<svg viewBox="0 0 16 16" shape-rendering="crispEdges"><rect x="6" y="2" width="4" height="12" fill="#2f7d32"/><rect x="5" y="4" width="6" height="8" fill="#43a047"/><rect x="6" y="5" width="1" height="1" fill="#81c784"/><rect x="9" y="8" width="1" height="1" fill="#81c784"/><rect x="7" y="11" width="1" height="1" fill="#81c784"/><rect x="7" y="1" width="2" height="1" fill="#1b5e20"/></svg>';
    for (let i = 0; i < 18; i++) {
      const el = document.createElement("div");
      el.className = "cuc-drop";
      el.innerHTML = svg;
      el.style.left = (Math.random() * 94 + 2).toFixed(1) + "vw";
      el.style.setProperty("--dur", (1.8 + Math.random() * 1.4).toFixed(2) + "s");
      el.style.setProperty("--rot", (Math.random() < .5 ? -1 : 1) * (160 + Math.floor(Math.random() * 240)) + "deg");
      el.style.animationDelay = (Math.random() * 0.65).toFixed(2) + "s";
      document.body.appendChild(el);
      setTimeout(() => el.remove(), 4000);
    }
  }

  const KONAMI = ["ArrowUp","ArrowUp","ArrowDown","ArrowDown","ArrowLeft","ArrowRight","ArrowLeft","ArrowRight","b","a"];
  let kIdx = 0, wordBuf = "", codeBuf = [], rTaps = 0, rTapT = 0;

  let frostUntil = 0, frostT = 0, scavT = 0, uhPulseT = 0, uhOpen = false;
  function uhBeep(f1, f2) {
    if (calm()) return;
    CU.beep([[f1, 0, .06], [f2, .08, .08]], "triangle", 0.045);
  }

  const uhModal = $("uniHealthModal");
  const uhBootAt = Date.now();
  const UH_PARTS = {
    head: { name: "ЗАГОЛОВОК", skin: 100, arm: 100, muscle: 96, info: "Шапка, маскот и версия журнала изменений." },
    archive: { name: "АРХИВ", skin: 100, arm: 100, muscle: 100, info: "Карточки похороненных и нереализованных идей перевода." },
    polls: { name: "ОПРОСНИК", skin: 100, arm: 95, muscle: 92, info: "Живые голосования по вырезанным и спорным идеям." },
    faq: { name: "ВОПРОСЫ И ОТВЕТЫ", skin: 100, arm: 100, muscle: 98, info: "9 потенциальных вопросов в трёх характерах." },
    disk: { name: "ДИСКЕТА / OS 9", skin: 100, arm: 100, muscle: 100, info: "Загрузка с 1,44 МБ и ретро-оболочка CU.ARC OS 9." }
  };
  let uhSelPart = "archive", uhAntiUsed = false;
  const uhBandagedParts = new Set();

  function selectUhPart(id, tell) {
    if (!UH_PARTS[id]) return;
    uhSelPart = id;
    const doll = $("uhDoll");
    if (doll) doll.querySelectorAll("[data-uh-part]").forEach((g) => g.classList.toggle("sel", g.dataset.uhPart === id));
    const p = UH_PARTS[id];
    $("uhZoneTitle").textContent = p.name;
    $("uhZoneSkin").textContent = p.skin + " +";
    $("uhZoneSkinBar").style.width = p.skin + "%";
    $("uhZoneArm").textContent = p.arm + " 🛡";
    $("uhZoneArmBar").style.width = p.arm + "%";
    $("uhZoneMuscle").textContent = String(p.muscle);
    $("uhZoneBleed").textContent = "0,00 l/m";
    if (tell) $("uhLog").textContent = p.name + ": " + p.info;
  }

  function refreshUniHealth() {
    if (!uhModal || !uhOpen) return;
    const bytes = measureSiteBytes();
    const kbNum = bytes / 1024;
    const kb = kbNum.toFixed(1).replace(".", ",");
    const kbInt = Math.round(kbNum);
    const cold = Date.now() < frostUntil;
    const night = new Date().getHours() < 5;
    const isScav = (document.querySelector("h1 .tag") || {}).textContent === ".SCAV";
    const basePulse = cold ? 92 : (state.tone === "tsundere" ? 84 : 72);
    const pulse = basePulse + Math.floor(Math.random() * 6);
    const sys = cold ? 108 : 120, dia = cold ? 72 : 80;
    const verTxt = ($("ver") && $("ver").textContent.trim()) || "v2.1";

    $("uhSubject").textContent = document.documentElement.dataset.skin === "os9"
      ? "CU.ARC OS 9"
      : (state.tone === "tsundere" ? "СТРАНИЦА" : "САЙТ CU.ARC");
    $("uhMeta").textContent = kbInt + "КБ | " + verTxt + " | #CU-RU";
    $("uhMind").textContent = night ? "86" : "100";
    $("uhMindBar").style.width = night ? "86%" : "100%";
    $("uhOverall").textContent = cold ? "92% +" : "100% +";
    $("uhBlood").textContent = kbInt + "КБ";
    $("uhWeight").textContent = kb + " КБ";
    $("uhSleep").textContent = night ? "32% Zz" : "100% Zz";
    $("uhSleepBar").style.width = night ? "32%" : "100%";
    $("uhMood").textContent = cold ? "-18 :(" : (state.tone === "tsundere" ? "-12 >:(" : "+42 :)");
    $("uhBreath").textContent = (cold ? 22 : 16) + "/m";
    $("uhPulse").textContent = "♥ " + pulse + " | " + sys + "/" + dia;
    $("uhSpo2").textContent = (cold ? 97 : 99) + "% O₂";
    $("uhTemp").textContent = cold ? "35,4°C" : "36,6°C";
    $("uhTempBox").classList.toggle("cold", cold);
    if ($("uhMerc")) {
      $("uhMerc").setAttribute("y", cold ? "15" : "10");
      $("uhMerc").setAttribute("height", cold ? "10" : "15");
    }
    if ($("uhDoll")) $("uhDoll").classList.toggle("cold", cold);
    $("uhWhisper").textContent = cold
      ? "Холодно… зачем было есть Фригиантовый фрукт?"
      : (night ? "Спать пора…" : (state.tone === "tsundere" ? "Хватит меня сканировать…" : "Всё в норме…"));

    const pct = Math.min(100, Math.round((kbNum / 1440) * 100));
    $("uhSkHtml").textContent = kbInt + " / 1440";
    $("uhSkHtmlBar").style.width = pct + "%";
    const sec = Math.floor((Date.now() - uhBootAt) / 1000);
    const pad2 = (n) => String(n).padStart(2, "0");
    $("uhTimer").textContent = pad2(Math.floor(sec / 3600)) + ":" + pad2(Math.floor((sec % 3600) / 60)) + ":" + pad2(sec % 60) + " | " + (isScav ? "CU.SCAV" : "CU.ARC");

    const moodles = [];
    if (cold) moodles.push({ cls: "cold", txt: "❄", tip: "Переохлаждение: Фригиантовый фрукт сильно охладил тело." });
    else moodles.push({ cls: "", txt: "♥", tip: "Стабильное состояние: жизненным показателям архива ничего не угрожает." });
    if (night) moodles.push({ cls: "info", txt: "Zz", tip: "Сонливость: глубокая ночь, пора бы уже спать." });
    if (uhBandagedParts.size) moodles.push({ cls: "", txt: "+", tip: "Бинт: наложен рулон марли. Замедляет кровотечение и фиксирует переломы. На здоровье мышц не влияет." });
    if (uhAntiUsed) moodles.push({ cls: "", txt: "💧", tip: "Антисептик: подавляет инфекции. Не путайте с бутылкой алкоголя на 400 мл." });
    if (isScav) moodles.push({ cls: "warn", txt: "SC", tip: "Scav Prototype: активен резервный ранний профиль." });

    const box = $("uhMoodles");
    box.textContent = "";
    moodles.forEach((m) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "uh-moodle" + (m.cls ? " " + m.cls : "");
      b.textContent = m.txt;
      b.title = m.tip;
      b.onclick = () => { $("uhLog").textContent = m.tip; };
      box.appendChild(b);
    });
  }

  function openUniHealth(src) {
    if (!uhModal || document.querySelector(".boot")) return;
    const inst = $("os9Inst"), cd = $("os9CdBoot");
    if ((inst && !inst.hidden) || (cd && !cd.hidden)) return;
    ensureFont("pixelify");
    ensureFont("tiny5");
    uhModal.hidden = false;
    uhOpen = true;
    selectUhPart(uhSelPart, false);
    $("uhLog").textContent = src === "browser"
      ? "Запуск из браузера CU.ARC OS 9. Выберите блок на схеме или «+» слева."
      : "Система UNI-HEALTH v2.02 активна. Нажмите на блок схемы или на «+» слева.";
    refreshUniHealth();
    clearInterval(uhPulseT);
    uhPulseT = setInterval(refreshUniHealth, 1000);
    uhBeep(660, 880);
    if ($("uhClose")) $("uhClose").focus({ preventScroll: true });
  }
  function closeUniHealth() {
    if (!uhModal || !uhOpen) return;
    uhModal.hidden = true;
    uhOpen = false;
    clearInterval(uhPulseT);
  }
  CU.hooks.openUniHealth = openUniHealth;

  if (uhModal) {
    uhModal.addEventListener("click", (e) => { if (e.target === uhModal) closeUniHealth(); });
    $("uhClose").onclick = closeUniHealth;
    $("uhDone").onclick = closeUniHealth;
    if ($("uhDoll")) {
      $("uhDoll").querySelectorAll("[data-uh-part]").forEach((g) => {
        const pick = () => { selectUhPart(g.dataset.uhPart, true); uhBeep(620, 740); };
        g.addEventListener("click", pick);
        g.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); pick(); } });
      });
    }
    $("uhBandage").onclick = () => {
      uhBandagedParts.add(uhSelPart);
      const g = $("uhDoll") && $("uhDoll").querySelector('[data-uh-part="' + uhSelPart + '"]');
      if (g) g.classList.add("bandaged");
      refreshUniHealth();
      $("uhLog").textContent = "Наложен рулон марли (" + UH_PARTS[uhSelPart].name + "). Замедляет кровотечение, фиксирует переломы и ускоряет заживление кожи. На здоровье мышц не влияет.";
      uhBeep(540, 720);
    };
    $("uhAnti").onclick = () => {
      uhAntiUsed = true;
      refreshUniHealth();
      $("uhLog").textContent = "Флакон с антисептиком: подавляет инфекции. Не путайте с бутылкой алкоголя на 400 мл.";
      uhBeep(580, 780);
    };
  }

  const cuFx = $("cuFx");
  function toggleScavProtocol() {
    const tagEl = document.querySelector("h1 .tag");
    const toScav = tagEl ? tagEl.textContent !== ".SCAV" : true;
    if (tagEl) tagEl.textContent = toScav ? ".SCAV" : ".ARC";
    const ptitle = document.querySelector("#mainBar .ptitle");
    if (ptitle) ptitle.textContent = toScav ? "CU.SCAV — архив перевода" : "CU.ARC — архив перевода";
    document.title = toScav ? "CU.SCAV — архив перевода Casualties: Unknown" : "CU.ARC — архив перевода Casualties: Unknown";
    if (cuFx) {
      cuFx.classList.remove("frost", "scav");
      void cuFx.offsetWidth;
      cuFx.classList.add("scav");
      clearTimeout(scavT);
      scavT = setTimeout(() => cuFx.classList.remove("scav"), 3300);
    }
    uhBeep(toScav ? 520 : 720, toScav ? 780 : 560);
    showToast(
      toScav
        ? "Обнаружен ранний билд: Scav Prototype. Загрузка резервного профиля…"
        : "Возврат к рабочему профилю CU.ARC.",
      "UNI-HEALTH"
    );
  }

  const frigiantCard = $("frigiantCard");
  if (frigiantCard) {
    let fClicks = 0, fTimer = 0;
    const onFrigiantClick = () => {
      fClicks++;
      clearTimeout(fTimer);
      fTimer = setTimeout(() => { fClicks = 0; }, 2400);
      if (fClicks >= 3) {
        fClicks = 0;
        frostUntil = Date.now() + 6000;
        if (cuFx) {
          cuFx.classList.remove("scav", "frost");
          void cuFx.offsetWidth;
          cuFx.classList.add("frost");
        }
        clearTimeout(frostT);
        frostT = setTimeout(() => {
          if (cuFx) cuFx.classList.remove("frost");
          refreshUniHealth();
        }, 6000);
        refreshUniHealth();
        uhBeep(920, 620);
        showToast("Фригиантовый фрукт: температура снижается. Остерегайтесь переохлаждения.", "UNI-HEALTH");
      }
    };
    frigiantCard.querySelectorAll("h3, b").forEach((el) => el.addEventListener("click", onFrigiantClick));
  }

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && uhOpen) { e.preventDefault(); closeUniHealth(); return; }
    const tag = (e.target && e.target.tagName) || "";
    if (tag === "INPUT" || tag === "TEXTAREA" || (e.target && e.target.isContentEditable)) return;
    if (!e.ctrlKey && !e.metaKey && !e.altKey && e.code === "KeyR") {
      if (uhOpen) { e.preventDefault(); closeUniHealth(); return; }
      if (e.shiftKey) { e.preventDefault(); openUniHealth("key"); return; }
      rTaps++;
      clearTimeout(rTapT);
      rTapT = setTimeout(() => { rTaps = 0; }, 1100);
      if (rTaps >= 3) { rTaps = 0; openUniHealth("key"); return; }
    }
    const key = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    kIdx = (key === KONAMI[kIdx]) ? kIdx + 1 : (key === KONAMI[0] ? 1 : 0);
    if (kIdx === KONAMI.length) { kIdx = 0; cucumberRain(); }
    if (!e.ctrlKey && !e.metaKey && !e.altKey) {
      if (e.code && e.code.startsWith("Key")) {
        codeBuf.push(e.code);
        if (codeBuf.length > 10) codeBuf.shift();
      }
      if (e.key.length === 1) wordBuf = (wordBuf + e.key.toLowerCase()).slice(-10);
      const isScavCode = codeBuf.slice(-4).join(",") === "KeyS,KeyC,KeyA,KeyV";
      if (wordBuf.endsWith("огурец") || wordBuf.endsWith("ogurets")) {
        wordBuf = "";
        codeBuf.length = 0;
        cucumberRain();
      } else if (isScavCode || wordBuf.endsWith("scav") || wordBuf.endsWith("скав") || wordBuf.endsWith("ысфм")) {
        wordBuf = "";
        codeBuf.length = 0;
        toggleScavProtocol();
      }
    }
  });

  let awaySince = document.hidden ? Date.now() : 0, lastAwayToast = 0;
  document.addEventListener("visibilitychange", () => {
    const now = Date.now();
    if (document.hidden) { awaySince = now; return; }
    if (awaySince && now - awaySince >= 8 * 60 * 1000 && now - lastAwayToast > 60000) {
      lastAwayToast = now;
      const hr = new Date().getHours();
      showToast(
        hr < 5 ? "Глубокая ночь, а ты всё ещё читаешь архив. Спи давай." : "Снова тут? Архив никуда не убегал.",
        mascotName()
      );
    }
    awaySince = 0;
  });
})(window.CU);
