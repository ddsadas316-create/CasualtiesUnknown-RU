(function (CU) {
  "use strict";

  const { $, state, calm, esc, stripHtml, setState, subscribe, showToast, FAQ, FAQ_CATS } = CU;
  const win = $("winBrowser"), view = $("brView"), urlIn = $("brUrl"), throb = $("brThrob"), stat = $("brStatTxt");
  const btnBack = $("brBack"), btnFwd = $("brFwd"), btnStop = $("brStop");
  if (!win || !view || !urlIn || !FAQ) return;

  const pxSvg = (name) => (CU.os9.pxSvg ? CU.os9.pxSvg(name) : "");
  const catIds = (catKey) => FAQ.map((it, i) => (it.cat === catKey ? i : -1)).filter((i) => i >= 0);

  // Поиск по чистому тексту без HTML-тегов и с учётом текущего характера
  const searchFaqIds = (query) => {
    const low = String(query || "").trim().toLowerCase();
    return FAQ.map((it, i) => ({ it, i })).filter(({ it }) => {
      if (!low) return true;
      const pack = it[state.tone] || it.neutral;
      const hay = (it.q + " " + stripHtml(pack.a)).toLowerCase();
      return hay.includes(low);
    }).map((x) => x.i);
  };

  const hist = ["home"];
  let hIdx = 0, loadT = 0;

  const routeToUrl = (r) => {
    if (r === "home") return "cu.arc://faq/";
    if (r === "all") return "cu.arc://faq/all";
    if (r === "about") return "about:browser";
    if (r === "blank") return "about:blank";
    if (r === "cuc") return "about:ogurets";
    if (r === "y2k") return "about:1999";
    if (r === "unihealth") return "about:uni-health";
    if (r.startsWith("q:")) return "cu.arc://faq/q/" + (Number(r.slice(2)) + 1);
    if (r.startsWith("cat:")) return "cu.arc://faq/cat/" + r.slice(4);
    if (r.startsWith("search:")) return "cu.arc://faq/search?q=" + encodeURIComponent(r.slice(7));
    return "cu.arc://faq/";
  };
  const syncNav = () => {
    btnBack.disabled = hIdx <= 0;
    btnFwd.disabled = hIdx >= hist.length - 1;
  };
  const toneBarHtml = () => {
    const label = state.tone === "tsundere" ? "Характер Страницы:" : "Характер Сайта:";
    const btn = (id, txt) => '<button class="cp-opt" type="button" data-br-tone="' + id + '" aria-pressed="' + (state.tone === id ? "true" : "false") + '">' + txt + "</button>";
    return '<div class="br-tone-bar"><b>' + label + "</b>" + btn("neutral", "Нейтральный") + btn("friendly", "Дружелюбный") + btn("tsundere", "Цундере") + "</div>";
  };
  const qListHtml = (ids) => '<ol class="br-qlist">' + ids.map((i) =>
    '<li><button class="br-a" type="button" data-br-go="q:' + i + '">' + esc(FAQ[i].q) + "</button></li>"
  ).join("") + "</ol>";

  function renderRoute(r) {
    urlIn.value = routeToUrl(r);
    if (r === "home") {
      view.innerHTML =
        '<div class="br-banner"><div class="br-banner-ico">' + pxSvg("browser") + '</div><div><h2>Поиск по CU.ARC</h2><p>Ответы на потенциальные вопросы о переводе Casualties: Unknown</p></div></div>' +
        '<p class="p-note-gap" style="margin:0 0 6px">Введите слово из вопроса или выберите подсказку из списка:</p>' +
        '<div class="br-search-wrap">' +
          '<form class="br-search-row" id="brSearchForm">' +
            '<input class="br-search-in" id="brSearchIn" type="text" placeholder="Например: дискета, ФлексиГласс, алкоголь…" autocomplete="off" spellcheck="false">' +
            '<button class="pbtn sm def" type="submit">Найти</button>' +
          "</form>" +
          '<div class="br-ac" id="brAc" hidden></div>' +
        "</div>" +
        toneBarHtml() +
        "<hr><h3>Быстрые разделы</h3>" +
        '<p style="margin:4px 0 8px">' +
          '<button class="br-a" type="button" data-br-go="all">Все вопросы (' + FAQ.length + ")</button> · " +
          '<button class="br-a" type="button" data-br-go="cat:tr">О переводе</button> · ' +
          '<button class="br-a" type="button" data-br-go="cat:terms">Термины</button> · ' +
          '<button class="br-a" type="button" data-br-go="cat:ui">Интерфейс и дискета</button>' +
        "</p>";
      bindSearch();
    } else if (r === "all") {
      view.innerHTML =
        "<h2>Все потенциальные вопросы (" + FAQ.length + ")</h2>" +
        toneBarHtml() + "<hr>" +
        qListHtml(FAQ.map((_, i) => i)) +
        '<hr><p><button class="br-a" type="button" data-br-go="home">← Вернуться к поиску</button></p>';
    } else if (r.startsWith("cat:")) {
      const key = r.slice(4);
      const title = (FAQ_CATS && FAQ_CATS[key]) || FAQ_CATS.tr;
      const ids = catIds(FAQ_CATS && FAQ_CATS[key] ? key : "tr");
      view.innerHTML =
        "<h2>Раздел: " + esc(title) + "</h2>" +
        toneBarHtml() + "<hr>" +
        qListHtml(ids) +
        '<hr><p><button class="br-a" type="button" data-br-go="home">← Вернуться к поиску</button> · <button class="br-a" type="button" data-br-go="all">Показать все вопросы</button></p>';
    } else if (r.startsWith("q:")) {
      const idx = Number(r.slice(2));
      const item = FAQ[idx];
      if (!item) return renderRoute("home");
      const pack = item[state.tone] || item.neutral;
      const others = FAQ.map((_, i) => i).filter((i) => i !== idx);
      view.innerHTML =
        '<p class="br-crumb"><button class="br-a" type="button" data-br-go="home">Поиск</button> / <button class="br-a" type="button" data-br-go="all">Все вопросы</button> / Вопрос №' + (idx + 1) + "</p>" +
        "<h2>" + esc(item.q) + "</h2>" +
        toneBarHtml() +
        '<div class="br-ans-box">' + pack.a + "</div>" +
        "<hr><h3>Другие вопросы</h3>" + qListHtml(others);
    } else if (r.startsWith("search:")) {
      const q = r.slice(7).trim();
      const ids = searchFaqIds(q);
      if (ids.length) {
        view.innerHTML =
          "<h2>Результаты поиска: «" + esc(q) + "»</h2><hr>" +
          "<p>Найдено: <b>" + ids.length + "</b></p>" +
          qListHtml(ids) +
          '<hr><p><button class="br-a" type="button" data-br-go="home">← Новый поиск</button></p>';
      } else {
        view.innerHTML =
          "<h2>404 — Ничего не найдено</h2><hr>" +
          "<p>По запросу <b>«" + esc(q) + "»</b> в базе CU.ARC ничего не нашлось. Попробуйте выбрать один из готовых вопросов:</p>" +
          qListHtml(FAQ.map((_, i) => i)) +
          '<hr><p><button class="br-a" type="button" data-br-go="home">← Вернуться к поиску</button></p>';
      }
    } else if (r === "about") {
      view.innerHTML =
        '<div class="br-about-row">' +
          '<div class="br-throb br-about-ico">C</div>' +
          '<div><h2 style="margin:0">Браузер CU.ARC</h2><p style="margin:2px 0"><b>Версия 2.1</b> · Для CU.ARC OS 9</p><p style="margin:2px 0; font-size:13px">© Огурец, 2026. Все права защищены.</p></div>' +
        "</div><hr>" +
        "<p>Встроенный ретро-браузер для чтения ответов на потенциальные вопросы о русском переводе <b>Casualties: Unknown</b> в классической оболочке Platinum.</p>" +
        '<p>Работает полностью локально без внешних запросов. <button class="br-a" type="button" data-br-go="home">Открыть поиск FAQ</button>.</p>';
    } else if (r === "blank") {
      view.innerHTML =
        '<div class="br-blank-box">' +
          '<p style="margin:0; font-style:italic; color:#555">Эта страница намеренно оставлена пустой.<br>Вы сами ввели <code>about:blank</code> — чего ещё вы ожидали?</p>' +
          '<p style="margin-top:16px"><button class="br-a" type="button" data-br-go="home">Вернуться к поиску</button></p>' +
        "</div>";
    } else if (r === "cuc") {
      view.innerHTML =
        '<div style="background:#f6fff4; border:2px ridge #3b823e; padding:14px 16px; text-align:center">' +
          '<svg width="48" height="48" viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true"><rect x="6" y="2" width="4" height="12" fill="#2f7d32"/><rect x="5" y="4" width="6" height="8" fill="#43a047"/><rect x="6" y="5" width="1" height="1" fill="#81c784"/><rect x="9" y="8" width="1" height="1" fill="#81c784"/><rect x="7" y="11" width="1" height="1" fill="#81c784"/><rect x="7" y="1" width="2" height="1" fill="#1b5e20"/></svg>' +
          '<h2 style="margin:6px 0 4px; color:#1f5e24">Домашняя страница Огурца (1999)</h2>' +
          '<p style="margin:0 0 10px">Добро пожаловать в личный уголок автора перевода <b>Casualties: Unknown</b>! Сайт оптимизирован под 800×600 и 256 цветов.</p>' +
          '<p style="font-family:var(--mono); display:inline-block; background:#111; color:#36c94d; padding:3px 10px; border:2px inset #666">Вы посетитель № 000001</p>' +
          '<p style="margin:12px 0 0"><button class="br-a" type="button" data-br-go="home">← Назад в CU.ARC</button></p>' +
        "</div>";
    } else if (r === "y2k") {
      view.innerHTML =
        "<h2>Отчёт готовности к 2000 году (Y2K)</h2><hr>" +
        "<p><b>Статус CU.ARC OS 9:</b> полностью готова к переходу с 1999 на 2000 год.</p>" +
        "<p>Системные часы не обнулятся, виртуальный том <code>CU.ARC HD</code> не сгорит, а ответы в архиве не исчезнут в полночь.</p>" +
        '<hr><p><button class="br-a" type="button" data-br-go="home">← Вернуться к поиску</button></p>';
    } else if (r === "unihealth") {
      view.innerHTML =
        '<div style="background:#0c1712; color:#a9e6be; border:2px inset #4a6b58; padding:12px 14px; font-family:var(--mono); font-size:13px">' +
          '<h2 style="margin:0 0 6px; color:#d6ffe4">UNI-HEALTH v2.02 — корпоративная памятка</h2>' +
          '<p style="margin:0 0 8px">Краткая памятка по снаряжению и первой помощи:</p>' +
          '<ul style="margin:0 0 10px; padding-left:18px">' +
            "<li><b>Рулон марли</b> — замедляет кровотечение, фиксирует переломы и ускоряет заживление кожи. На здоровье мышц не влияет.</li>" +
            "<li><b>Флакон с антисептиком</b> — подавляет инфекции. Не путайте с бутылкой алкоголя (160 + 280 = 440 мл в таре на 400 мл).</li>" +
            "<li><b>Грави-сумка</b> — снижает вес содержимого отрицательной гравитацией, но при разряде батареи растёт риск взрыва.</li>" +
            "<li><b>Фригиантовый фрукт</b> — вкусный, но сильно охлаждает тело; лучше не есть его на морозе.</li>" +
          "</ul>" +
          '<p style="margin:0"><button class="pbtn sm" type="button" id="brLaunchUh">Запустить монитор UNI-HEALTH</button></p>' +
        "</div>" +
        '<p style="margin-top:10px"><button class="br-a" type="button" data-br-go="home">← Вернуться к поиску</button></p>';
    }
    view.scrollTop = 0;
    bindViewActions();
  }

  function bindViewActions() {
    const uhBtn = $("brLaunchUh");
    if (uhBtn) uhBtn.onclick = () => { if (CU.hooks.openUniHealth) CU.hooks.openUniHealth("browser"); };
    view.querySelectorAll("[data-br-go]").forEach((b) => {
      b.onclick = () => brGo(b.dataset.brGo, "push");
    });
    view.querySelectorAll("[data-br-tone]").forEach((b) => {
      b.onclick = () => setState({ tone: b.dataset.brTone }, { skipTheme: true });
    });
  }

  function bindSearch() {
    const form = $("brSearchForm"), inp = $("brSearchIn"), ac = $("brAc");
    if (!form || !inp || !ac) return;
    let actIdx = -1, matches = [];
    const renderAc = () => {
      matches = searchFaqIds(inp.value);
      ac.textContent = "";
      actIdx = -1;
      if (!matches.length) { ac.hidden = true; return; }
      matches.forEach((i, k) => {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "br-ac-item";
        b.textContent = FAQ[i].q;
        b.onmousedown = (e) => { e.preventDefault(); };
        b.onclick = () => brGo("q:" + i, "push");
        b.onpointerenter = () => {
          actIdx = k;
          ac.querySelectorAll(".br-ac-item").forEach((x, j) => x.classList.toggle("act", j === k));
        };
        ac.appendChild(b);
      });
      ac.hidden = false;
    };
    inp.addEventListener("focus", renderAc);
    inp.addEventListener("input", renderAc);
    inp.addEventListener("blur", () => { setTimeout(() => { ac.hidden = true; }, 120); });
    inp.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        // Не даём Esc всплыть до #winBrowser и закрыть всё окно
        e.preventDefault();
        e.stopPropagation();
        if (!ac.hidden) ac.hidden = true;
        else inp.blur();
        return;
      }
      if (ac.hidden || !matches.length) return;
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        actIdx = (actIdx + (e.key === "ArrowDown" ? 1 : -1) + matches.length) % matches.length;
        ac.querySelectorAll(".br-ac-item").forEach((x, j) => x.classList.toggle("act", j === actIdx));
      } else if (e.key === "Enter" && actIdx >= 0) {
        e.preventDefault();
        brGo("q:" + matches[actIdx], "push");
      }
    });
    form.onsubmit = (e) => {
      e.preventDefault();
      ac.hidden = true;
      const q = inp.value.trim();
      if (!q) { brGo("all", "push"); return; }
      if (matches.length === 1) brGo("q:" + matches[0], "push");
      else brGo("search:" + q, "push");
    };
  }

  // История фиксируется только после завершения загрузки, чтобы «Стоп» не ломал Назад/Вперёд
  function brGo(route, mode, targetIdx) {
    clearTimeout(loadT);
    const finish = () => {
      if (mode === "push" && hist[hIdx] !== route) {
        hist.splice(hIdx + 1);
        hist.push(route);
        hIdx = hist.length - 1;
      } else if (mode === "jump" && typeof targetIdx === "number") {
        hIdx = targetIdx;
      }
      syncNav();
      throb.classList.remove("busy");
      btnStop.disabled = true;
      stat.textContent = "Документ: Готово";
      renderRoute(hist[hIdx]);
    };
    if (calm()) return finish();
    throb.classList.add("busy");
    btnStop.disabled = false;
    stat.textContent = "Загрузка " + routeToUrl(route) + "…";
    loadT = setTimeout(finish, 240);
  }

  btnBack.onclick = () => { if (hIdx > 0) brGo(hist[hIdx - 1], "jump", hIdx - 1); };
  btnFwd.onclick = () => { if (hIdx < hist.length - 1) brGo(hist[hIdx + 1], "jump", hIdx + 1); };
  $("brHome").onclick = () => brGo("home", "push");
  $("brReload").onclick = () => brGo(hist[hIdx], "reload");
  $("brAll").onclick = () => brGo("all", "push");
  $("brAboutBtn").onclick = () => brGo("about", "push");
  btnStop.onclick = () => {
    clearTimeout(loadT);
    throb.classList.remove("busy");
    btnStop.disabled = true;
    stat.textContent = "Загрузка остановлена";
  };
  win.querySelectorAll(".br-links [data-br-go]").forEach((b) => {
    b.onclick = () => brGo(b.dataset.brGo, "push");
  });
  $("brLocForm").onsubmit = (e) => {
    e.preventDefault();
    const v = urlIn.value.trim(), low = v.toLowerCase();
    if (!v || low === "cu.arc://faq/" || low === "cu.arc://faq") return brGo("home", "push");
    if (low === "about:blank") return brGo("blank", "push");
    if (low === "about:огурец" || low === "about:ogurets" || low === "about:cucumber") return brGo("cuc", "push");
    if (low === "about:99" || low === "about:1999" || low === "about:y2k" || low === "cu.arc://1999") return brGo("y2k", "push");
    if (low === "about:uni-health" || low === "about:unihealth" || low === "about:health" || low === "cu.arc://uni-health") return brGo("unihealth", "push");
    if (low.startsWith("about:")) return brGo("about", "push");
    if (low.endsWith("/all") || low === "all") return brGo("all", "push");
    const mq = low.match(/q\/(\d+)/);
    if (mq) {
      const n = Number(mq[1]) - 1;
      if (n >= 0 && n < FAQ.length) return brGo("q:" + n, "push");
    }
    brGo("search:" + v.replace(/^cu\.arc:\/\/faq\/?/i, ""), "push");
  };

  // Escape в адресной строке только снимает фокус, не закрывая окно Браузера
  urlIn.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      e.preventDefault();
      e.stopPropagation();
      urlIn.value = routeToUrl(hist[hIdx]);
      urlIn.blur();
    }
  });

  let throbClicks = 0, throbT = 0;
  throb.style.cursor = "pointer";
  throb.onclick = () => {
    throbClicks++;
    clearTimeout(throbT);
    throbT = setTimeout(() => { throbClicks = 0; }, 2600);
    if (throbClicks >= 7) {
      throbClicks = 0;
      throb.classList.add("busy");
      stat.textContent = "Подключение по модему 56 кбит/с… пи-и-и-кррр…";
      CU.beep([[1400, 0, .14], [2100, .15, .14], [980, .3, .16], [1850, .48, .22]], "square", 0.05);
      setTimeout(() => {
        throb.classList.remove("busy");
        stat.textContent = "Документ: Готово (56 кбит/с)";
        showToast("Модем на 56 кбит/с подключён. Впрочем, интернет этому архиву не нужен.", "Браузер");
      }, calm() ? 40 : 900);
    }
  };

  CU.os9.onShowBrowser = (silent) => {
    if (silent) renderRoute(hist[hIdx]);
    else brGo(hist[hIdx], "reload");
  };
  subscribe((_, keys) => {
    if (keys.includes("tone") && CU.os9.winIsOpen && CU.os9.winIsOpen("browser")) {
      renderRoute(hist[hIdx]);
    }
  });
  syncNav();
  renderRoute("home");
})(window.CU);
