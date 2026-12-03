"use strict";
// Quiet, locally synthesized bar ambience and performance-driven Foley.
window.MoodAudio = (() => {
  let ac,
    master,
    reverb,
    buffer,
    room,
    roomGain,
    musicGain,
    clock = null,
    beat = 0,
    next = 0;
  let state = { music: false, room: false, fx: true };
  function init() {
    if (ac) return true;
    const C = window.AudioContext || window.webkitAudioContext;
    if (!C) return false;
    try {
      ac = new C();
      master = ac.createGain();
      master.gain.value = 0.55;
      master.connect(ac.destination);
      musicGain = ac.createGain();
      musicGain.gain.value = 0;
      musicGain.connect(master);
      roomGain = ac.createGain();
      roomGain.gain.value = 0;
      roomGain.connect(master);
      const sr = ac.sampleRate;
      buffer = ac.createBuffer(1, sr * 2, sr);
      const wave = buffer.getChannelData(0);
      for (let i = 0; i < wave.length; i++) wave[i] = Math.random() * 2 - 1;
      reverb = ac.createConvolver();
      const impulse = ac.createBuffer(2, sr * 0.7, sr);
      for (let ch = 0; ch < 2; ch++) {
        const a = impulse.getChannelData(ch);
        for (let i = 0; i < a.length; i++)
          a[i] = (Math.random() * 2 - 1) * (1 - i / a.length) ** 3 * 0.12;
      }
      reverb.buffer = impulse;
      const wet = ac.createGain();
      wet.gain.value = 0.14;
      reverb.connect(wet).connect(master);
      return true;
    } catch {
      return false;
    }
  }
  function tone(f, t, d, vol, wave = "sine", to = master, detune = 0) {
    const o = ac.createOscillator(),
      g = ac.createGain();
    o.type = wave;
    o.frequency.value = f;
    o.detune.value = detune;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, vol), t + 0.009);
    g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(g);
    g.connect(to);
    if (to === master) g.connect(reverb);
    o.start(t);
    o.stop(t + d + 0.02);
    o.onended = () => {
      o.disconnect();
      g.disconnect();
    };
  }
  function noise(t, d, v, hz, q = 1, filterType = "bandpass", end = hz) {
    const source = ac.createBufferSource(),
      f = ac.createBiquadFilter(),
      g = ac.createGain();
    source.buffer = buffer;
    source.loop = true;
    f.type = filterType;
    f.Q.value = q;
    f.frequency.setValueAtTime(hz, t);
    f.frequency.exponentialRampToValueAtTime(end, t + d);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(v, t + Math.min(0.025, d * 0.27));
    g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    source.connect(f).connect(g).connect(master);
    source.start(t, Math.random());
    source.stop(t + d + 0.01);
    source.onended = () => {
      source.disconnect();
      f.disconnect();
      g.disconnect();
    };
  }
  function chord() {
    const chords = [
        [53, 57, 60, 64],
        [50, 53, 57, 60],
        [55, 59, 62, 65],
        [48, 52, 55, 59],
      ],
      bar = Math.floor(beat / 4) % 4,
      pos = beat % 4,
      c = chords[bar],
      t = next;
    const freq = (n) => 440 * 2 ** ((n - 69) / 12);
    if (pos === 0 || pos === 2) {
      tone(freq(c[pos === 0 ? 0 : 2] - 12), t, 0.53, 0.14, "sine", musicGain);
      tone(freq(c[pos === 0 ? 0 : 2]), t, 0.35, 0.035, "triangle", musicGain);
    }
    if (pos === 0 || pos === 3)
      c.forEach((n, i) => {
        tone(freq(n + 12), t + 0.018 * i, 0.76, 0.038, "sine", musicGain);
        tone(freq(n + 24), t + 0.017 * i, 0.23, 0.009, "triangle", musicGain, -2);
      });
    if (beat % 3 === 1 || pos === 2)
      tone(freq(c[(beat * 3 + bar) % 4] + 24), t + 0.15, 0.51, 0.045, "sine", musicGain);
    beat++;
    next += 0.68;
  }
  function setMusic(on) {
    musicGain.gain.setTargetAtTime(on ? 0.75 : 0, ac.currentTime, 0.28);
    if (on && !clock) {
      next = ac.currentTime + 0.04;
      const pump = () => {
        if (ac.state !== "running") return;
        if (next < ac.currentTime - 0.2) next = ac.currentTime + 0.02;
        while (next < ac.currentTime + 0.29) chord();
      };
      pump();
      clock = setInterval(pump, 140);
    }
    if (!on && clock) {
      clearInterval(clock);
      clock = null;
    }
  }
  function setRoom(on) {
    if (on && !room) {
      room = ac.createBufferSource();
      room.buffer = buffer;
      room.loop = true;
      const f = ac.createBiquadFilter();
      f.type = "lowpass";
      f.frequency.value = 470;
      room.connect(f).connect(roomGain);
      room.start();
      room.onended = () => f.disconnect();
    }
    roomGain.gain.setTargetAtTime(on ? 0.035 : 0, ac.currentTime, 0.34);
    if (!on && room) {
      const old = room;
      room = null;
      old.stop(ac.currentTime + 1.0);
    }
  }
  function configure(s) {
    state = { ...s };
    if (!init()) return;
    ac.resume().catch(() => {});
    setMusic(!!s.music && !document.hidden);
    setRoom(!!s.room && !document.hidden);
  }
  function play(kind, power = 0.6, s = state) {
    if (!s.fx || document.hidden || !init()) return;
    ac.resume().catch(() => {});
    const t = ac.currentTime + 0.005,
      p = 0.35 + 0.65 * Math.max(0, Math.min(1, power)),
      v = 0.23 * p,
      j = 0.9 + Math.random() * 0.2;
    if (kind === "pour") {
      noise(t, 0.7 * p + 0.12, 0.14 * p, 1500 * j, 1.3, "bandpass", 660);
      for (let i = 0; i < 5; i++) tone((370 + Math.random() * 440) * j, t + i * 0.072, 0.05, 0.023 * p);
    } else if (kind === "ice" || kind === "shake") {
      const metal = kind === "shake";
      if (metal) noise(t, 0.16, 0.19 * p, 2400 * j, 1.25, "bandpass", 1050);
      for (let i = 0; i < (metal ? 3 : 2); i++) {
        const dt = i * 0.043 * (0.7 + Math.random());
        tone((1260 + Math.random() * 1100) * j, t + dt, 0.09 + i * 0.025, v * 0.23, "sine");
        tone((2700 + Math.random() * 1100) * j, t + dt, 0.045, v * 0.076, "triangle");
      }
    } else if (kind === "bubble") {
      for (let i = 0; i < 8; i++)
        tone(580 + Math.random() * 1100, t + i * 0.035, 0.018 + Math.random() * 0.025, 0.021 * p);
    } else if (kind === "stir") {
      noise(t, 0.23, 0.075 * p, 1270 * j, 2);
      tone(1640 * j, t + 0.025, 0.15, 0.033 * p);
      tone(2120 * j, t + 0.1, 0.09, 0.025 * p);
    } else if (kind === "plop") {
      noise(t, 0.08, 0.13 * p, 500 * j, 1.5, "lowpass");
      tone(153 * j, t, 0.12, 0.1 * p);
    } else {
      tone(1130 * j, t, 0.37, v * 0.36);
      tone(2490 * j, t, 0.21, v * 0.12);
      tone(3450 * j, t, 0.1, v * 0.045);
    }
  }
  function visibility(s) {
    if (!ac) return;
    if (document.hidden) {
      setMusic(false);
      setRoom(false);
      ac.suspend().catch(() => {});
    } else configure(s);
  }
  return { configure, play, visibility };
})();
