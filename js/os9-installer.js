(function (CU) {
  "use strict";

  const { $, state, calm, mascotName, pageMascotSVG, setState, showToast, bindDialogKeys, attachSlotDrag } = CU;

  const os9Btn = $("os9Btn");
  const warnModal = $("os9WarnModal");
  const cdBoot = $("os9CdBoot");
  const inst = $("os9Inst");
  const subScrim = $("os9SubScrim");
  const splash = $("os9Splash");
  if (!os9Btn || !warnModal || !cdBoot || !inst) return;

  const mascotMini = () => pageMascotSVG("happy", "#111111", "#ffffff", "#27348b");
  if ($("os9WizIco")) $("os9WizIco").innerHTML = mascotMini();
  if ($("os9WizWm")) $("os9WizWm").innerHTML = pageMascotSVG("happy", "#27348b", "#d8def6", null);
  if ($("os9SplashIco")) $("os9SplashIco").innerHTML = mascotMini();
  if ($("abBannerIco")) $("abBannerIco").innerHTML = mascotMini();

  const tickClocks = () => {
    const d = new Date();
    const t = String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0");
    if ($("os9Clock")) $("os9Clock").textContent = t;
    if ($("os9InstClock")) $("os9InstClock").textContent = t;
  };
  tickClocks();
  setInterval(tickClocks, 15000);

  let hdCreated = false;
  let readmeSeen = false;
  let diskChecked = false;
  let wizStep = 0;
  let duTimer = 0, faTimer = 0, progTimer = 0, splashTimer = 0;
  let duReturnToWiz = false;
  let activeSub = null;
  let licNoCount = 0;
  let guideLogoClicks = 0, faCleanRuns = 0;

  const STEP_TITLES = [
    "Добро пожаловать",
    "Выбор целевого диска",
    "Важная информация",
    "Лицензионное соглашение",
    "Установка системы"
  ];
  const STEP_HELPS = [
    "На этом экране показан план установки. Нажмите «Продолжить», чтобы перейти к выбору целевого диска.",
    "Для установки нужен виртуальный том CU.ARC HD. Если его ещё нет, откройте Дисковую утилиту и нажмите «Инициализировать».",
    "Краткая сводка о том, как работает тема CU.ARC OS 9 и как вернуться в обычный вид.",
    "Чтобы перейти к выбору компонентов, нажмите «Продолжить» и подтвердите условия соглашения.",
    "Отметьте нужные пункты и нажмите «Начать» — поверх окна откроется полоса установки на CU.ARC HD."
  ];

  function syncLock() {
    const locked = !warnModal.hidden || !cdBoot.hidden || !inst.hidden || !splash.hidden;
    document.body.classList.toggle("os9-lock", locked);
  }
  function clearTimers() {
    clearTimeout(duTimer);
    clearTimeout(faTimer);
    clearTimeout(progTimer);
    clearTimeout(splashTimer);
  }

  // --- 1. Предупреждение перед установкой ---
  function openWarn() {
    $("os9WarnGo").textContent = state.os9Installed ? "Включить" : "Установить…";
    $("os9WarnReinst").hidden = !state.os9Installed;
    warnModal.hidden = false;
    syncLock();
    $("os9WarnGo").focus({ preventScroll: true });
  }
  function closeWarn() {
    warnModal.hidden = true;
    syncLock();
    if (!os9Btn.hidden && document.documentElement.dataset.skin !== "os9") {
      try { os9Btn.focus({ preventScroll: true }); } catch (e) {}
    }
  }
  os9Btn.onclick = openWarn;
  $("os9WarnCancel").onclick = closeWarn;
  $("os9WarnX").onclick = closeWarn;
  warnModal.addEventListener("click", (e) => { if (e.target === warnModal) closeWarn(); });
  bindDialogKeys(warnModal, { onEscape: closeWarn });

  $("os9WarnGo").onclick = () => {
    warnModal.hidden = true;
    if (state.os9Installed) runStartupSplash(true);
    else openCdBoot();
  };
  $("os9WarnReinst").onclick = () => {
    warnModal.hidden = true;
    openCdBoot();
  };

  // --- 2. Экран вставки установочного CD-диска (через общий CU.attachSlotDrag) ---
  const cdDisc = $("os9CdDisc"), cdDrive = $("os9CdDrive"), cdSlot = $("os9CdSlot");
  const cdTitle = $("os9CdTitle"), cdSub = $("os9CdSub");

  const cdDrag = attachSlotDrag({
    disc: cdDisc,
    drive: cdDrive,
    slot: cdSlot,
    nearPadX: 28,
    nearPadY: 36,
    moveBase: 140,
    moveCap: 400,
    sliceMs: 380,
    onStart: () => CU.getAudio(),
    onInsert: () => {
      cdDrive.classList.add("on");
      cdTitle.textContent = "Чтение диска CU.ARC OS 9…";
      cdSub.textContent = "Запуск программы подготовки";
      setTimeout(() => {
        openInstallerSpace();
        cdBoot.classList.add("out");
        setTimeout(() => {
          cdBoot.hidden = true;
          resetCd();
        }, calm() ? 0 : 380);
      }, calm() ? 60 : 720);
    }
  });

  function resetCd() {
    cdDrag.reset();
    cdTitle.textContent = "Вставьте установочный диск CU.ARC OS 9";
    cdSub.textContent = "Перетащите компакт-диск в привод CD-ROM";
    cdBoot.classList.remove("out");
  }
  function openCdBoot() {
    clearTimers();
    resetCd();
    cdBoot.hidden = false;
    syncLock();
    try { cdDisc.focus({ preventScroll: true }); } catch (e) {}
  }
  function closeCdBoot() {
    cdBoot.hidden = true;
    resetCd();
    syncLock();
  }
  $("os9CdCancel").onclick = closeCdBoot;
  bindDialogKeys(cdBoot, {
    canEscape: () => cdDrag.getPhase() === "idle",
    onEscape: closeCdBoot
  });

  // --- 3. Пространство установщика: 4-шаговый гайд + утилиты + мастер ---
  function syncGuide() {
    const s1 = $("pgStat1"), s2 = $("pgStat2"), s3 = $("pgStat3"), s4 = $("pgStat4");
    s1.textContent = readmeSeen ? "прочитано ✓" : "необязательно";
    s1.classList.toggle("ok", readmeSeen);
    s2.textContent = hdCreated ? "CU.ARC HD готов ✓" : "диск не создан";
    s2.classList.toggle("ok", hdCreated);
    s3.textContent = diskChecked ? "ошибок нет ✓" : "необязательно";
    s3.classList.toggle("ok", diskChecked);
    s4.textContent = hdCreated ? "можно запускать ✓" : "сначала шаг 2";
    s4.classList.toggle("ok", hdCreated);
    $("pgBtn4").classList.toggle("ready", hdCreated);
  }

  function syncCompCheckboxes() {
    const comps = state.os9Installed
      ? Object.assign({ browser: true, fonts: true, apps: true }, state.os9Comps || {})
      : { browser: true, fonts: true, apps: true };
    const setChk = (k, val) => {
      const el = $("os9CompList").querySelector('[data-comp="' + k + '"]');
      if (el) el.checked = !!val;
    };
    setChk("browser", comps.browser);
    setChk("fonts", comps.fonts);
    setChk("apps", comps.apps);
    setChk("sound", state.os9Installed ? !state.os9Mute : true);
  }

  function openInstallerSpace() {
    hdCreated = false;
    readmeSeen = false;
    diskChecked = false;
    wizStep = 0;
    duReturnToWiz = false;
    closeSub();
    syncCompCheckboxes();
    $("os9GuideWin").hidden = false;
    $("os9WizardWin").hidden = true;
    syncGuide();
    inst.hidden = false;
    syncLock();
    $("pgBtn2").focus({ preventScroll: true });
  }
  function closeInstallerSpace() {
    clearTimers();
    closeSub();
    inst.hidden = true;
    syncLock();
  }
  $("os9InstQuit").onclick = closeInstallerSpace;
  $("os9GuideClose").onclick = closeInstallerSpace;

  const SUBS = ["os9ReadmeWin", "os9DiskUtilWin", "os9FirstAidWin", "os9LicConfirm", "os9ProgBox"];
  function openSub(id) {
    SUBS.forEach((sid) => { $(sid).hidden = sid !== id; });
    activeSub = id;
    subScrim.hidden = false;
  }
  function closeSub() {
    clearTimeout(duTimer);
    clearTimeout(faTimer);
    clearTimeout(progTimer);
    SUBS.forEach((sid) => { $(sid).hidden = true; });
    activeSub = null;
    subScrim.hidden = true;
  }
  subScrim.querySelectorAll("[data-sub-close]").forEach((b) => {
    b.onclick = () => closeSub();
  });

  // Захват Tab и Esc на document для под-окон и основного окна установщика
  bindDialogKeys(subScrim, {
    canEscape: () => !!activeSub && activeSub !== "os9ProgBox",
    onEscape: closeSub,
    focusScope: () => (activeSub && $(activeSub)) || subScrim
  });
  bindDialogKeys(inst, {
    isActive: () => subScrim.hidden,
    onEscape: closeInstallerSpace
  });

  // Шаг 1 гайда: Прочти меня
  $("pgBtn1").onclick = () => {
    readmeSeen = true;
    syncGuide();
    openSub("os9ReadmeWin");
    $("os9ReadmeWin").querySelector("[data-sub-close]").focus({ preventScroll: true });
  };

  // Шаг 2 гайда: Дисковая утилита
  function renderDiskUtil() {
    $("os9DuProgWrap").hidden = true;
    $("os9DuFill").style.width = "0%";
    // Всегда сбрасываем блокировку «Готово» на случай прерывания предыдущей инициализации
    $("os9DuDone").disabled = false;
    if (hdCreated) {
      $("os9DuName").textContent = "CU.ARC HD";
      $("os9DuMeta").textContent = "CU.ARC FS · 40,0 МБ свободно · готов к установке";
      $("os9DuStatus").innerHTML = "Том <b>CU.ARC HD</b> создан и готов для установки CU.ARC OS 9.";
      $("os9DuInit").textContent = "Создано ✓";
      $("os9DuInit").disabled = true;
    } else {
      $("os9DuName").textContent = "Неинициализированный том (ID 0)";
      $("os9DuMeta").textContent = "40,0 МБ · требуется инициализация";
      $("os9DuStatus").innerHTML = "Нажмите «Инициализировать», чтобы создать том <b>CU.ARC HD</b> для установки системы.";
      $("os9DuInit").textContent = "Инициализировать";
      $("os9DuInit").disabled = false;
    }
  }
  function openDiskUtil(fromWiz) {
    duReturnToWiz = !!fromWiz;
    renderDiskUtil();
    openSub("os9DiskUtilWin");
    (hdCreated ? $("os9DuDone") : $("os9DuInit")).focus({ preventScroll: true });
  }
  $("pgBtn2").onclick = () => openDiskUtil(false);
  $("os9DuInit").onclick = () => {
    if (hdCreated) return;
    $("os9DuInit").disabled = true;
    $("os9DuDone").disabled = true;
    $("os9DuProgWrap").hidden = false;
    const fill = $("os9DuFill");
    fill.classList.remove("zero");
    fill.style.width = "18%";
    $("os9DuStatus").textContent = "Разметка раздела на накопителе…";
    duTimer = setTimeout(() => {
      fill.style.width = "64%";
      $("os9DuStatus").textContent = "Создание тома «CU.ARC HD»…";
      duTimer = setTimeout(() => {
        fill.style.width = "100%";
        hdCreated = true;
        syncGuide();
        renderDiskUtil();
        $("os9DuDone").focus({ preventScroll: true });
      }, calm() ? 20 : 620);
    }, calm() ? 20 : 560);
  };
  $("os9DuDone").onclick = () => {
    closeSub();
    if (duReturnToWiz) {
      duReturnToWiz = false;
      renderWiz();
    }
  };

  // Шаг 3 гайда: Проверка диска
  function openFirstAid() {
    $("os9FaProgWrap").hidden = true;
    $("os9FaFill").style.width = "0%";
    const log = $("os9FaLog");
    if (!hdCreated) {
      log.innerHTML = "<p><b>Том CU.ARC HD не найден.</b></p><p>Сначала создайте диск в Дисковой утилите (шаг 2).</p>";
      $("os9FaRun").disabled = true;
      $("os9FaOpenDu").hidden = false;
    } else {
      log.innerHTML = diskChecked
        ? "<p><b>Том «CU.ARC HD» уже проверен.</b></p><p>Ошибок структуры каталогов не обнаружено.</p>"
        : "<p>Выбран том: <b>CU.ARC HD</b> (40,0 МБ).</p><p>Нажмите «Проверить», чтобы запустить проверку диска.</p>";
      $("os9FaRun").disabled = false;
      $("os9FaOpenDu").hidden = true;
    }
    openSub("os9FirstAidWin");
    ($("os9FaRun").disabled ? $("os9FaOpenDu") : $("os9FaRun")).focus({ preventScroll: true });
  }
  $("pgBtn3").onclick = openFirstAid;
  $("os9FaOpenDu").onclick = () => { closeSub(); openDiskUtil(false); };
  $("os9FaRun").onclick = () => {
    if (!hdCreated) return;
    $("os9FaRun").disabled = true;
    $("os9FaProgWrap").hidden = false;
    const fill = $("os9FaFill"), log = $("os9FaLog");
    fill.classList.remove("zero");
    fill.style.width = "30%";
    log.innerHTML = "<p>Проверка тома <b>CU.ARC HD</b>…</p><p>Проверка каталога файлов…</p>";
    faTimer = setTimeout(() => {
      fill.style.width = "75%";
      log.innerHTML += "<p>Проверка карты свободных блоков…</p>";
      faTimer = setTimeout(() => {
        fill.style.width = "100%";
        diskChecked = true;
        faCleanRuns++;
        syncGuide();
        log.innerHTML += faCleanRuns >= 3
          ? "<p style='color:#1f5728'><b>Том «CU.ARC HD» проверен уже " + faCleanRuns + "-й раз. Ошибок всё ещё нет — зато диск блестит.</b></p>"
          : "<p style='color:#1f5728'><b>Проверка завершена: том «CU.ARC HD» в порядке, ошибок не найдено.</b></p>";
        $("os9FaRun").disabled = false;
      }, calm() ? 20 : 540);
    }, calm() ? 20 : 520);
  };

  // Шаг 4 гайда: Мастер установки
  function renderWiz() {
    $("os9WizTitle").textContent = STEP_TITLES[wizStep];
    $("os9WizHelpBox").hidden = true;
    $("os9WizHelpBtn").setAttribute("aria-expanded", "false");
    for (let i = 0; i <= 4; i++) $("os9Step" + i).hidden = i !== wizStep;
    $("os9WizBack").disabled = wizStep === 0;
    const next = $("os9WizNext");
    if (wizStep === 1) {
      $("os9DiskOk").hidden = !hdCreated;
      $("os9DiskMiss").hidden = hdCreated;
      next.textContent = "Продолжить";
      next.disabled = !hdCreated;
    } else if (wizStep === 4) {
      next.textContent = "Начать";
      next.disabled = false;
    } else {
      next.textContent = "Продолжить";
      next.disabled = false;
    }
    if (!next.disabled) next.focus({ preventScroll: true });
  }
  $("pgBtn4").onclick = () => {
    wizStep = 0;
    $("os9GuideWin").hidden = true;
    $("os9WizardWin").hidden = false;
    $("os9CompNote").textContent = "";
    renderWiz();
  };
  const backToGuide = () => {
    $("os9WizardWin").hidden = true;
    $("os9GuideWin").hidden = false;
    syncGuide();
    $("pgBtn4").focus({ preventScroll: true });
  };
  $("os9WizGuideBtn").onclick = backToGuide;
  $("os9WizClose").onclick = backToGuide;
  $("os9WizHelpBtn").onclick = () => {
    const box = $("os9WizHelpBox");
    const show = box.hidden;
    box.textContent = STEP_HELPS[wizStep];
    box.hidden = !show;
    $("os9WizHelpBtn").setAttribute("aria-expanded", show ? "true" : "false");
  };
  $("os9OpenDiskUtilFromWiz").onclick = () => openDiskUtil(true);
  $("os9CompList").querySelectorAll("[data-comp-info]").forEach((btn) => {
    btn.onclick = (e) => {
      e.preventDefault();
      e.stopPropagation();
      $("os9CompNote").textContent = btn.dataset.compInfo;
    };
  });
  $("os9WizBack").onclick = () => { if (wizStep > 0) { wizStep--; renderWiz(); } };
  $("os9WizNext").onclick = () => {
    if (wizStep === 1 && !hdCreated) return;
    if (wizStep === 3) {
      openSub("os9LicConfirm");
      $("os9LicYes").focus({ preventScroll: true });
      return;
    }
    if (wizStep === 4) {
      startInstallProgress();
      return;
    }
    wizStep++;
    renderWiz();
  };
  $("os9LicNo").onclick = () => {
    licNoCount++;
    closeSub();
    if (licNoCount === 3) showToast("Ну и не принимайте. Виртуальный том CU.ARC HD запомнил это.", "Установщик");
    else if (licNoCount === 5) {
      $("os9LicNo").textContent = "Всё равно не принимаю";
      showToast("Упорство засчитано, но без согласия установщик дальше не пойдёт.", "Установщик");
    }
  };
  $("os9LicYes").onclick = () => {
    licNoCount = 0;
    $("os9LicNo").textContent = "Не принимаю";
    closeSub();
    wizStep = 4;
    renderWiz();
  };

  const guideLogo = $("os9GuideWin") && $("os9GuideWin").querySelector(".pg-logo");
  if (guideLogo) {
    guideLogo.style.cursor = "pointer";
    guideLogo.onclick = () => {
      guideLogoClicks++;
      if (guideLogoClicks === 5) {
        guideLogo.innerHTML = 'CU.ARC <span style="color:#b38300">OS 9 ★</span>';
        showToast("Найдено Золотое издание CU.ARC OS 9 (отличается ровно цветом этой надписи).", "CU.ARC OS 9");
      }
    };
  }

  // --- 4. Всплывающий прогресс установки ---
  const INST_STEPS = [
    { msg: "Подготовка тома «CU.ARC HD»…", pct: 16, eta: "Осталось примерно: ~4 сек" },
    { msg: "Копирование полосатых заголовков и кнопок…", pct: 38, eta: "Осталось примерно: ~3 сек" },
    { msg: "Установка пакета шрифтов Platinum…", pct: 62, eta: "Осталось примерно: ~2 сек" },
    { msg: "Настройка строки меню и рабочего стола…", pct: 84, eta: "Осталось примерно: ~1 сек" },
    { msg: "Запись параметров запуска…", pct: 96, eta: "Завершение…" }
  ];
  function startInstallProgress() {
    const title = $("os9ProgTitle"), fill = $("os9ProgFill"), eta = $("os9ProgEta");
    const cancelBtn = $("os9ProgCancel"), doneRow = $("os9ProgDoneRow");
    title.textContent = "Установка CU.ARC OS 9 на «CU.ARC HD»";
    fill.style.width = "0%";
    fill.classList.add("moving", "zero");
    cancelBtn.hidden = false;
    cancelBtn.disabled = false;
    doneRow.hidden = true;
    eta.textContent = "Подготовка к установке…";
    openSub("os9ProgBox");

    let idx = 0;
    const tick = () => {
      if (idx < INST_STEPS.length) {
        const st = INST_STEPS[idx++];
        fill.classList.remove("zero");
        fill.style.width = st.pct + "%";
        eta.textContent = st.eta + " · " + st.msg;
        progTimer = setTimeout(tick, calm() ? 25 : 850);
        return;
      }
      const compChk = (k) => {
        const el = $("os9CompList").querySelector('[data-comp="' + k + '"]');
        return !el || el.checked;
      };
      const comps = {
        browser: compChk("browser"),
        fonts: compChk("fonts"),
        apps: compChk("apps")
      };
      const patch = {
        os9Comps: comps,
        os9Mute: !compChk("sound"),
        os9Installed: true
      };
      if (!comps.fonts) patch.rfont = "ptsans";
      setState(patch, { skipTheme: true });
      if (CU.os9.applyComps) CU.os9.applyComps();
      fill.style.width = "100%";
      fill.classList.remove("moving");
      title.textContent = "Установка CU.ARC OS 9 завершена";
      eta.textContent = "Система установлена на «CU.ARC HD». Для запуска нужна перезагрузка.";
      cancelBtn.hidden = true;
      doneRow.hidden = false;
      $("os9ProgReboot").focus({ preventScroll: true });
    };
    progTimer = setTimeout(tick, calm() ? 15 : 260);
  }
  $("os9ProgCancel").onclick = () => closeSub();
  $("os9ProgLater").onclick = () => {
    closeInstallerSpace();
    showToast("CU.ARC OS 9 установлена на CU.ARC HD. Включить её можно кнопкой «CU.ARC OS 9» сверху.", mascotName());
  };
  $("os9ProgReboot").onclick = () => {
    const soundBox = $("os9CompList").querySelector('[data-comp="sound"]');
    const withSound = !soundBox || soundBox.checked;
    clearTimeout(duTimer);
    clearTimeout(faTimer);
    clearTimeout(progTimer);
    runStartupSplash(withSound);
    closeSub();
    inst.hidden = true;
    syncLock();
  };

  // --- 5. Экран запуска после перезагрузки ---
  function runStartupSplash(withSound) {
    const fill = $("os9SplashFill"), sub = $("os9SplashSub");
    setState({ os9: true, os9Installed: true });
    fill.style.width = "0%";
    fill.classList.add("moving", "zero");
    sub.textContent = "Добро пожаловать в CU.ARC OS 9";
    splash.hidden = false;
    syncLock();
    if (withSound) CU.chime();
    splashTimer = setTimeout(() => {
      fill.classList.remove("zero");
      fill.style.width = "48%";
      sub.textContent = "Загрузка тома CU.ARC HD…";
      splashTimer = setTimeout(() => {
        fill.style.width = "100%";
        sub.textContent = "Запуск рабочего стола…";
        splashTimer = setTimeout(() => {
          splash.hidden = true;
          syncLock();
          if (CU.moveInk) CU.moveInk();
          showToast("CU.ARC OS 9 запущена. Вернуться в обычный вид можно в меню «Тема».", "CU.ARC OS 9");
        }, calm() ? 10 : 520);
      }, calm() ? 15 : 700);
    }, calm() ? 10 : 280);
  }

  CU.os9.openWarn = openWarn;
  CU.os9.openCdBoot = openCdBoot;
  CU.os9.runStartupSplash = runStartupSplash;
  CU.os9.tickClocks = tickClocks;
})(window.CU);
