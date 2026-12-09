(function (global) {
  'use strict';

  global.MicroBlast = global.MicroBlast || {};

  var STORAGE_KEY = 'claude_micro_blast_muted';
  var audioCtx = null;
  var masterGain = null;
  var warmBus = null;
  var brightBus = null;
  var muted = false;
  var iosUnlocked = false;
  var activeVoices = 0;
  var MAX_VOICES = 14;
  var lastSnapAt = 0;
  var lastPreviewAt = 0;

  function loadMutePreference() {
    try {
      if (global.localStorage) {
        return global.localStorage.getItem(STORAGE_KEY) === 'true';
      }
    } catch (e) {
      // Ignore storage access errors
    }
    return false;
  }

  function saveMutePreference(value) {
    try {
      if (global.localStorage) {
        global.localStorage.setItem(STORAGE_KEY, value ? 'true' : 'false');
      }
    } catch (e) {
      // Ignore storage access errors
    }
  }

  muted = loadMutePreference();

  function ensureGraph() {
    try {
      if (!audioCtx) {
        var AudioCtx = global.AudioContext || global.webkitAudioContext;
        if (!AudioCtx) {
          return null;
        }
        audioCtx = new AudioCtx();
        masterGain = audioCtx.createGain();
        masterGain.gain.setValueAtTime(muted ? 0.0 : 0.82, audioCtx.currentTime);
        masterGain.connect(audioCtx.destination);

        if (typeof audioCtx.createBiquadFilter === 'function') {
          warmBus = audioCtx.createBiquadFilter();
          warmBus.type = 'lowpass';
          warmBus.frequency.setValueAtTime(2200, audioCtx.currentTime);
          warmBus.Q.setValueAtTime(0.7, audioCtx.currentTime);
          warmBus.connect(masterGain);

          brightBus = audioCtx.createBiquadFilter();
          brightBus.type = 'lowpass';
          brightBus.frequency.setValueAtTime(3800, audioCtx.currentTime);
          brightBus.Q.setValueAtTime(0.7, audioCtx.currentTime);
          brightBus.connect(masterGain);
        }
      }
      return audioCtx;
    } catch (e) {
      return null;
    }
  }

  function unlock() {
    var ctx = ensureGraph();
    if (!ctx) {
      return false;
    }
    try {
      if (ctx.state === 'suspended' && typeof ctx.resume === 'function') {
        var resumePromise = ctx.resume();
        if (resumePromise && typeof resumePromise.catch === 'function') {
          resumePromise.catch(function () {});
        }
      }
      if (!iosUnlocked && typeof ctx.createBuffer === 'function' && typeof ctx.createBufferSource === 'function') {
        var buffer = ctx.createBuffer(1, 1, 22050);
        var source = ctx.createBufferSource();
        source.buffer = buffer;
        source.connect(ctx.destination);
        source.start(0);
        iosUnlocked = true;
      }
    } catch (e) {
      // Fail silently if unlock is blocked
    }
    return true;
  }

  function bindUnlockListeners() {
    if (!global || typeof global.addEventListener !== 'function') {
      return;
    }
    function handleGesture() {
      unlock();
      if (audioCtx && audioCtx.state === 'running' && iosUnlocked) {
        global.removeEventListener('touchstart', handleGesture, true);
        global.removeEventListener('pointerdown', handleGesture, true);
        global.removeEventListener('click', handleGesture, true);
        global.removeEventListener('keydown', handleGesture, true);
      }
    }
    global.addEventListener('touchstart', handleGesture, { capture: true, passive: true });
    global.addEventListener('pointerdown', handleGesture, { capture: true, passive: true });
    global.addEventListener('click', handleGesture, { capture: true, passive: true });
    global.addEventListener('keydown', handleGesture, { capture: true, passive: true });

    if (typeof document !== 'undefined' && typeof document.addEventListener === 'function') {
      document.addEventListener('visibilitychange', function () {
        if (!audioCtx) return;
        try {
          if (document.visibilityState === 'hidden') {
            if (audioCtx.state === 'running' && typeof audioCtx.suspend === 'function') {
              var sp = audioCtx.suspend();
              if (sp && typeof sp.catch === 'function') sp.catch(function () {});
            }
          } else if (!muted && audioCtx.state === 'suspended' && typeof audioCtx.resume === 'function') {
            var rp = audioCtx.resume();
            if (rp && typeof rp.catch === 'function') rp.catch(function () {});
          }
        } catch (e) {
          // Ignore suspend/resume errors
        }
      });
    }
  }

  bindUnlockListeners();

  // Idle pre-warm AudioContext after boot so the very first touch has zero 74ms graph init stall
  if (typeof global.setTimeout === 'function') {
    global.setTimeout(function () {
      if (!muted && !audioCtx) {
        ensureGraph();
      }
    }, 250);
  }

  function getContext() {
    if (muted) {
      return null;
    }
    var ctx = ensureGraph();
    if (!ctx) {
      return null;
    }
    try {
      if (ctx.state === 'suspended' && typeof ctx.resume === 'function') {
        var resumePromise = ctx.resume();
        if (resumePromise && typeof resumePromise.catch === 'function') {
          resumePromise.catch(function () {});
        }
      }
    } catch (e) {
      // Ignore
    }
    return ctx;
  }

  function playTone(opts) {
    if (activeVoices >= MAX_VOICES) {
      return;
    }
    var ctx = opts.ctx || getContext();
    if (!ctx || !masterGain) {
      return;
    }
    try {
      var start = opts.startTime !== undefined ? opts.startTime : ctx.currentTime + 0.002;
      var duration = opts.duration || 0.12;
      var attack = opts.attack !== undefined ? opts.attack : 0.004;
      var peakGain = Math.max(0.001, opts.gain !== undefined ? opts.gain : 0.18);
      var type = opts.type || 'sine';
      var freqStart = opts.freqStart || 440;
      var freqEnd = opts.freqEnd !== undefined ? opts.freqEnd : freqStart;
      var fFreq = opts.filterFreq;

      var osc = ctx.createOscillator();
      var gainNode = ctx.createGain();

      osc.type = type;
      osc.frequency.setValueAtTime(freqStart, start);
      if (freqEnd !== freqStart) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(30, freqEnd), start + duration);
      }

      gainNode.gain.setValueAtTime(0.0001, start);
      gainNode.gain.linearRampToValueAtTime(peakGain, start + attack);
      gainNode.gain.exponentialRampToValueAtTime(0.0001, start + duration);

      osc.connect(gainNode);
      if (fFreq === false || fFreq === 0) {
        gainNode.connect(masterGain);
      } else if (typeof fFreq === 'number' && fFreq < 2700) {
        gainNode.connect(warmBus || masterGain);
      } else {
        gainNode.connect(brightBus || masterGain);
      }

      activeVoices += 1;
      var cleaned = false;
      osc.onended = function () {
        if (!cleaned) {
          cleaned = true;
          activeVoices = Math.max(0, activeVoices - 1);
        }
        try {
          osc.disconnect();
          gainNode.disconnect();
        } catch (e) {
          // Ignore disconnect errors
        }
      };

      osc.start(start);
      osc.stop(start + duration + 0.025);
    } catch (e) {
      // Fail silently if Web Audio scheduling fails
    }
  }

  function isMuted() {
    return muted;
  }

  function setMuted(nextMuted) {
    muted = Boolean(nextMuted);
    saveMutePreference(muted);
    try {
      if (masterGain && audioCtx) {
        masterGain.gain.setTargetAtTime(muted ? 0.0 : 0.82, audioCtx.currentTime, 0.015);
      }
    } catch (e) {
      // Ignore gain update errors
    }
  }

  function toggleMute() {
    setMuted(!muted);
    if (!muted) {
      unlock();
      playClick();
    }
    return muted;
  }

  // Crisp tactile wooden pop when picking up a tray piece (subtle pitch lift per slot)
  function playPickup(slotIndex) {
    unlock();
    var ctx = getContext();
    if (!ctx) return;
    var pitchScale = slotIndex >= 0 ? (1 + Math.min(2, slotIndex) * 0.045) : 1;
    var now = ctx.currentTime + 0.002;
    playTone({
      ctx: ctx,
      startTime: now,
      duration: 0.064,
      attack: 0.002,
      gain: 0.27,
      type: 'triangle',
      freqStart: 500 * pitchScale,
      freqEnd: 790 * pitchScale,
      filterFreq: 2800
    });
    playTone({
      ctx: ctx,
      startTime: now,
      duration: 0.032,
      attack: 0.002,
      gain: 0.12,
      type: 'sine',
      freqStart: 1280 * pitchScale,
      freqEnd: 1560 * pitchScale,
      filterFreq: false
    });
  }

  // Subtle ceramic cell-lock tick while gliding across valid cells (lightweight, filter-free)
  function playSnap() {
    if (activeVoices >= 9) return;
    var nowMs = (typeof performance !== 'undefined' && performance.now) ? performance.now() : Date.now();
    if (nowMs - lastSnapAt < 65) return;
    lastSnapAt = nowMs;

    var ctx = getContext();
    if (!ctx) return;
    var now = ctx.currentTime + 0.001;
    playTone({
      ctx: ctx,
      startTime: now,
      duration: 0.019,
      attack: 0.002,
      gain: 0.092,
      type: 'sine',
      freqStart: 960,
      freqEnd: 740,
      filterFreq: false
    });
  }

  // Soft warm glass ping when preview detects imminent line clear (throttled)
  function playClearPreview() {
    var nowMs = (typeof performance !== 'undefined' && performance.now) ? performance.now() : Date.now();
    if (nowMs - lastPreviewAt < 115) return;
    lastPreviewAt = nowMs;

    var ctx = getContext();
    if (!ctx) return;
    var now = ctx.currentTime + 0.002;
    playTone({
      ctx: ctx,
      startTime: now,
      duration: 0.11,
      attack: 0.003,
      gain: 0.105,
      type: 'sine',
      freqStart: 1174.66,
      freqEnd: 1396.91,
      filterFreq: false
    });
  }

  // Punchy 3-layer tactile thud + ceramic/woodblock snap proportional to piece cellCount (1..9)
  function playPlace(cellCount) {
    var ctx = getContext();
    if (!ctx) return;
    var count = Math.max(1, Math.min(9, Number(cellCount) || 3));
    var now = ctx.currentTime + 0.002;

    // Resonant low-end tactile seat thud (perceptible haptic punch on phone speakers)
    playTone({
      ctx: ctx,
      startTime: now,
      duration: 0.068,
      attack: 0.002,
      gain: 0.24 + count * 0.006,
      type: 'sine',
      freqStart: 134 - count * 3,
      freqEnd: 62,
      filterFreq: false
    });

    var bodyStart = 320 - count * 12;
    var bodyEnd = 148 - count * 5;
    var bodyGain = 0.28 + count * 0.008;

    playTone({
      ctx: ctx,
      startTime: now,
      duration: 0.092 + count * 0.004,
      attack: 0.002,
      gain: bodyGain,
      type: 'triangle',
      freqStart: bodyStart,
      freqEnd: bodyEnd,
      filterFreq: 1950
    });

    // Crisp woodblock transient audible on iPhone speakers
    playTone({
      ctx: ctx,
      startTime: now,
      duration: 0.044,
      attack: 0.002,
      gain: 0.19,
      type: 'sine',
      freqStart: 980 - count * 20,
      freqEnd: 640 - count * 12,
      filterFreq: 3300
    });
  }

  // Soft muted descending wood tap when a piece returns to tray
  function playCancel() {
    var ctx = getContext();
    if (!ctx) return;
    var now = ctx.currentTime + 0.002;
    playTone({
      ctx: ctx,
      startTime: now,
      duration: 0.075,
      attack: 0.003,
      gain: 0.16,
      type: 'triangle',
      freqStart: 340,
      freqEnd: 210,
      filterFreq: 1600
    });
  }

  // Light 3-note ascending wooden shuffle when dealing a new 3-piece tray
  function playTrayDeal() {
    var ctx = getContext();
    if (!ctx) return;
    var notes = [523.25, 659.25, 783.99];
    var now = ctx.currentTime + 0.004;
    for (var i = 0; i < notes.length; i++) {
      playTone({
        ctx: ctx,
        startTime: now + i * 0.046,
        duration: 0.084,
        attack: 0.003,
        gain: 0.145,
        type: 'triangle',
        freqStart: notes[i],
        freqEnd: notes[i] * 1.035,
        filterFreq: 2900
      });
    }
  }

  // Crisp subtle UI button click
  function playClick() {
    unlock();
    var ctx = getContext();
    if (!ctx) return;
    var now = ctx.currentTime + 0.001;
    playTone({
      ctx: ctx,
      startTime: now,
      duration: 0.024,
      attack: 0.002,
      gain: 0.12,
      type: 'sine',
      freqStart: 760,
      freqEnd: 580,
      filterFreq: 2600
    });
  }

  // Joyful impact sub-boom + ascending pentatonic marimba/bell ladder scaling with lineCount & combo
  function playClear(lineCount, combo) {
    var ctx = getContext();
    if (!ctx) return;
    var lines = Math.max(1, Math.min(6, Number(lineCount) || 1));
    var comboLevel = Math.max(1, Math.min(10, Number(combo) || 1));

    var scale = [
      523.25, 587.33, 659.25, 783.99, 880.0, 1046.5,
      1174.66, 1318.51, 1567.98, 1760.0, 2093.0, 2349.32, 2637.02
    ];
    var baseIdx = Math.min(comboLevel - 1, 7);
    var noteCount = Math.min(5, lines + 1);
    var now = ctx.currentTime + 0.003;

    // Immediate low-end shatter boom synced to screen shake
    playTone({
      ctx: ctx,
      startTime: now,
      duration: 0.115 + Math.min(0.06, (lines - 1) * 0.015),
      attack: 0.002,
      gain: 0.25 + Math.min(0.11, (lines - 1) * 0.028),
      type: 'sine',
      freqStart: 178 + lines * 8,
      freqEnd: 56,
      filterFreq: false
    });

    for (var i = 0; i < noteCount; i++) {
      var idx = Math.min(scale.length - 1, baseIdx + i);
      var freq = scale[idx];
      var t = now + i * 0.044;

      playTone({
        ctx: ctx,
        startTime: t,
        duration: 0.34,
        attack: 0.004,
        gain: 0.27 + Math.min(0.06, (lines - 1) * 0.02),
        type: 'sine',
        freqStart: freq,
        freqEnd: freq,
        filterFreq: 3800
      });

      playTone({
        ctx: ctx,
        startTime: t,
        duration: 0.17,
        attack: 0.003,
        gain: (lines >= 2 || comboLevel >= 2) ? 0.13 : 0.1,
        type: 'triangle',
        freqStart: freq * 2,
        freqEnd: freq * 2,
        filterFreq: 3600
      });
    }
  }

  // Celebratory warm major-9th celesta arpeggio on All-Clear
  function playAllClear() {
    var ctx = getContext();
    if (!ctx) return;
    var notes = [392.0, 493.88, 587.33, 659.25, 783.99, 1046.5];
    var now = ctx.currentTime + 0.005;

    for (var i = 0; i < notes.length; i++) {
      var t = now + i * 0.056;
      playTone({
        ctx: ctx,
        startTime: t,
        duration: 0.62,
        attack: 0.008,
        gain: 0.26,
        type: 'sine',
        freqStart: notes[i],
        freqEnd: notes[i],
        filterFreq: 3800
      });
      playTone({
        ctx: ctx,
        startTime: t,
        duration: 0.28,
        attack: 0.005,
        gain: 0.095,
        type: 'triangle',
        freqStart: notes[i] * 1.5,
        freqEnd: notes[i] * 1.5,
        filterFreq: 3400
      });
    }
  }

  // Expressive warm descending 3-note cadence on Game Over
  function playGameOver() {
    var ctx = getContext();
    if (!ctx) return;
    var now = ctx.currentTime + 0.005;

    var seq = [
      { f: 523.25, t: 0, dur: 0.22 },
      { f: 440.0, t: 0.13, dur: 0.24 },
      { f: 329.63, t: 0.27, dur: 0.52 }
    ];
    for (var i = 0; i < seq.length; i++) {
      playTone({
        ctx: ctx,
        startTime: now + seq[i].t,
        duration: seq[i].dur,
        attack: 0.008,
        gain: 0.24,
        type: 'sine',
        freqStart: seq[i].f,
        freqEnd: seq[i].f * 0.985,
        filterFreq: 2400
      });
      playTone({
        ctx: ctx,
        startTime: now + seq[i].t,
        duration: seq[i].dur * 0.75,
        attack: 0.008,
        gain: 0.09,
        type: 'triangle',
        freqStart: seq[i].f * 1.5,
        freqEnd: seq[i].f * 1.48,
        filterFreq: 2200
      });
    }
  }

  // Bright ascending success chime (C5 -> E5 -> G5 -> C6)
  function playQuizCorrect() {
    var ctx = getContext();
    if (!ctx) return;
    var notes = [523.25, 659.25, 783.99, 1046.5];
    var now = ctx.currentTime + 0.004;

    for (var i = 0; i < notes.length; i++) {
      var t = now + i * 0.058;
      playTone({
        ctx: ctx,
        startTime: t,
        duration: i === notes.length - 1 ? 0.5 : 0.24,
        attack: 0.004,
        gain: 0.28,
        type: 'sine',
        freqStart: notes[i],
        freqEnd: notes[i],
        filterFreq: 3600
      });
      playTone({
        ctx: ctx,
        startTime: t,
        duration: 0.15,
        attack: 0.003,
        gain: 0.1,
        type: 'triangle',
        freqStart: notes[i] * 2,
        freqEnd: notes[i] * 2,
        filterFreq: 3400
      });
    }
  }

  // Warm muted low double-thud for wrong quiz answer
  function playQuizWrong() {
    var ctx = getContext();
    if (!ctx) return;
    var now = ctx.currentTime + 0.004;

    playTone({
      ctx: ctx,
      startTime: now,
      duration: 0.12,
      attack: 0.004,
      gain: 0.24,
      type: 'triangle',
      freqStart: 230,
      freqEnd: 175,
      filterFreq: 1100
    });

    playTone({
      ctx: ctx,
      startTime: now + 0.1,
      duration: 0.16,
      attack: 0.004,
      gain: 0.22,
      type: 'sine',
      freqStart: 185,
      freqEnd: 138,
      filterFreq: 950
    });
  }

  // Uplifting warm terracotta boom + shimmering ascending chord for Revive Blast
  function playRevive() {
    var ctx = getContext();
    if (!ctx) return;
    var now = ctx.currentTime + 0.005;

    playTone({
      ctx: ctx,
      startTime: now,
      duration: 0.45,
      attack: 0.014,
      gain: 0.28,
      type: 'triangle',
      freqStart: 240,
      freqEnd: 659.25,
      filterFreq: 2600,
      filterQ: 1.4
    });

    var chord = [392.0, 523.25, 659.25, 783.99, 1046.5];
    for (var i = 0; i < chord.length; i++) {
      playTone({
        ctx: ctx,
        startTime: now + 0.06 + i * 0.055,
        duration: 0.44,
        attack: 0.008,
        gain: 0.18,
        type: 'sine',
        freqStart: chord[i],
        freqEnd: chord[i],
        filterFreq: 3600
      });
    }
  }

  // Sparkling celebratory firework burst (soft pop + airy sparkle shimmer)
  function playFirework(intensity) {
    var ctx = getContext();
    if (!ctx) return;
    var level = Math.max(1, Math.min(4, Number(intensity) || 1));
    var now = ctx.currentTime + 0.004;

    // Soft distant mortar pop
    playTone({
      ctx: ctx,
      startTime: now,
      duration: 0.14,
      attack: 0.004,
      gain: 0.18,
      type: 'triangle',
      freqStart: 220,
      freqEnd: 92,
      filterFreq: 1200
    });

    // Shimmering high firework crackle sparks (capped for zero voice overflow)
    var sparkles = [1046.5, 1318.51, 1567.98, 1760.0, 2093.0, 2349.32];
    var count = Math.min(4, 2 + Math.floor(level / 2));
    for (var i = 0; i < count; i++) {
      var f = sparkles[i % sparkles.length];
      var t = now + 0.03 + i * 0.042;
      playTone({
        ctx: ctx,
        startTime: t,
        duration: 0.22,
        attack: 0.003,
        gain: 0.085,
        type: 'sine',
        freqStart: f,
        freqEnd: f * 0.96,
        filterFreq: 4200
      });
    }
  }

  // Sparkling golden triad celebration when setting a new Best Score
  function playNewBest() {
    var ctx = getContext();
    if (!ctx) return;
    var notes = [783.99, 987.77, 1174.66, 1567.98];
    var now = ctx.currentTime + 0.004;
    for (var i = 0; i < notes.length; i++) {
      var t = now + i * 0.048;
      playTone({
        ctx: ctx,
        startTime: t,
        duration: i === notes.length - 1 ? 0.56 : 0.24,
        attack: 0.004,
        gain: 0.2,
        type: 'sine',
        freqStart: notes[i],
        freqEnd: notes[i] * 1.008,
        filterFreq: 4200
      });
    }
  }

  global.MicroBlast.Sound = {
    unlock: unlock,
    isMuted: isMuted,
    setMuted: setMuted,
    toggleMute: toggleMute,
    playPickup: playPickup,
    playSnap: playSnap,
    playClearPreview: playClearPreview,
    playPlace: playPlace,
    playCancel: playCancel,
    playTrayDeal: playTrayDeal,
    playClick: playClick,
    playClear: playClear,
    playAllClear: playAllClear,
    playNewBest: playNewBest,
    playGameOver: playGameOver,
    playQuizCorrect: playQuizCorrect,
    playQuizWrong: playQuizWrong,
    playRevive: playRevive,
    playFirework: playFirework
  };
})(typeof window !== 'undefined' ? window : this);
