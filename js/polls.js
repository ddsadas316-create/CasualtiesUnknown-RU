(function (CU) {
  "use strict";

  const { $, state, plural } = CU;
  const POLL_API = "https://functions.yandexcloud.net/d4ebr5qd9i169gbvof86";
  const VOTE_STORE = "cu-ru-votes-v1";
  const cards = Array.from(document.querySelectorAll("#panelPolls [data-poll-id]"));
  const statusPill = $("pollStatusPill");
  const refreshBtn = $("pollRefresh");
  if (!cards.length) return;

  let localVotes = {};
  try {
    const savedVotes = JSON.parse(localStorage.getItem(VOTE_STORE) || "null");
    if (savedVotes && typeof savedVotes === "object") localVotes = savedVotes;
  } catch (e) {}
  function saveVotes() {
    try { localStorage.setItem(VOTE_STORE, JSON.stringify(localVotes)); } catch (e) {}
  }

  const POLL_MSG = {
    neutral: {
      ok: "Голос учтён.",
      dup: "С этого IP в этом опросе уже голосовали.",
      err: "Не удалось отправить голос. Если включён VPN — отключи его (сервер в РФ) и попробуй ещё раз."
    },
    friendly: {
      ok: "Голос записан, спасибо за участие!",
      dup: "Похоже, с этого адреса здесь уже голосовали — обновил результаты!",
      err: "Ой, сервер не ответил — если включён VPN, попробуй на секунду выключить его и нажать ещё раз!"
    },
    tsundere: {
      ok: "Ладно, записала твой голос. Не благодари. (￣^￣)",
      dup: "Эй, с этого IP тут уже голосовали! Не жульничай! (｀へ´)",
      err: "Сервер не ответил! Если сидишь с VPN — выключи его на секунду и ткни ещё раз, ясно? (・_・;)"
    }
  };
  const pMsg = (k) => (POLL_MSG[state.tone] || POLL_MSG.neutral)[k];

  let loaded = false, loading = false, lastData = null;
  const busy = {};

  function fetchOnce(opts, timeoutMs) {
    const ctrl = typeof AbortController === "function" ? new AbortController() : null;
    const timer = ctrl ? setTimeout(() => ctrl.abort(), timeoutMs || 7000) : 0;
    const cfg = Object.assign({ cache: "no-store" }, opts || {});
    if (ctrl) cfg.signal = ctrl.signal;
    return fetch(POLL_API, cfg).then(async (res) => {
      clearTimeout(timer);
      let data = null;
      try { data = await res.json(); } catch (e) {}
      return { status: res.status, ok: res.ok, data };
    }).catch((err) => {
      clearTimeout(timer);
      throw err;
    });
  }

  // Повтор только для явного retries > 0 (для GET); для POST повторы отключены, чтобы не ловить ложный 409
  async function fetchJson(opts, retries) {
    const left = typeof retries === "number" ? retries : 0;
    try {
      return await fetchOnce(opts, 7000);
    } catch (err) {
      if (left > 0) {
        await new Promise((r) => setTimeout(r, 350));
        return fetchJson(opts, left - 1);
      }
      throw err;
    }
  }

  function render(data) {
    lastData = data;
    const polls = (data && data.polls) || {};
    const mine = (data && data.my_votes) || {};
    let dirty = false;
    Object.keys(mine).forEach((k) => {
      if ((mine[k] === "yes" || mine[k] === "no") && localVotes[k] !== mine[k]) {
        localVotes[k] = mine[k];
        dirty = true;
      }
    });
    if (statusPill) statusPill.textContent = "онлайн · 1 голос с IP";
    cards.forEach((card) => {
      const pid = card.dataset.pollId;
      const c = polls[pid] || { yes: 0, no: 0 };
      const yes = Number(c.yes) || 0, no = Number(c.no) || 0, total = yes + no;
      const pctYes = total ? Math.round((yes / total) * 100) : 0;
      const pctNo = total ? (100 - pctYes) : 0;
      if (total === 0 && localVotes[pid]) {
        delete localVotes[pid];
        dirty = true;
      }
      const voted = mine[pid] || localVotes[pid] || "";

      const statEl = card.querySelector(".poll-stat");
      const totalEl = card.querySelector(".poll-total");
      const trackEl = card.querySelector(".bar-track");
      const fillEl = card.querySelector(".bar-fill");
      const headPill = card.querySelector(".card-head .pill");

      if (statEl) {
        statEl.textContent = total
          ? "Да — " + pctYes + "% (" + yes + ") · Нет — " + pctNo + "% (" + no + ")"
          : "Пока никто не голосовал";
      }
      if (totalEl) {
        totalEl.textContent = total + " " + plural(total, "голос", "голоса", "голосов");
      }
      if (trackEl) trackEl.classList.toggle("has-votes", total > 0);
      if (fillEl) fillEl.style.width = pctYes + "%";
      if (headPill) headPill.textContent = voted ? "голос учтён" : "да / нет";

      card.querySelectorAll("button[data-choice]").forEach((btn) => {
        const ch = btn.dataset.choice;
        const base = ch === "yes" ? "Да" : "Нет";
        btn.textContent = (voted === ch ? "✓ " : "") + base;
        btn.classList.toggle("chosen", voted === ch);
        btn.disabled = !!voted || !!busy[pid];
      });
    });
    if (dirty) saveVotes();
  }

  function setOffline(reason) {
    if (statusPill) statusPill.textContent = "нет связи · проверь VPN и нажми ↻";
    if (lastData) return;
    cards.forEach((card) => {
      const statEl = card.querySelector(".poll-stat");
      const totalEl = card.querySelector(".poll-total");
      if (statEl) statEl.textContent = reason || "Нет связи с сервером. Если включён VPN — отключи его (сервер в РФ) и нажми ↻ сверху.";
      if (totalEl) totalEl.textContent = "";
      card.querySelectorAll("button[data-choice]").forEach((btn) => { btn.disabled = true; });
    });
  }

  async function loadPolls(force) {
    if (loading || (loaded && !force)) return;
    loading = true;
    if (statusPill) statusPill.textContent = "обновление…";
    if (refreshBtn) refreshBtn.disabled = true;
    try {
      const r = await fetchJson({ method: "GET" }, 1);
      if (r.ok && r.data && r.data.polls) {
        loaded = true;
        render(r.data);
      } else {
        setOffline("Сервер вернул ошибку (" + r.status + "). Нажми ↻ сверху.");
      }
    } catch (e) {
      setOffline("Нет связи с сервером. Если включён VPN — отключи его (сервер в РФ) и нажми ↻ сверху.");
    } finally {
      loading = false;
      if (refreshBtn) refreshBtn.disabled = false;
    }
  }

  async function castVote(card, choice, btn) {
    const pid = card.dataset.pollId;
    if (busy[pid] || localVotes[pid]) return;
    busy[pid] = true;
    card.querySelectorAll("button[data-choice]").forEach((b) => { b.disabled = true; });
    btn.textContent = "Отправка…";
    try {
      const r = await fetchJson({
        method: "POST",
        headers: { "Content-Type": "text/plain;charset=UTF-8" },
        body: JSON.stringify({ poll_id: pid, choice })
      }, 0);
      if (r.status === 409 && r.data && r.data.polls) {
        loaded = true;
        busy[pid] = false;
        render(r.data);
        CU.showToast(pMsg("dup"), "Опросник");
        return;
      }
      if (r.ok && r.data && r.data.polls) {
        loaded = true;
        busy[pid] = false;
        localVotes[pid] = choice;
        saveVotes();
        render(r.data);
        CU.showToast(pMsg("ok"), "Опросник");
        return;
      }
      throw new Error("bad_status_" + r.status);
    } catch (e) {
      busy[pid] = false;
      if (lastData) render(lastData);
      else {
        card.querySelectorAll("button[data-choice]").forEach((b) => {
          b.textContent = b.dataset.choice === "yes" ? "Да" : "Нет";
          b.disabled = false;
        });
      }
      CU.showToast(pMsg("err"), "Опросник");
    }
  }

  cards.forEach((card) => {
    card.querySelectorAll("button[data-choice]").forEach((btn) => {
      btn.onclick = () => castVote(card, btn.dataset.choice, btn);
    });
  });
  if (refreshBtn) refreshBtn.onclick = () => loadPolls(true);
  CU.onOpenPolls = () => loadPolls(false);
})(window.CU);
