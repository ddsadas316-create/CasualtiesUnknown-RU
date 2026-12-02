(function (CU) {
  "use strict";

  let acRef = null;
  let sharedBus = null;
  let lastChimeAt = 0;
  let crashSnd = null;

  function getAudio() {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      acRef = acRef || new AC();
      if (acRef.state === "suspended") acRef.resume();
      return acRef;
    } catch (e) { return null; }
  }

  function makeRoomIR(ac) {
    const sr = ac.sampleRate, len = Math.floor(sr * 3.4);
    const b = ac.createBuffer(2, len, sr), pre = Math.floor(sr * 0.02);
    for (let ch = 0; ch < 2; ch++) {
      const d = b.getChannelData(ch);
      let lp = 0;
      for (let i = pre; i < len; i++) {
        lp += ((Math.random() * 2 - 1) - lp) * 0.32;
        d[i] = lp * Math.pow(1 - i / len, 2.4);
      }
    }
    return b;
  }

  // Одна общая шина реверберации и компрессора на AudioContext вместо создания нового ConvolverNode на каждый клик
  function getChimeBus(ac) {
    if (sharedBus && sharedBus.ac === ac) return sharedBus;
    const out = ac.createGain(), comp = ac.createDynamicsCompressor();
    out.gain.value = 0.65;
    comp.threshold.value = -18;
    comp.knee.value = 12;
    comp.ratio.value = 3;
    comp.attack.value = 0.005;
    comp.release.value = 0.35;
    out.connect(comp);
    comp.connect(ac.destination);

    const rev = ac.createConvolver(), wet = ac.createGain();
    rev.buffer = makeRoomIR(ac);
    wet.gain.value = 0.55;
    rev.connect(wet);
    wet.connect(out);

    const low = ac.createBiquadFilter();
    low.type = "lowshelf";
    low.frequency.value = 140;
    low.gain.value = -5;

    const pres = ac.createBiquadFilter();
    pres.type = "peaking";
    pres.frequency.value = 1800;
    pres.Q.value = 0.8;
    pres.gain.value = 7;

    low.connect(pres);
    pres.connect(out);
    pres.connect(rev);

    sharedBus = { ac, input: low };
    return sharedBus;
  }

  function chime(acIn, opts) {
    const force = !!(opts && opts.force);
    if (!force && CU.state.os9Mute) return;
    const now = performance.now();
    if (now - lastChimeAt < 500) return;
    lastChimeAt = now;

    const ac = acIn || getAudio();
    if (!ac) return;
    const bus = getChimeBus(ac);
    const t = ac.currentTime + 0.04, end = t + 5.4;

    const tone = ac.createBiquadFilter();
    tone.type = "lowpass";
    tone.Q.value = 0.4;
    tone.frequency.setValueAtTime(900, t);
    tone.frequency.exponentialRampToValueAtTime(7500, t + 0.09);
    tone.frequency.exponentialRampToValueAtTime(3000, t + 4);
    tone.connect(bus.input);

    const nb = ac.createBuffer(1, Math.floor(ac.sampleRate * 0.08), ac.sampleRate);
    const nd = nb.getChannelData(0);
    for (let i = 0; i < nd.length; i++) nd[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / nd.length, 3);
    const ns = ac.createBufferSource(), bp = ac.createBiquadFilter(), ng = ac.createGain();
    ns.buffer = nb;
    bp.type = "bandpass";
    bp.frequency.value = 2200;
    bp.Q.value = 0.7;
    ng.gain.value = 0.12;
    ns.connect(bp);
    bp.connect(ng);
    ng.connect(tone);
    ns.start(t);

    const NOTES = [
      [69.30, .16, 4.8, 0], [103.83, .11, 4.4, -.2], [138.59, .1, 4.1, .2], [207.65, .08, 3.7, -.45],
      [311.13, .065, 3.2, .5], [349.23, .06, 3, -.6], [415.30, .045, 2.6, .35], [554.37, .035, 2.2, -.25]
    ];
    const shift = Math.pow(2, -2 / 12);
    NOTES.forEach(([baseF, vol, dec, pan], i) => {
      const f = baseF * shift;
      const s0 = t + i * 0.007;
      let dest = tone;
      if (ac.createStereoPanner) {
        const p = ac.createStereoPanner();
        p.pan.value = pan;
        p.connect(tone);
        dest = p;
      }
      const parts = [[1, 1, 0], [1, .8, 5], [2, .55, -3], [3, .3, 2], [4, .12, 0]];
      if (i >= 5) parts.push([2.76, .14, 0], [5.4, .05, 0]);
      parts.forEach(([mul, k, cents]) => {
        const o = ac.createOscillator(), g = ac.createGain();
        const dd = dec / Math.pow(mul, 0.7);
        o.type = "sine";
        o.frequency.value = f * mul;
        o.detune.value = cents;
        g.gain.setValueAtTime(0.0001, s0);
        g.gain.exponentialRampToValueAtTime(vol * k, s0 + (i < 3 ? 0.02 : 0.01));
        g.gain.exponentialRampToValueAtTime(0.0001, s0 + dd);
        o.connect(g);
        g.connect(dest);
        o.start(s0);
        o.stop(Math.min(end, s0 + dd + 0.05));
      });
    });

    setTimeout(() => { try { tone.disconnect(); } catch (e) {} }, 5600);
  }

  function sadCrashSound() {
    if (CU.state.os9Mute) return;
    const ac = getAudio();
    if (!ac) return;
    const t = ac.currentTime + 0.02, sr = ac.sampleRate;
    const len = Math.floor(sr * 0.32), buf = ac.createBuffer(1, len, sr), d = buf.getChannelData(0);
    let ph = 0;
    for (let i = 0; i < len; i++) {
      const k = i / len, f = 380 + 620 * k;
      ph += 2 * Math.PI * f / sr;
      let v = 0.6 * Math.sin(ph) + 0.25 * Math.sin(2 * ph) + 0.12 * Math.sin(3.01 * ph) + 0.05 * (Math.random() * 2 - 1);
      v = Math.round(v * 8) / 8;
      d[i] = v * Math.min(1, i / 200);
    }
    const src = ac.createBufferSource(), g = ac.createGain();
    src.buffer = buf;
    src.loop = true;
    src.loopStart = 0.13;
    src.loopEnd = 0.17;
    g.gain.setValueAtTime(0.13, t);
    src.connect(g);
    g.connect(ac.destination);
    src.start(t);

    const SPOTS = [[0.15, 0.172], [0.13, 0.17], [0.205, 0.236], [0.15, 0.172], [0.13, 0.17]];
    let n = 0;
    const jump = () => {
      if (!crashSnd || crashSnd.src !== src) return;
      const [a, b] = SPOTS[n++ % SPOTS.length];
      try { src.loopStart = a; src.loopEnd = b; } catch (e) {}
      crashSnd.timer = setTimeout(jump, 900 + Math.random() * 1500);
    };
    crashSnd = { ac, src, g, timer: setTimeout(jump, 650) };
  }

  function crashSoundStop() {
    const c = crashSnd;
    if (!c) return;
    crashSnd = null;
    clearTimeout(c.timer);
    try {
      const t = c.ac.currentTime;
      c.g.gain.cancelScheduledValues(t);
      c.g.gain.setValueAtTime(0.13, t);
      c.g.gain.linearRampToValueAtTime(0, t + 0.03);
      c.src.stop(t + 0.05);
    } catch (e) {}
  }

  function beep(notes, wave, vol) {
    if (CU.state.os9Mute) return;
    const ac = getAudio();
    if (!ac) return;
    const t0 = ac.currentTime + 0.01;
    notes.forEach(([freq, dt, dur]) => {
      const o = ac.createOscillator(), g = ac.createGain();
      o.type = wave || "triangle";
      o.frequency.value = freq;
      g.gain.setValueAtTime(vol || 0.045, t0 + dt);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dt + dur);
      o.connect(g);
      g.connect(ac.destination);
      o.start(t0 + dt);
      o.stop(t0 + dt + dur + 0.02);
    });
  }

  CU.getAudio = getAudio;
  CU.chime = chime;
  CU.sadCrashSound = sadCrashSound;
  CU.crashSoundStop = crashSoundStop;
  CU.beep = beep;
})(window.CU);
