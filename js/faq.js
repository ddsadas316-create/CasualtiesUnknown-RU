(function (CU) {
  "use strict";

  const { $, state, calm, tok, mascotName, plural, pageMascotSVG } = CU;

  const TONES = {
    neutral: {
      online: "в сети",
      thinking: "думает…",
      typing: "печатает…",
      offline: "не отвечает",
      empty: "Выбери вопрос внизу",
      ph: "Выбери вопрос выше",
      donePh: "Вопросы кончились",
      fold: (n) => "Подумал: " + n + " " + plural(n, "шаг", "шага", "шагов"),
      ended: {
        s: ["Ищу ещё вопросы", "Вопросов не осталось"],
        a: "Всё, заготовленные вопросы кончились. Хочешь спросить ещё раз — перезагрузи страницу, я сделаю вид, что мы не знакомы."
      },
      free: {
        s: ["Читаю вопрос", "Ищу его в списке", "Не нахожу"],
        a: "ЧТ...?",
        note: "неожиданный вопрос. сайт завис.",
        toast: "Написано же: выбирай вопрос выше."
      }
    },
    friendly: {
      online: "рад помочь",
      thinking: "обдумывает…",
      typing: "пишет ответ…",
      offline: "растерялся…",
      empty: "Привет! Выбирай любой вопрос внизу — с радостью расскажу.",
      ph: "Нажми на любой вопрос выше :)",
      donePh: "На сегодня вопросы кончились!",
      fold: (n) => "Поразмышлял: " + n + " " + plural(n, "шаг", "шага", "шагов"),
      ended: {
        s: ["Проверяю, не пропустил ли чего", "На всё ответил!"],
        a: "Кажется, мы разобрали все вопросы! Если захочется перечитать заново — просто обнови страницу, с удовольствием повторю."
      },
      free: {
        s: ["Читаю твой вопрос", "Ищу его в шпаргалке", "Ой, такого там нет…"],
        a: "Ой, я растерялся…",
        note: "сайт слишком старался ответить на свой вопрос и завис.",
        toast: "Прости! Я пока умею отвечать только на вопросы из списка выше."
      }
    },
    tsundere: {
      online: "занята (ну ладно)",
      thinking: "ворчит…",
      typing: "ладно, печатает…",
      offline: "СЛОМАЛАСЬ",
      empty: "Выбирай уже вопрос внизу, я не весь день свободна! (￣ヘ￣)",
      ph: "Жми на кнопки выше, не выдумывай",
      donePh: "Всё, вопросы кончились!",
      fold: (n) => "Неохотно подумала: " + n + " " + plural(n, "шаг", "шага", "шагов"),
      ended: {
        s: ["Проверяю список", "Пусто", "Наконец-то"],
        a: "Всё, вопросы кончились! Можешь закрывать вкладку. …Ну или перезагрузи страницу, если вдруг захотелось ещё раз поболтать. <span class=\"kao\">(・ε・)</span>"
      },
      free: {
        s: ["Смотрю на поле ввода", "Ты серьёзно вписал это руками?!", "Перегрев"],
        a: "ТЫ ЧЕГО ТУДА ПИШЕШЬ?! <span class=\"kao\">(╯°□°)╯</span>",
        note: "страница не выдержала самодеятельности и упала.",
        toast: "Я ЖЕ СКАЗАЛА: ВЫБИРАЙ ИЗ СПИСКА! Понажимают тут… (｀へ´)"
      }
    }
  };
  const curTone = () => TONES[state.tone] || TONES.neutral;

  const FAQ = [
    {
      cat: "tr",
      q: "Почему перевод не на 100% ручной (63% вручную / 37% ИИ)?",
      neutral: {
        s: ["Считаю объём строк в RU.json", "Оцениваю время ручного перевода с нуля", "Собираю ответ"],
        a: "Переводить каждую строку с нуля вручную — огромная потеря времени. Нейросеть даёт черновик, пусть и кривой, а дальше идёт ручная правка сломанного русского — это сильно упрощает работу."
      },
      friendly: {
        s: ["Заглядываю в процесс работы", "Вспоминаю, сколько там строк"],
        a: "Переводить каждую строчку целиком с нуля отняло бы кучу времени! Нейросеть помогает сделать черновой прогон, а потом всё вручную вычитывается и приводится в нормальный русский — так работа идёт намного живее."
      },
      tsundere: {
        s: ["Считаю тысячи строк в файле", "Вздыхаю", "Объясняю на пальцах"],
        a: "Потому что переводить каждую строчку вручную с нуля — огромная трата времени, очевидно же! Нейросеть скидывает кривой черновик, а потом автор сидит и руками чинит сломанный русский. Сам попробуй две с лишним тысячи строк с нуля забить! <span class=\"kao\">(ノಠ益ಠ)ノ</span>"
      }
    },
    {
      cat: "tr",
      q: "Значит, перевод — обычный нейрослоп?",
      neutral: {
        s: ["Сверяю с прошлым вопросом", "Сравниваю сырой прогон и ручную редактуру"],
        a: "Нет. Одно дело — скормить файл нейросети и выложить как есть, и совсем другое — потом вручную поправить все недочёты, опираясь на контекст игры и её механики."
      },
      friendly: {
        s: ["Проверяю, что на самом деле делалось с текстом", "Спешу успокоить!"],
        a: "Вовсе нет! Одно дело — прогнать текст через нейросеть и выложить не глядя, и совсем другое — потом вручную поправить все ошибки и формулировки с опорой на контекст игры и её механики."
      },
      tsundere: {
        s: ["Читаю вопрос ещё раз", "Хмурюсь", "Считаю до трёх"],
        a: "Чего?! Не путай сырой прогон, который выложили не читая, с нормальной ручной правкой! Тут все недочёты вычищались вручную под контекст игры и её механики — так что ярлыки свои оставь при себе. <span class=\"kao\">(ಠ_ಠ)</span>"
      }
    },
    {
      cat: "tr",
      q: "Почему перевод делался с нуля, а не поверх полуофициального?",
      neutral: {
        s: ["Проверяю происхождение строк", "Совпадений по базе нет"],
        a: "Потому что это независимый перевод, который не опирается на другие локализации. Все похожие строки — случайность."
      },
      friendly: {
        s: ["Заглядываю в заметки автора", "Вот как всё было!"],
        a: "Потому что этот перевод изначально делался полностью независимо и не опирается на чужие локализации. Если где-то и попадаются похожие формулировки — это просто совпадение!"
      },
      tsundere: {
        s: ["Проверяю архив", "Никаких чужих исходников"],
        a: "Потому что перевод независимый и ни у кого ничего не списывал, понятно?! Любые похожие строки — чистое совпадение, и нечего тут подозревать. <span class=\"kao\">(눈_눈)</span>"
      }
    },
    {
      cat: "tr",
      q: "Как делались фразы персонажей?",
      neutral: {
        s: ["Открываю блок реплик персонажей", "Смотрю на отличия от оригинала"],
        a: "В основном вручную — местами вообще без дословного перевода английских реплик. Часть фраз придумывалась заново, главное — чтобы они подходили по тону к оригиналу и не выбивались."
      },
      friendly: {
        s: ["Листаю реплики Экспи, Милки и Дюна", "О, там много ручной работы!"],
        a: "Почти всё написано вручную, а местами даже без дословного перевода английского! Некоторые реплики придумывались заново с нуля — главное, чтобы они идеально попадали в характер и тон оригинала."
      },
      tsundere: {
        s: ["Листаю реплики персонажей", "Ладно, тут правда постарались"],
        a: "В основном вручную, причём местами без дословного перевода с английского! Часть фраз вообще придумывалась заново, чтобы звучало живо и попадало в тон оригинала — а не как деревянный учебник. <span class=\"kao\">(*￣з￣)</span>"
      }
    },
    {
      cat: "tr",
      q: "Почему в игре перемешаны «вы» и «ты»?",
      neutral: {
        s: ["Смотрю правила стиля", "Разделяю интерфейс и описания"],
        a: "Это разделение было с самого начала: описания и реплики идут на «ты», чтобы скрестить игрока с персонажем и дать ощущение ответственности (поэтому Экспи единственный обращается к игроку напрямую). А интерфейс — чип здоровья, подсказки мини-игр и прочее — видит сам персонаж, поэтому там сухой корпоративный тон на «вы»."
      },
      friendly: {
        s: ["Открываю заметку про «вы» и «ты»", "Классная задумка!"],
        a: "Так задумано с самого начала! Описания и реплики обращаются на «ты», чтобы игрок чувствовал единение с персонажем и брал ответственность на себя — поэтому Экспи единственный говорит с игроком напрямую. А интерфейс (чип здоровья, подсказки в мини-играх) — это то, что видит сам персонаж, поэтому он сухой корпоративный и на «вы»."
      },
      tsundere: {
        s: ["Вздыхаю", "Открываю памятку по стилю", "Разжёвываю"],
        a: "Не перемешаны, а разделены с умом! Описания и реплики на «ты», чтобы скрестить игрока с персонажем — поэтому Экспи единственный обращается к игроку напрямую. А меню чипа здоровья и подсказки мини-игр видит сам персонаж, там сухой корпоративный тон на «вы». Теперь понятно? <span class=\"kao\">(｀・ω・´)</span>"
      }
    },
    {
      cat: "terms",
      q: "Почему «ФлексиГласс», а не «Оргстекло» или «Гибкое стекло»?",
      neutral: {
        s: ["Открываю описание flexiglass", "Читаю: «из химически обработанного пластика»", "Стекло отпадает"],
        a: "Само описание предмета отсекает и «Гибкое стекло», и «Оргстекло»: <i>«Тонкий лист гибкого прозрачного материала из химически обработанного пластика. Идёт в крафт.»</i> А «Плексиглас» просто звучит так себе — поэтому остался <b>ФлексиГласс</b>."
      },
      friendly: {
        s: ["Ищу описание предмета в игре", "Ага, там пластик!"],
        a: "Всё просто: само описание в игре говорит <i>«Тонкий лист гибкого прозрачного материала из химически обработанного пластика»</i> — это сразу отсекает и оргстекло, и гибкое стекло! А «Плексиглас» показался не очень удачным на слух, так что вышел <b>ФлексиГласс</b>."
      },
      tsundere: {
        s: ["Тычу в описание предмета", "Читаю вслух слово «пластик»", "Вопросы ещё есть?"],
        a: "Потому что описание читать надо! Там чёрным по белому: <i>«из химически обработанного пластика»</i> — какие тебе «Гибкое стекло» и «Оргстекло»?! А «Плексиглас» вообще звучит так себе. Вот и стал <b>ФлексиГласс</b>. <span class=\"kao\">(￣ー￣;)</span>"
      }
    },
    {
      cat: "terms",
      q: "Почему «Алкоголь», а не «Спирт»?",
      neutral: {
        s: [
          "Беру полную бутылку алкоголя из игры",
          "Смотрю состав: 160 антисептика и 280 воды",
          "Перевожу антисептик в спирт и считаю крепость: выходит около 36–40 градусов",
          "Замечаю, что 160 + 280 = 440 при бутылке на 400 мл (единиц измерения нет)"
        ],
        a: "Потому что так надо. Если условно пересчитать состав полной бутылки из игры (160 антисептика и 280 воды), получается напиток крепостью около 36–40 градусов — до этилового или медицинского спирта не дотягивает. Правда, единиц измерения в составе нет, а 160 + 280 = 440 в бутылку на 400 мл вообще не влезает, так что факт про градус почти ничем не подкреплён."
      },
      friendly: {
        s: [
          "Достаю из игры полную бутылку алкоголя",
          "Считаю состав: 160 антисептика и 280 воды",
          "Перевожу антисептик в спирт — выходит примерно 36–40 градусов!",
          "Ой, 160 + 280 = 440, а сама бутылка всего 400 мл…"
        ],
        a: "Потому что так надо! Ну и если условно посчитать состав бутылки в игре (160 антисептика и 280 воды), выходит что-то около 36–40 градусов — на медицинский спирт это явно не тянет. Хотя единиц измерения там нет, да и 440 в бутылку на 400 мл никак не помещается, так что это почти ничем не подкреплённый забавный расчёт!"
      },
      tsundere: {
        s: [
          "Хватаю полную бутылку алкоголя из игры",
          "Считаю состав: 160 антисептика и 280 воды",
          "Перевожу в крепость: ~36–40 градусов, какой ещё медицинский спирт?!",
          "Погоди… 160 + 280 = 440 при бутылке на 400 мл?! Ладно, проехали"
        ],
        a: "Потому что так надо, ясно?! Возьми состав полной бутылки: 160 антисептика и 280 воды — в пересчёте выходит около 36–40 градусов, до медицинского спирта там далеко. …Правда, единицы измерения не указаны, а 440 в бутылку на 400 мл вообще никак не сходится, так что факт почти ничем не подкреплён, но всё равно не «Спирт»! <span class=\"kao\">(；´Д｀)</span>"
      }
    },
    {
      cat: "ui",
      q: "Почему не переведены заголовки UNI-HEALTH и часть интерфейса?",
      neutral: {
        s: ["Проверяю ключи в RU.json", "Заголовков там нет"],
        a: "Эти надписи и шрифты не входят в файл локализации <code>RU.json</code>. Возможно, в будущем интерфейс будет переведён отдельно через мод."
      },
      friendly: {
        s: ["Заглядываю внутрь RU.json", "Ой, игра держит это отдельно"],
        a: "Эти строки и шрифты просто не лежат в файле локализации <code>RU.json</code>, поэтому одним файлом их не достать. Возможно, в будущем интерфейс удастся перевести отдельно через мод!"
      },
      tsundere: {
        s: ["Перерываю весь RU.json", "Нет их там, хоть об стенку бейся"],
        a: "Потому что их просто нет в файле локализации <code>RU.json</code> — они зашиты внутри самой игры! Возможно, когда-нибудь интерфейс переведут отдельно модом, а пока терпи. <span class=\"kao\">( ˘︹˘ )</span>"
      }
    },
    {
      cat: "ui",
      q: "Почему на входе дискета?",
      neutral: {
        s: ["Проверяю вес архива CU.ARC", "Сверяю с объёмом дискеты 1,44 МБ — влезает с запасом", "Собираю ответ"],
        a: "Во-первых, это отсылка к старым компьютерам 90-х и формату архива — вставить дискету интереснее, чем смотреть на пустую загрузку. Во-вторых, весь этот сайт реально весит немного и с запасом помещается на одну дискету 1,44 МБ, так что носитель честный. Если надоест — экран загрузки можно отключить в настройках."
      },
      friendly: {
        s: ["Взвешиваю весь сайт в килобайтах", "Ого, на 1,44 МБ ещё и куча места остаётся!"],
        a: "Тут сразу две причины! Первая — отсылка к старым компьютерам 90-х и атмосфере архива: перетащить дискету куда веселее, чем смотреть на пустую загрузку. Вторая — весь сайт настолько лёгкий, что без проблем поместится на одну настоящую дискету 1,44 МБ! А если однажды надоест — в настройках есть галочка, чтобы её пропускать."
      },
      tsundere: {
        s: ["Прикидываю вес самой себя", "Сверяю с 1,44 МБ", "Объясняю очевидное"],
        a: "А на чём ещё, по-твоему, хранить ретро-архив — на терабайтном диске?! Во-первых, это отсылка к старым компьютерам 90-х, и тащить дискету всё равно интереснее пустой загрузки. Во-вторых, я вешу всего ничего и с запасом влезаю на одну честную дискету 1,44 МБ! …Ну а если прямо совсем бесит, в настройках можно выключить этот экран, я не обижусь. <span class=\"kao\">(￣︿￣)</span>"
      }
    }
  ];

  const FAQ_CATS = {
    tr: "О переводе и стиле",
    terms: "Термины и названия",
    ui: "Интерфейс и дискета"
  };

  CU.TONES = TONES;
  CU.curTone = curTone;
  CU.FAQ = FAQ;
  CU.FAQ_CATS = FAQ_CATS;

  (function () {
    const root = $("chat"), log = $("chatLog"), ask = $("chatAsk"), body = $("chatBody"), empty = $("chatEmpty");
    const status = $("chatStatus"), field = $("chatField"), send = $("chatSend");
    if (!root || !log || !ask) return;

    let left = FAQ.slice(), busy = false, ended = false;
    const mk = (tag, cls) => { const el = document.createElement(tag); el.className = cls; return el; };
    const toEnd = (smooth) => body.scrollTo({ top: body.scrollHeight, behavior: smooth && !calm() ? "smooth" : "auto" });
    const setStatus = (t, on) => { status.textContent = t; status.classList.toggle("busy", !!on); };

    const fade = () => ask.classList.toggle("more", ask.scrollTop + ask.clientHeight < ask.scrollHeight - 2);
    ask.addEventListener("scroll", fade);
    window.addEventListener("resize", fade);
    try { new ResizeObserver(fade).observe(ask); } catch (e) {}

    function syncChatTone() {
      const tn = curTone();
      const cn = $("chatName");
      if (cn) cn.textContent = mascotName();
      const ep = empty.querySelector("p");
      if (ep) ep.textContent = tn.empty;
      if (!busy) setStatus(tn.online, false);
      field.placeholder = left.length ? tn.ph : tn.donePh;
    }

    function buttons() {
      const tn = curTone();
      ask.textContent = "";
      left.forEach((item) => {
        const b = mk("button", "ask-q");
        b.type = "button";
        b.textContent = item.q;
        b.disabled = busy;
        b.onclick = () => askQ(item);
        ask.appendChild(b);
      });
      field.placeholder = left.length ? tn.ph : tn.donePh;
      fade();
    }

    function typeInput(text, cb) {
      if (calm()) { field.value = text; send.classList.add("on"); return setTimeout(cb, 0); }
      let i = 0;
      const per = Math.max(8, Math.min(24, 650 / text.length));
      const step = () => {
        field.value = text.slice(0, ++i);
        if (i < text.length) return setTimeout(step, per);
        send.classList.add("on");
        setTimeout(() => {
          send.classList.add("go");
          setTimeout(() => { send.classList.remove("go"); cb(); }, 140);
        }, 220);
      };
      step();
    }

    function typeAnswer(p, htmlText, done) {
      p.innerHTML = htmlText;
      if (calm()) { toEnd(); return done(); }
      // На время посимвольного набора отключаем aria-live, чтобы скринридеры не получали сотни обрывочных обновлений
      log.setAttribute("aria-live", "off");
      log.setAttribute("aria-busy", "true");
      const nodes = [], tw = document.createTreeWalker(p, NodeFilter.SHOW_TEXT);
      while (tw.nextNode()) nodes.push(tw.currentNode);
      const full = nodes.map((n) => n.data);
      nodes.forEach((n) => { n.data = ""; });
      const caret = mk("span", "chat-caret");
      caret.setAttribute("aria-hidden", "true");
      p.appendChild(caret);
      let ni = 0, ci = 0, t = 0, over = false;
      const end = () => {
        if (over) return;
        over = true;
        clearTimeout(t);
        nodes.forEach((n, k) => { n.data = full[k]; });
        caret.remove();
        p.removeEventListener("click", end);
        log.removeAttribute("aria-busy");
        log.setAttribute("aria-live", "polite");
        toEnd();
        done();
      };
      p.addEventListener("click", end);
      const step = () => {
        while (ni < nodes.length && ci >= full[ni].length) { ni++; ci = 0; }
        if (ni >= nodes.length) return end();
        ci++;
        nodes[ni].data = full[ni].slice(0, ci);
        if (ci % 12 === 0) toEnd();
        t = setTimeout(step, ".,!?…:—".includes(full[ni][ci - 1]) ? 130 : 18);
      };
      t = setTimeout(step, 150);
    }

    function reply(entry, done) {
      const tn = curTone();
      const pack = entry[state.tone] || entry.neutral || entry;
      const steps = typeof pack.s === "function" ? pack.s() : pack.s;
      const bot = mk("div", "msg-bot"), ava = mk("span", "cw-ava sm"), col = mk("div", "msg-col"), name = mk("span", "msg-name");
      const think = mk("div", "msg-think live"), txt = mk("span", "txt");
      ava.setAttribute("aria-hidden", "true");
      ava.setAttribute("data-ava", "");
      ava.innerHTML = pageMascotSVG("happy", tok("--ink", "#3b2830"), tok("--surface", "#faeaee"), tok("--accent", "#b5436a"));
      name.textContent = mascotName();
      think.appendChild(txt);
      col.append(name, think);
      bot.append(ava, col);
      log.appendChild(bot);
      toEnd(true);
      setStatus(tn.thinking, true);
      const fold = () => {
        const btn = mk("button", "msg-think");
        btn.type = "button";
        btn.setAttribute("aria-expanded", "false");
        const bt = mk("span", "txt");
        bt.textContent = tn.fold(steps.length);
        const chev = mk("span", "chev");
        chev.textContent = "▸";
        chev.setAttribute("aria-hidden", "true");
        btn.append(bt, chev);
        const ol = mk("ol", "msg-steps");
        ol.hidden = true;
        steps.forEach((s) => { const li = document.createElement("li"); li.textContent = s; ol.appendChild(li); });
        btn.onclick = () => { ol.hidden = !ol.hidden; btn.setAttribute("aria-expanded", ol.hidden ? "false" : "true"); };
        const p = mk("p", "msg-text");
        think.replaceWith(btn);
        btn.after(ol);
        ol.after(p);
        setStatus(tn.typing, true);
        typeAnswer(p, pack.a, () => { setStatus(curTone().online); done(); });
      };
      if (calm()) return fold();
      let i = 0;
      const next = () => {
        if (i >= steps.length) return fold();
        txt.textContent = steps[i++];
        setTimeout(next, 820);
      };
      next();
    }

    function askQ(item) {
      if (busy) return;
      busy = true;
      field.readOnly = true;
      const kb = document.activeElement && document.activeElement.classList.contains("ask-q");
      left = left.filter((x) => x !== item);
      buttons();
      typeInput(item.q, () => {
        field.value = "";
        field.readOnly = false;
        send.classList.remove("on");
        empty.hidden = true;
        const me = mk("div", "msg-me");
        me.textContent = item.q;
        log.appendChild(me);
        toEnd(true);
        const after = () => {
          busy = false;
          buttons();
          if (kb && ask.firstChild) { try { ask.firstChild.focus({ preventScroll: true }); } catch (e) {} }
        };
        reply(item, () => {
          if (!left.length && !ended) { ended = true; return reply(curTone().ended, after); }
          after();
        });
      });
    }

    const syncSend = () => send.classList.toggle("on", !busy && field.value.trim() !== "");
    field.addEventListener("input", syncSend);
    field.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); sendFree(); } });
    send.addEventListener("click", () => sendFree());

    function sendFree() {
      const text = field.value.trim();
      if (busy || !text) return;
      const tn = curTone();
      busy = true;
      field.value = "";
      field.readOnly = true;
      syncSend();
      buttons();
      empty.hidden = true;
      const me = mk("div", "msg-me");
      me.textContent = text;
      log.appendChild(me);
      toEnd(true);
      reply({ s: tn.free.s, a: tn.free.a }, () => {
        setStatus(tn.offline, true);
        setTimeout(() => CU.sadCrash({
          codes: "0000003F\n0000ЧТО?",
          note: tn.free.note,
          toast: tn.free.toast,
          onRestart: resetChat
        }), calm() ? 300 : 700);
      });
    }

    function resetChat() {
      log.textContent = "";
      left = FAQ.slice();
      ended = false;
      busy = false;
      empty.hidden = false;
      field.readOnly = false;
      field.value = "";
      syncChatTone();
      buttons();
      syncSend();
    }

    CU.subscribe(syncChatTone);
    syncChatTone();
    buttons();
  })();

})(window.CU);
