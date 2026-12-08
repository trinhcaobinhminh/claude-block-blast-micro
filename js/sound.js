(function (global) {
  'use strict';

  global.MicroBlast = global.MicroBlast || {};

  var STORAGE_KEY = 'claude_micro_blast_muted';
  var audioCtx = null;
  var masterGain = null;
  var muted = false;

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

  function getContext() {
    if (muted) {
      return null;
    }
    try {
      var AudioCtx = global.AudioContext || global.webkitAudioContext;
      if (!AudioCtx) {
        return null;
      }
      if (!audioCtx) {
        audioCtx = new AudioCtx();
        masterGain = audioCtx.createGain();
        masterGain.gain.setValueAtTime(0.85, audioCtx.currentTime);
        masterGain.connect(audioCtx.destination);
      }
      if (audioCtx.state === 'suspended' && typeof audioCtx.resume === 'function') {
        var resumePromise = audioCtx.resume();
        if (resumePromise && typeof resumePromise.catch === 'function') {
          resumePromise.catch(function () {});
        }
      }
      return audioCtx;
    } catch (e) {
      return null;
    }
  }

  function playTone(opts) {
    var ctx = opts.ctx || getContext();
    if (!ctx || !masterGain) {
      return;
    }
    try {
      var start = opts.startTime !== undefined ? opts.startTime : ctx.currentTime + 0.005;
      var duration = opts.duration || 0.12;
      var attack = opts.attack !== undefined ? opts.attack : 0.006;
      var peakGain = Math.max(0.001, opts.gain !== undefined ? opts.gain : 0.12);
      var type = opts.type || 'sine';
      var freqStart = opts.freqStart || 440;
      var freqEnd = opts.freqEnd !== undefined ? opts.freqEnd : freqStart;
      var filterFreq = opts.filterFreq || 2600;
      var filterQ = opts.filterQ !== undefined ? opts.filterQ : 0.7;

      var osc = ctx.createOscillator();
      var filter = ctx.createBiquadFilter();
      var gainNode = ctx.createGain();

      osc.type = type;
      osc.frequency.setValueAtTime(freqStart, start);
      if (freqEnd !== freqStart) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), start + duration);
      }

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(filterFreq, start);
      filter.Q.setValueAtTime(filterQ, start);

      gainNode.gain.setValueAtTime(0.0001, start);
      gainNode.gain.linearRampToValueAtTime(peakGain, start + attack);
      gainNode.gain.exponentialRampToValueAtTime(0.0001, start + duration);

      osc.connect(filter);
      filter.connect(gainNode);
      gainNode.connect(masterGain);

      osc.start(start);
      osc.stop(start + duration + 0.02);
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
        masterGain.gain.setTargetAtTime(muted ? 0.0 : 0.85, audioCtx.currentTime, 0.015);
      }
    } catch (e) {
      // Ignore gain update errors
    }
  }

  function toggleMute() {
    setMuted(!muted);
    return muted;
  }

  // Subtle soft wooden tap when picking up a tray piece
  function playPickup() {
    var ctx = getContext();
    if (!ctx) {
      return;
    }
    var now = ctx.currentTime + 0.004;
    playTone({
      ctx: ctx,
      startTime: now,
      duration: 0.055,
      attack: 0.003,
      gain: 0.085,
      type: 'triangle',
      freqStart: 460,
      freqEnd: 240,
      filterFreq: 1350
    });
  }

  // Warm ceramic thock proportional to piece cellCount (1..9)
  function playPlace(cellCount) {
    var ctx = getContext();
    if (!ctx) {
      return;
    }
    var count = Math.max(1, Math.min(9, Number(cellCount) || 3));
    var now = ctx.currentTime + 0.004;

    // Deeper body resonance for larger pieces
    var bodyStart = 235 - count * 10;
    var bodyEnd = 96 - count * 3;
    var bodyGain = 0.11 + count * 0.008;

    playTone({
      ctx: ctx,
      startTime: now,
      duration: 0.085 + count * 0.004,
      attack: 0.003,
      gain: bodyGain,
      type: 'triangle',
      freqStart: bodyStart,
      freqEnd: bodyEnd,
      filterFreq: 900
    });

    // Soft ceramic rim overtone
    playTone({
      ctx: ctx,
      startTime: now,
      duration: 0.045,
      attack: 0.002,
      gain: 0.055,
      type: 'sine',
      freqStart: 540 - count * 18,
      freqEnd: 380 - count * 12,
      filterFreq: 1700
    });
  }

  // Ascending warm pentatonic chime scaling gently with combo and lineCount
  function playClear(lineCount, combo) {
    var ctx = getContext();
    if (!ctx) {
      return;
    }
    var lines = Math.max(1, Math.min(6, Number(lineCount) || 1));
    var comboLevel = Math.max(1, Math.min(8, Number(combo) || 1));

    // C major pentatonic across two octaves
    var scale = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66, 1318.51, 1567.98];
    var baseIdx = Math.min(comboLevel - 1, 4);
    var noteCount = Math.min(5, lines + 1);
    var now = ctx.currentTime + 0.005;

    for (var i = 0; i < noteCount; i++) {
      var idx = Math.min(scale.length - 1, baseIdx + i);
      var freq = scale[idx];
      var t = now + i * 0.055;

      playTone({
        ctx: ctx,
        startTime: t,
        duration: 0.34,
        attack: 0.006,
        gain: 0.105,
        type: 'sine',
        freqStart: freq,
        freqEnd: freq,
        filterFreq: 2800
      });

      // Gentle warm woody harmonic
      playTone({
        ctx: ctx,
        startTime: t,
        duration: 0.16,
        attack: 0.004,
        gain: 0.032,
        type: 'triangle',
        freqStart: freq * 2,
        freqEnd: freq * 2,
        filterFreq: 2400
      });
    }
  }

  // Gentle warm major-9th arpeggio on All-Clear
  function playAllClear() {
    var ctx = getContext();
    if (!ctx) {
      return;
    }
    var notes = [261.63, 329.63, 392.0, 493.88, 587.33, 783.99];
    var now = ctx.currentTime + 0.006;

    for (var i = 0; i < notes.length; i++) {
      var t = now + i * 0.065;
      playTone({
        ctx: ctx,
        startTime: t,
        duration: 0.65,
        attack: 0.012,
        gain: 0.09,
        type: 'sine',
        freqStart: notes[i],
        freqEnd: notes[i],
        filterFreq: 2600
      });
      playTone({
        ctx: ctx,
        startTime: t,
        duration: 0.28,
        attack: 0.008,
        gain: 0.025,
        type: 'triangle',
        freqStart: notes[i] * 1.5,
        freqEnd: notes[i] * 1.5,
        filterFreq: 2200
      });
    }
  }

  // Calm descending minor third chime on Game Over
  function playGameOver() {
    var ctx = getContext();
    if (!ctx) {
      return;
    }
    var now = ctx.currentTime + 0.006;

    // G4 -> E4 descending minor third + soft E3 warm undertone
    playTone({
      ctx: ctx,
      startTime: now,
      duration: 0.36,
      attack: 0.01,
      gain: 0.1,
      type: 'sine',
      freqStart: 392.0,
      freqEnd: 389.0,
      filterFreq: 1600
    });

    playTone({
      ctx: ctx,
      startTime: now + 0.17,
      duration: 0.56,
      attack: 0.012,
      gain: 0.11,
      type: 'sine',
      freqStart: 329.63,
      freqEnd: 326.0,
      filterFreq: 1400
    });

    playTone({
      ctx: ctx,
      startTime: now + 0.17,
      duration: 0.52,
      attack: 0.018,
      gain: 0.045,
      type: 'triangle',
      freqStart: 164.81,
      freqEnd: 164.81,
      filterFreq: 750
    });
  }

  // Crisp warm ascending chime for correct quiz answer
  function playQuizCorrect() {
    var ctx = getContext();
    if (!ctx) {
      return;
    }
    var notes = [523.25, 659.25, 783.99, 1046.5];
    var now = ctx.currentTime + 0.005;

    for (var i = 0; i < notes.length; i++) {
      var t = now + i * 0.06;
      playTone({
        ctx: ctx,
        startTime: t,
        duration: i === notes.length - 1 ? 0.48 : 0.24,
        attack: 0.005,
        gain: 0.1,
        type: 'sine',
        freqStart: notes[i],
        freqEnd: notes[i],
        filterFreq: 3000
      });
      playTone({
        ctx: ctx,
        startTime: t,
        duration: 0.14,
        attack: 0.004,
        gain: 0.03,
        type: 'triangle',
        freqStart: notes[i] * 2,
        freqEnd: notes[i] * 2,
        filterFreq: 2500
      });
    }
  }

  // Soft muffled low wood tap for wrong quiz answer
  function playQuizWrong() {
    var ctx = getContext();
    if (!ctx) {
      return;
    }
    var now = ctx.currentTime + 0.005;

    playTone({
      ctx: ctx,
      startTime: now,
      duration: 0.11,
      attack: 0.005,
      gain: 0.11,
      type: 'triangle',
      freqStart: 175,
      freqEnd: 128,
      filterFreq: 480
    });

    playTone({
      ctx: ctx,
      startTime: now + 0.095,
      duration: 0.14,
      attack: 0.005,
      gain: 0.09,
      type: 'sine',
      freqStart: 145,
      freqEnd: 108,
      filterFreq: 420
    });
  }

  // Hopeful upward resonant sweep for Revive Blast
  function playRevive() {
    var ctx = getContext();
    if (!ctx) {
      return;
    }
    var now = ctx.currentTime + 0.006;

    // Warm upward resonant sweep
    playTone({
      ctx: ctx,
      startTime: now,
      duration: 0.48,
      attack: 0.02,
      gain: 0.105,
      type: 'sine',
      freqStart: 220,
      freqEnd: 587.33,
      filterFreq: 1900,
      filterQ: 1.8
    });

    // Hopeful ascending triad shimmer
    var chord = [261.63, 392.0, 523.25, 659.25];
    for (var i = 0; i < chord.length; i++) {
      playTone({
        ctx: ctx,
        startTime: now + 0.08 + i * 0.065,
        duration: 0.46,
        attack: 0.012,
        gain: 0.075,
        type: 'triangle',
        freqStart: chord[i],
        freqEnd: chord[i],
        filterFreq: 2400
      });
    }
  }

  global.MicroBlast.Sound = {
    isMuted: isMuted,
    setMuted: setMuted,
    toggleMute: toggleMute,
    playPickup: playPickup,
    playPlace: playPlace,
    playClear: playClear,
    playAllClear: playAllClear,
    playGameOver: playGameOver,
    playQuizCorrect: playQuizCorrect,
    playQuizWrong: playQuizWrong,
    playRevive: playRevive
  };
})(typeof window !== 'undefined' ? window : this);
