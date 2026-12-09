(function (root) {
  'use strict';

  root.MicroBlast = root.MicroBlast || {};

  var STORAGE_KEY = 'claude_micro_blast_state_v1';
  var TOUCH_GAIN_X = 1.18;
  var TOUCH_GAIN_Y = 1.32;
  var FORGIVING_SNAP_RADIUS = 1.18;
  var PICKUP_GLIDE_MS = 62;
  var HELD_GHOST_SCALE = 1.032;
  var PICKUP_OVERSHOOT_SCALE = 1.072;

  var reducedMotionQuery = (typeof root !== 'undefined' && typeof root.matchMedia === 'function')
    ? root.matchMedia('(prefers-reduced-motion: reduce)')
    : null;
  var prefersReducedMotion = reducedMotionQuery ? reducedMotionQuery.matches : false;
  if (reducedMotionQuery) {
    var onMotionPrefChange = function (ev) { prefersReducedMotion = !!ev.matches; };
    if (typeof reducedMotionQuery.addEventListener === 'function') {
      reducedMotionQuery.addEventListener('change', onMotionPrefChange);
    } else if (typeof reducedMotionQuery.addListener === 'function') {
      reducedMotionQuery.addListener(onMotionPrefChange);
    }
  }

  var TILE_HEX = {
    terracotta: '#D47353',
    ochre: '#C89941',
    sage: '#5E8768',
    slate: '#567792',
    fig: '#86637A',
    sienna: '#B45E42',
    teal: '#497A7C'
  };

  var TILE_TOP_HEX = {
    terracotta: '#E39276',
    ochre: '#DCB566',
    sage: '#7CA385',
    slate: '#7595AF',
    fig: '#A38097',
    sienna: '#CA7B61',
    teal: '#679799'
  };

  var TILE_BOT_HEX = {
    terracotta: '#A84E32',
    ochre: '#986F22',
    sage: '#3F6348',
    slate: '#39556E',
    fig: '#634358',
    sienna: '#863F28',
    teal: '#30595B'
  };

  var FIREWORK_PALETTE = ['#D47353', '#F4C86A', '#FFF4DC', '#E39276', '#5E8768', '#567792'];
  var LETTERS = ['A', 'B', 'C', 'D'];
  var numFormatter = (typeof Intl !== 'undefined' && typeof Intl.NumberFormat === 'function')
    ? new Intl.NumberFormat('en-US')
    : null;

  function formatNumber(n) {
    return numFormatter ? numFormatter.format(n) : String(n);
  }

  function triggerHaptic(pattern) {
    try {
      if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
        navigator.vibrate(pattern);
      }
    } catch (e) {
      // Ignore on unsupported browsers (e.g. iOS Safari)
    }
  }

  var noopSound = {
    unlock: function () { return false; },
    isMuted: function () { return false; },
    setMuted: function () {},
    toggleMute: function () { return false; },
    playPickup: function () {},
    playSnap: function () {},
    playClearPreview: function () {},
    playPlace: function () {},
    playCancel: function () {},
    playTrayDeal: function () {},
    playClick: function () {},
    playClear: function () {},
    playAllClear: function () {},
    playNewBest: function () {},
    playGameOver: function () {},
    playQuizCorrect: function () {},
    playQuizWrong: function () {},
    playRevive: function () {},
    playFirework: function () {}
  };

  var TILE_RGB = {
    terracotta: '212, 115, 83',
    ochre: '200, 153, 65',
    sage: '94, 135, 104',
    slate: '86, 119, 146',
    fig: '134, 99, 122',
    sienna: '180, 94, 66',
    teal: '73, 122, 124'
  };

  var Engine = null;
  var Sound = noopSound;
  var QUESTIONS = [];
  var CHAPTERS = [];
  var SCOPES = [];
  var QUESTION_MAP = {};
  var CHAPTER_MAP = {};

  var dom = {};
  var cellEls = [];
  var traySlotPools = [];
  var renderedBoard = [];
  var justPlacedNodes = [];
  var justPlacedTimer = null;

  var isCompactCached = false;
  var viewportH = 844;
  function refreshViewportFlags() {
    isCompactCached = (root.innerWidth || 800) <= 520;
    viewportH = root.innerHeight || 844;
  }

  var state = null;
  var selectedSlot = null;
  var dragState = null;
  var cachedGeo = null;
  var returnTimer = null;
  var animTimers = {};
  var saveTimer = null;
  var isAnimatingClear = false;
  var isGameOverFlow = false;
  var gameOverTimer = null;
  var toastTimer = null;
  var clearTimer = null;
  var reviveTimer = null;
  var lastQuestionId = null;
  var hadBestToBeat = false;
  var brokeRecordThisRun = false;

  var mainRafId = null;
  var lastLoopTime = 0;

  var ghostCtx = null;
  var ghostBoxCss = 0;
  var ghostDpr = 1;

  var spriteCache = {
    cellSize: 0,
    dpr: 0,
    compact: null,
    tiles: {},
    previews: {},
    willClears: {},
    shards: {},
    stars: {},
    flashTile: null,
    callouts: {},
    calloutKeys: [],
    pointDigits: {},
    pointDigitMeta: null
  };

  var fxCtx = null;
  var fxState = {
    preview: {
      active: false,
      color: '',
      cells: [],
      clearCells: []
    },
    previewDirty: false,
    lastPulseTime: 0,
    clearingTiles: [],
    particles: [],
    rings: [],
    beams: [],
    rockets: [],
    callouts: [],
    flashAlpha: 0,
    flashColor: '#FFF6E2',
    borderFlashAlpha: 0,
    borderFlashColor: '#D47353',
    lastShakeX: NaN,
    lastShakeY: NaN,
    shake: {
      active: false,
      age: 0,
      duration: 0,
      amp: 0,
      kickX: 0,
      kickY: 0,
      freq: 34,
      decay: 10,
      phaseX: 0.4,
      phaseY: 1.9
    },
    width: 0,
    height: 0,
    padX: 56,
    padY: 56,
    dpr: 1
  };

  var currentQuiz = null; // { question, shuffledOrder, correctDisplayIdx, answered, isPractice }

  var scoreTween = {
    active: false,
    el: null,
    current: 0,
    target: 0,
    displayed: -1,
    startVal: 0,
    diff: 0,
    duration: 0,
    startTime: 0,
    lastDomUpdate: 0
  };
  var bestTween = {
    active: false,
    el: null,
    current: 0,
    target: 0,
    displayed: -1,
    startVal: 0,
    diff: 0,
    duration: 0,
    startTime: 0,
    lastDomUpdate: 0
  };
  var comboPillRefs = {
    built: false,
    labelEl: null,
    pip1El: null,
    pip2El: null,
    lastText: '',
    lastPillCls: '',
    lastPip1Cls: '',
    lastPip2Cls: ''
  };

  // ---------- Utilities ----------

  function safeStorageGet(key) {
    try {
      if (root.localStorage) {
        return root.localStorage.getItem(key);
      }
    } catch (e) {
      // Ignore storage errors
    }
    return null;
  }

  function safeStorageSet(key, value) {
    try {
      if (root.localStorage) {
        root.localStorage.setItem(key, value);
      }
    } catch (e) {
      // Ignore storage errors
    }
  }

  function shuffleArray(arr) {
    var out = arr.slice();
    for (var i = out.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = out[i];
      out[i] = out[j];
      out[j] = tmp;
    }
    return out;
  }

  function getAllChapterIds() {
    return CHAPTERS.map(function (c) { return c.id; });
  }

  function createEmptyStats() {
    return {
      answered: 0,
      correct: 0,
      streak: 0,
      bestStreak: 0,
      byChapter: {}
    };
  }

  function createFreshState(preserveMeta) {
    var emptyBoard = Engine.createEmptyBoard();
    var initialTray = Engine.generateTray(emptyBoard, 0);
    var prev = preserveMeta && state ? state : null;

    var defaultTheme = 'light';
    if (prev && (prev.theme === 'light' || prev.theme === 'dark')) {
      defaultTheme = prev.theme;
    }

    var defaultLang = (prev && (prev.langMode === 'both' || prev.langMode === 'vi' || prev.langMode === 'en'))
      ? prev.langMode
      : 'both';

    var activeChapters = (prev && Array.isArray(prev.activeChapters) && prev.activeChapters.length > 0)
      ? prev.activeChapters.slice()
      : getAllChapterIds();

    return {
      board: emptyBoard,
      tray: initialTray,
      score: 0,
      bestScore: prev ? (Number(prev.bestScore) || 0) : 0,
      combo: 0,
      movesSinceClear: 0,
      revivesUsed: 0,
      theme: defaultTheme,
      langMode: defaultLang,
      activeChapters: activeChapters,
      queue: prev && Array.isArray(prev.queue) ? prev.queue.slice() : [],
      stats: prev && prev.stats ? prev.stats : createEmptyStats(),
      mistakes: prev && Array.isArray(prev.mistakes) ? prev.mistakes.slice() : []
    };
  }

  function isValidBoard(board) {
    if (!Array.isArray(board) || board.length !== Engine.BOARD_SIZE) return false;
    for (var r = 0; r < Engine.BOARD_SIZE; r++) {
      if (!Array.isArray(board[r]) || board[r].length !== Engine.BOARD_SIZE) return false;
      for (var c = 0; c < Engine.BOARD_SIZE; c++) {
        var val = board[r][c];
        if (val !== null && typeof val !== 'string') return false;
      }
    }
    return true;
  }

  function isValidPiece(p) {
    if (p === null) return true;
    if (!p || typeof p !== 'object') return false;
    if (!Array.isArray(p.cells) || p.cells.length === 0) return false;
    if (typeof p.rows !== 'number' || typeof p.cols !== 'number') return false;
    if (typeof p.color !== 'string') return false;
    return true;
  }

  function isValidTray(tray) {
    if (!Array.isArray(tray) || tray.length !== 3) return false;
    var hasAtLeastOne = false;
    for (var i = 0; i < 3; i++) {
      if (!isValidPiece(tray[i])) return false;
      if (tray[i] !== null) hasAtLeastOne = true;
    }
    return hasAtLeastOne;
  }

  function loadState() {
    var fresh = createFreshState(false);
    var raw = safeStorageGet(STORAGE_KEY);
    if (!raw) return fresh;

    try {
      var parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object') return fresh;

      if (isValidBoard(parsed.board)) fresh.board = parsed.board;
      if (isValidTray(parsed.tray)) {
        fresh.tray = parsed.tray;
      } else {
        fresh.tray = Engine.generateTray(fresh.board, Number(parsed.score) || 0);
      }

      if (typeof parsed.score === 'number' && parsed.score >= 0) fresh.score = parsed.score;
      if (typeof parsed.bestScore === 'number' && parsed.bestScore >= 0) {
        fresh.bestScore = Math.max(parsed.bestScore, fresh.score);
      }
      if (typeof parsed.combo === 'number' && parsed.combo >= 0) fresh.combo = parsed.combo;
      if (typeof parsed.movesSinceClear === 'number' && parsed.movesSinceClear >= 0) {
        fresh.movesSinceClear = parsed.movesSinceClear;
      }
      if (typeof parsed.revivesUsed === 'number' && parsed.revivesUsed >= 0) {
        fresh.revivesUsed = parsed.revivesUsed;
      }
      if (parsed.theme === 'dark' || parsed.theme === 'light') {
        fresh.theme = parsed.theme;
      }
      if (parsed.langMode === 'both' || parsed.langMode === 'vi' || parsed.langMode === 'en') {
        fresh.langMode = parsed.langMode;
      }

      if (Array.isArray(parsed.activeChapters)) {
        var validCh = parsed.activeChapters.filter(function (id) { return !!CHAPTER_MAP[id]; });
        if (validCh.length > 0) fresh.activeChapters = validCh;
      }

      if (Array.isArray(parsed.queue)) {
        fresh.queue = parsed.queue.filter(function (qid) { return !!QUESTION_MAP[qid]; });
      }

      if (parsed.stats && typeof parsed.stats === 'object') {
        fresh.stats = {
          answered: Number(parsed.stats.answered) || 0,
          correct: Number(parsed.stats.correct) || 0,
          streak: Number(parsed.stats.streak) || 0,
          bestStreak: Number(parsed.stats.bestStreak) || 0,
          byChapter: (parsed.stats.byChapter && typeof parsed.stats.byChapter === 'object')
            ? parsed.stats.byChapter
            : {}
        };
      }

      if (Array.isArray(parsed.mistakes)) {
        fresh.mistakes = parsed.mistakes.filter(function (m) {
          return m && typeof m.questionId === 'string' && !!QUESTION_MAP[m.questionId];
        });
      }
    } catch (e) {
      return fresh;
    }

    return fresh;
  }

  function flushSave() {
    if (saveTimer) {
      clearTimeout(saveTimer);
      saveTimer = null;
    }
    if (!state) return;
    try {
      safeStorageSet(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      // Ignore serialization errors
    }
  }

  function saveState() {
    flushSave();
  }

  function scheduleSave() {
    if (!state) return;
    if (saveTimer) clearTimeout(saveTimer);
    saveTimer = setTimeout(function () {
      saveTimer = null;
      flushSave();
    }, 950);
  }

  function restartCssAnim(el, cls, timerKey, durationMs) {
    if (!el) return;
    if (animTimers[timerKey]) {
      clearTimeout(animTimers[timerKey]);
      animTimers[timerKey] = null;
    }
    el.classList.remove(cls);
    var nextFrame = typeof root.requestAnimationFrame === 'function'
      ? root.requestAnimationFrame
      : function (fn) { return setTimeout(fn, 16); };
    nextFrame(function () {
      nextFrame(function () {
        if (!el) return;
        el.classList.add(cls);
        if (durationMs > 0) {
          animTimers[timerKey] = setTimeout(function () {
            animTimers[timerKey] = null;
            el.classList.remove(cls);
          }, durationMs);
        }
      });
    });
  }

  // ---------- DOM Cache ----------

  function cacheDOM() {
    dom.html = document.documentElement;
    dom.themeColorMeta = document.querySelector('meta[name="theme-color"]');

    dom.btnScope = document.getElementById('btn-scope');
    dom.scopeBadge = document.getElementById('scope-badge');
    dom.btnJournal = document.getElementById('btn-journal');
    dom.journalCount = document.getElementById('journal-count');
    dom.btnSound = document.getElementById('btn-sound');
    dom.btnTheme = document.getElementById('btn-theme');
    dom.btnRestart = document.getElementById('btn-restart');

    dom.scoreValue = document.getElementById('score-value');
    dom.bestValue = document.getElementById('best-value');
    dom.bestPill = document.querySelector('.bb-best-pill');
    dom.comboPill = document.getElementById('combo-pill');
    dom.quizAccuracyBtn = document.getElementById('quiz-accuracy-btn');

    dom.boardContainer = document.getElementById('board-container');
    dom.gameBoard = document.getElementById('game-board');
    dom.fxLayer = document.getElementById('fx-layer');
    dom.fxCanvas = document.getElementById('fx-canvas');
    dom.boardToast = document.getElementById('board-toast');

    dom.trayDock = document.getElementById('tray-dock');
    dom.pieceTray = document.getElementById('piece-tray');
    dom.traySlots = [
      document.getElementById('tray-slot-0'),
      document.getElementById('tray-slot-1'),
      document.getElementById('tray-slot-2')
    ];

    dom.dragGhost = document.getElementById('drag-ghost');
    dom.dragGhostCanvas = document.getElementById('drag-ghost-canvas');

    // Quiz Modal
    dom.quizModal = document.getElementById('quiz-modal');
    dom.quizCard = document.getElementById('quiz-card');
    dom.quizStatusKicker = document.getElementById('quiz-status-kicker');
    dom.quizRunSummary = document.getElementById('quiz-run-summary');
    dom.langButtons = Array.prototype.slice.call(
      document.querySelectorAll('.lang-segmented [data-lang]')
    );
    dom.quizChapterBadge = document.getElementById('quiz-chapter-badge');
    dom.quizTopicTag = document.getElementById('quiz-topic-tag');
    dom.quizStemVi = document.getElementById('quiz-stem-vi');
    dom.quizStemEn = document.getElementById('quiz-stem-en');
    dom.quizOptionsWrap = document.getElementById('quiz-options');
    dom.quizOptionBtns = Array.prototype.slice.call(
      document.querySelectorAll('#quiz-options .quiz-option')
    );
    dom.quizFeedback = document.getElementById('quiz-feedback');
    dom.quizVerdict = document.getElementById('quiz-verdict');
    dom.quizExpVi = document.getElementById('quiz-exp-vi');
    dom.quizExpEn = document.getElementById('quiz-exp-en');
    dom.quizActions = document.getElementById('quiz-actions');
    dom.btnQuizRevive = document.getElementById('btn-quiz-revive');
    dom.btnQuizPractice = document.getElementById('btn-quiz-practice');
    dom.btnQuizNewGame = document.getElementById('btn-quiz-newgame');

    // Scope Modal
    dom.scopeModal = document.getElementById('scope-modal');
    dom.scopePresets = document.getElementById('scope-presets');
    dom.scopeChapters = document.getElementById('scope-chapters');
    dom.scopeQuestionCount = document.getElementById('scope-question-count');
    dom.btnScopeClose = document.getElementById('btn-scope-close');

    // Study Journal Drawer
    dom.journalDrawer = document.getElementById('journal-drawer');
    dom.btnJournalClose = document.getElementById('btn-journal-close');
    dom.statAnswered = document.getElementById('stat-answered');
    dom.statAccuracy = document.getElementById('stat-accuracy');
    dom.statStreak = document.getElementById('stat-streak');
    dom.journalChapters = document.getElementById('journal-chapters');
    dom.journalMistakes = document.getElementById('journal-mistakes');
    dom.btnResetStats = document.getElementById('btn-reset-stats');
  }

  // ---------- Theme & Sound UI ----------

  function applyTheme(theme) {
    var dark = theme === 'dark';
    if (dark) {
      dom.html.setAttribute('data-theme', 'dark');
    } else {
      dom.html.removeAttribute('data-theme');
    }
    if (dom.themeColorMeta) {
      dom.themeColorMeta.setAttribute('content', dark ? '#1F1E1C' : '#FAF9F5');
    }
    if (dom.btnTheme) {
      dom.btnTheme.setAttribute('aria-pressed', dark ? 'true' : 'false');
    }
  }

  function applySoundUI() {
    var muted = Sound.isMuted();
    if (dom.btnSound) {
      dom.btnSound.setAttribute('aria-pressed', muted ? 'true' : 'false');
      dom.btnSound.classList.toggle('is-muted', muted);
    }
  }

  function applyLangMode(langMode) {
    state.langMode = langMode;
    if (dom.quizCard) {
      dom.quizCard.setAttribute('data-lang-mode', langMode);
    }
    for (var i = 0; i < dom.langButtons.length; i++) {
      var btn = dom.langButtons[i];
      var active = btn.getAttribute('data-lang') === langMode;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    }
  }

  // ---------- Number Tweening & Zero-HTML Combo HUD ----------

  function tweenNumber(tweenObj, el, nextVal, immediate) {
    if (!el) return;
    tweenObj.el = el;
    var target = Math.max(0, Math.round(nextVal));
    if (immediate || target === tweenObj.current) {
      tweenObj.active = false;
      tweenObj.current = target;
      tweenObj.target = target;
      if (tweenObj.displayed !== target) {
        tweenObj.displayed = target;
        el.textContent = formatNumber(target);
      }
      return;
    }

    tweenObj.startVal = tweenObj.current;
    tweenObj.diff = target - tweenObj.startVal;
    tweenObj.duration = Math.min(280, Math.max(100, Math.abs(tweenObj.diff) * 4));
    tweenObj.startTime = (typeof performance !== 'undefined' && performance.now) ? performance.now() : Date.now();
    tweenObj.lastDomUpdate = 0;
    tweenObj.target = target;
    tweenObj.active = true;
    ensureMainLoop();
  }

  function stepNumberTween(tw, now) {
    if (!tw || !tw.active || !tw.el) return false;
    var t = Math.min(1, (now - tw.startTime) / tw.duration);
    if (t >= 1) {
      tw.active = false;
      tw.current = tw.target;
      if (tw.displayed !== tw.target) {
        tw.displayed = tw.target;
        tw.el.textContent = formatNumber(tw.target);
      }
      return false;
    }
    var eased = 1 - Math.pow(1 - t, 3);
    var val = Math.round(tw.startVal + tw.diff * eased);
    tw.current = val;
    if (val !== tw.displayed && (now - tw.lastDomUpdate >= 80)) {
      tw.displayed = val;
      tw.lastDomUpdate = now;
      tw.el.textContent = formatNumber(val);
    }
    return true;
  }

  function initComboPillDOM() {
    if (!dom.comboPill || comboPillRefs.built) return;
    dom.comboPill.innerHTML = '';
    var labelEl = document.createElement('span');
    var pipsEl = document.createElement('span');
    pipsEl.className = 'combo-pips';
    pipsEl.setAttribute('aria-hidden', 'true');
    var pip1El = document.createElement('span');
    pip1El.className = 'combo-pip';
    var pip2El = document.createElement('span');
    pip2El.className = 'combo-pip';
    pipsEl.appendChild(pip1El);
    pipsEl.appendChild(pip2El);
    dom.comboPill.appendChild(labelEl);
    dom.comboPill.appendChild(pipsEl);

    comboPillRefs.built = true;
    comboPillRefs.labelEl = labelEl;
    comboPillRefs.pip1El = pip1El;
    comboPillRefs.pip2El = pip2El;
  }

  function updateScoreUI(immediate) {
    var scoreDelta = !immediate ? (state.score - scoreTween.target) : 0;
    tweenNumber(scoreTween, dom.scoreValue, state.score, immediate);
    tweenNumber(bestTween, dom.bestValue, state.bestScore, immediate);

    if (scoreDelta > 0 && dom.scoreValue) {
      if (scoreDelta >= 20) {
        dom.scoreValue.classList.remove('is-score-pop');
        restartCssAnim(dom.scoreValue, 'is-score-big', 'scorePop', 350);
      } else {
        dom.scoreValue.classList.remove('is-score-big');
        restartCssAnim(dom.scoreValue, 'is-score-pop', 'scorePop', 220);
      }
    }

    if (dom.comboPill) {
      if (!comboPillRefs.built) {
        initComboPillDOM();
      }
      if (state.combo > 0) {
        var movesUsed = Math.min(2, Math.max(0, Number(state.movesSinceClear) || 0));
        var remMoves = 2 - movesUsed;
        var labelText = state.combo >= 3 ? ('COMBO ×' + state.combo + ' ★') : ('COMBO ×' + state.combo);
        var pip1Cls = remMoves >= 1 ? (movesUsed === 2 ? 'combo-pip is-warning' : 'combo-pip is-lit') : 'combo-pip';
        var pip2Cls = remMoves >= 2 ? 'combo-pip is-lit' : (movesUsed === 2 ? 'combo-pip is-warning' : 'combo-pip');

        if (comboPillRefs.lastText !== labelText) {
          comboPillRefs.lastText = labelText;
          comboPillRefs.labelEl.textContent = labelText;
        }
        if (comboPillRefs.lastPip1Cls !== pip1Cls) {
          comboPillRefs.lastPip1Cls = pip1Cls;
          comboPillRefs.pip1El.className = pip1Cls;
        }
        if (comboPillRefs.lastPip2Cls !== pip2Cls) {
          comboPillRefs.lastPip2Cls = pip2Cls;
          comboPillRefs.pip2El.className = pip2Cls;
        }

        var nextPillCls = 'combo-pill';
        if (state.combo === 2) nextPillCls += ' is-hot';
        else if (state.combo >= 3) nextPillCls += ' is-blazing';
        if (movesUsed >= 2) nextPillCls += ' is-expiring';
        if (comboPillRefs.lastPillCls !== nextPillCls) {
          comboPillRefs.lastPillCls = nextPillCls;
          dom.comboPill.className = nextPillCls;
        }
      } else {
        if (comboPillRefs.lastPillCls !== 'combo-pill is-hidden') {
          comboPillRefs.lastPillCls = 'combo-pill is-hidden';
          dom.comboPill.className = 'combo-pill is-hidden';
        }
      }
    }

  }

  function updateAccuracyAndBadges() {
    var answered = state.stats.answered || 0;
    var correct = state.stats.correct || 0;
    var pctText = answered > 0 ? Math.round((correct / answered) * 100) + '%' : '—%';

    if (dom.quizAccuracyBtn) {
      var txtEl = dom.quizAccuracyBtn.querySelector('.accuracy-text');
      if (txtEl) {
        txtEl.textContent = 'Vi mô · ' + pctText;
      } else {
        dom.quizAccuracyBtn.textContent = 'Vi mô · ' + pctText;
      }
    }

    if (dom.journalCount) {
      var mCount = state.mistakes.length;
      dom.journalCount.textContent = String(mCount);
      dom.journalCount.classList.toggle('has-mistakes', mCount > 0);
    }

    updateScopeBadge();
  }

  function updateScopeBadge() {
    if (!dom.scopeBadge) return;
    var active = state.activeChapters;
    var allIds = getAllChapterIds();

    if (active.length === allIds.length) {
      dom.scopeBadge.textContent = 'Ch. 1–14';
      return;
    }

    // Check matching preset
    for (var i = 0; i < SCOPES.length; i++) {
      var sc = SCOPES[i];
      if (sc.chapterIds.length === active.length) {
        var match = true;
        for (var j = 0; j < sc.chapterIds.length; j++) {
          if (active.indexOf(sc.chapterIds[j]) === -1) {
            match = false;
            break;
          }
        }
        if (match) {
          if (sc.id === 'ch1_5') { dom.scopeBadge.textContent = 'Ch. 1–5'; return; }
          if (sc.id === 'ch6_11') { dom.scopeBadge.textContent = 'Ch. 6–11'; return; }
          if (sc.id === 'ch13_14') { dom.scopeBadge.textContent = 'Ch. 13–14'; return; }
        }
      }
    }

    if (active.length === 1 && CHAPTER_MAP[active[0]]) {
      dom.scopeBadge.textContent = CHAPTER_MAP[active[0]].shortCode;
    } else {
      dom.scopeBadge.textContent = active.length + ' chương';
    }
  }

  // ---------- Board DOM & Rendering ----------

  function initBoardDOM() {
    dom.gameBoard.innerHTML = '';
    cellEls = [];
    renderedBoard = [];
    for (var r = 0; r < Engine.BOARD_SIZE; r++) {
      var rowArr = [];
      var trackArr = [];
      for (var c = 0; c < Engine.BOARD_SIZE; c++) {
        var cell = document.createElement('div');
        cell.className = 'board-cell';
        cell.setAttribute('data-row', String(r));
        cell.setAttribute('data-col', String(c));
        cell.setAttribute('role', 'gridcell');
        dom.gameBoard.appendChild(cell);
        rowArr.push(cell);
        trackArr.push(null);
      }
      cellEls.push(rowArr);
      renderedBoard.push(trackArr);
    }
  }

  function clearAllColorClasses(el) {
    for (var i = 0; i < Engine.COLORS.length; i++) {
      el.classList.remove('tile-' + Engine.COLORS[i]);
      el.classList.remove('preview-' + Engine.COLORS[i]);
    }
  }

  function renderBoard(forceAll) {
    for (var r = 0; r < Engine.BOARD_SIZE; r++) {
      for (var c = 0; c < Engine.BOARD_SIZE; c++) {
        var cell = cellEls[r][c];
        var color = state.board[r][c] || null;
        var prevColor = renderedBoard[r][c];
        var needsReset = forceAll ||
          prevColor !== color ||
          cell.classList.contains('is-clearing') ||
          cell.classList.contains('is-revive-blast');

        if (needsReset) {
          cell.className = color ? ('board-cell is-filled tile-' + color) : 'board-cell';
          renderedBoard[r][c] = color;
        }
      }
    }
    clearPreview();
  }

  function clearPreview() {
    if (!fxState.preview.active && fxState.preview.cells.length === 0 && fxState.preview.clearCells.length === 0) {
      return;
    }
    fxState.preview.active = false;
    fxState.preview.color = '';
    fxState.preview.cells = [];
    fxState.preview.clearCells = [];
    fxState.previewDirty = true;
    ensureMainLoop();
  }

  function applyPreview(piece, row, col) {
    if (!piece) {
      clearPreview();
      return null;
    }

    var prev = Engine.previewPlacement(state.board, piece, row, col);
    if (!prev.valid) {
      clearPreview();
      return null;
    }

    fxState.preview.active = true;
    fxState.preview.color = piece.color;
    fxState.preview.cells = prev.cells;
    fxState.preview.clearCells = prev.clearCells;
    fxState.previewDirty = true;
    ensureMainLoop();

    return prev;
  }

  // ---------- Tray Rendering (Pooled Zero-GC DOM) ----------

  function initTrayDOMPool() {
    traySlotPools = [];
    for (var i = 0; i < 3; i++) {
      var slotEl = dom.traySlots[i];
      if (!slotEl) {
        traySlotPools.push(null);
        continue;
      }
      slotEl.innerHTML = '';
      var grid = document.createElement('div');
      grid.className = 'tray-piece';
      var tiles = [];
      for (var k = 0; k < 9; k++) {
        var tile = document.createElement('div');
        tile.className = 'mini-tile';
        tile.hidden = true;
        grid.appendChild(tile);
        tiles.push(tile);
      }
      slotEl.appendChild(grid);
      traySlotPools.push({ grid: grid, tiles: tiles });
    }
  }

  function renderTray() {
    if (traySlotPools.length < 3) {
      initTrayDOMPool();
    }

    for (var i = 0; i < 3; i++) {
      var slotEl = dom.traySlots[i];
      var pool = traySlotPools[i];
      if (!slotEl) continue;

      var piece = state.tray[i];
      slotEl.classList.remove('is-blocked', 'is-selected', 'is-empty', 'is-dragging-source');

      if (!piece) {
        slotEl.classList.add('is-empty');
        slotEl.setAttribute('aria-disabled', 'true');
        if (pool) {
          for (var e = 0; e < pool.tiles.length; e++) {
            pool.tiles[e].hidden = true;
          }
        }
        continue;
      }

      var playable = Engine.hasValidPlacement(state.board, piece);
      if (!playable) {
        slotEl.classList.add('is-blocked');
        slotEl.setAttribute('aria-disabled', 'true');
        if (selectedSlot === i) selectedSlot = null;
      } else {
        slotEl.setAttribute('aria-disabled', 'false');
      }

      if (selectedSlot === i && playable) {
        slotEl.classList.add('is-selected');
      }

      if (!pool) continue;
      var grid = pool.grid;
      var maxDim = Math.max(piece.rows, piece.cols);
      if (maxDim >= 5) {
        grid.style.setProperty('--tile-size', 'calc(var(--mini-tile-size) * 0.76)');
      } else if (maxDim === 4) {
        grid.style.setProperty('--tile-size', 'calc(var(--mini-tile-size) * 0.88)');
      } else {
        grid.style.removeProperty('--tile-size');
      }
      grid.style.gridTemplateColumns = 'repeat(' + piece.cols + ', var(--tile-size, var(--mini-tile-size)))';
      grid.style.gridTemplateRows = 'repeat(' + piece.rows + ', var(--tile-size, var(--mini-tile-size)))';

      var tileCls = 'mini-tile tile-' + piece.color;
      var cells = piece.cells;
      for (var k = 0; k < pool.tiles.length; k++) {
        var tile = pool.tiles[k];
        if (k < cells.length) {
          tile.className = tileCls;
          tile.style.gridRow = String(cells[k][0] + 1);
          tile.style.gridColumn = String(cells[k][1] + 1);
          tile.hidden = false;
        } else {
          tile.hidden = true;
        }
      }
    }
  }

  // ---------- Geometry Cache, Offscreen Sprites & Single-VSync 120fps Engine ----------

  function invalidateBoardGeometry() {
    cachedGeo = null;
  }

  function makeOffscreenCanvas(pxW, pxH) {
    var c = document.createElement('canvas');
    c.width = Math.max(1, pxW);
    c.height = Math.max(1, pxH);
    return c;
  }

  function buildTileSprites(cellSize, dpr) {
    if (!cellSize || cellSize <= 1 || !Engine || !Array.isArray(Engine.COLORS)) return;
    if (Math.abs(cellSize - spriteCache.cellSize) <= 0.4 && dpr === spriteCache.dpr && spriteCache.flashTile) {
      return;
    }

    spriteCache.cellSize = cellSize;
    spriteCache.dpr = dpr;
    spriteCache.tiles = {};
    spriteCache.previews = {};
    spriteCache.willClears = {};
    spriteCache.shards = {};
    spriteCache.stars = {};

    var tilePx = Math.max(4, Math.round(cellSize * dpr));
    var cornerRad = isCompactCached ? 5.5 : 7.0;

    for (var i = 0; i < Engine.COLORS.length; i++) {
      var col = Engine.COLORS[i];
      var hex = TILE_HEX[col] || '#D47353';
      var topHex = TILE_TOP_HEX[col] || '#E39276';
      var botHex = TILE_BOT_HEX[col] || '#A84E32';
      var rgb = TILE_RGB[col] || '212, 115, 83';

      // 1. Solid 3D beveled tile sprite (used by drag ghost + clearing tiles + particles)
      var tc = makeOffscreenCanvas(tilePx, tilePx);
      var tctx = tc.getContext('2d');
      tctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      drawBeveledRoundedTile(tctx, 0, 0, cellSize, hex, topHex, botHex, cornerRad, 0);
      spriteCache.tiles[col] = tc;

      // 2. Translucent placement preview sprite
      var pc = makeOffscreenCanvas(tilePx, tilePx);
      var pctx = pc.getContext('2d');
      pctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      drawRoundRectPath(pctx, 1, 1, cellSize - 2, cellSize - 2, cornerRad);
      pctx.fillStyle = 'rgba(' + rgb + ', 0.34)';
      pctx.fill();
      pctx.lineWidth = 2;
      pctx.strokeStyle = 'rgba(' + rgb + ', 0.84)';
      pctx.stroke();
      spriteCache.previews[col] = pc;

      // 3. Bright "will-clear" telegraph sprite
      var wc = makeOffscreenCanvas(tilePx, tilePx);
      var wctx = wc.getContext('2d');
      wctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      drawBeveledRoundedTile(wctx, 0, 0, cellSize, 'rgba(' + rgb + ', 0.88)', 'rgba(255, 252, 244, 0.5)', botHex, cornerRad, 0);
      drawRoundRectPath(wctx, 1, 1, cellSize - 2, cellSize - 2, Math.max(1.5, cornerRad - 0.5));
      wctx.lineWidth = 2;
      wctx.strokeStyle = 'rgba(255, 252, 244, 0.94)';
      wctx.stroke();
      spriteCache.willClears[col] = wc;

      // 4. Rounded stoneware shard sprite
      var shardPx = Math.max(4, Math.round(10 * dpr));
      var sc = makeOffscreenCanvas(shardPx, shardPx);
      var sctx = sc.getContext('2d');
      sctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      drawRoundRectPath(sctx, 1, 1, 8, 8, 2.2);
      sctx.fillStyle = hex;
      sctx.fill();
      spriteCache.shards[col] = sc;
    }

    // Also cache bright ochre topHex / #F4C86A / #FFF4DC shards by hex for fast lookup
    var extraShards = ['#F4C86A', '#FFF4DC'];
    for (var es = 0; es < extraShards.length; es++) {
      var eHex = extraShards[es];
      var ePx = Math.max(4, Math.round(10 * dpr));
      var ec = makeOffscreenCanvas(ePx, ePx);
      var ectx = ec.getContext('2d');
      ectx.setTransform(dpr, 0, 0, dpr, 0, 0);
      drawRoundRectPath(ectx, 1, 1, 8, 8, 2.2);
      ectx.fillStyle = eHex;
      ectx.fill();
      spriteCache.shards[eHex] = ec;
    }

    // 5. Warm cream flash overlay tile sprite
    var fc = makeOffscreenCanvas(tilePx, tilePx);
    var fctx = fc.getContext('2d');
    fctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    drawRoundRectPath(fctx, 0, 0, cellSize, cellSize, cornerRad);
    fctx.fillStyle = '#FFF6E4';
    fctx.fill();
    spriteCache.flashTile = fc;

    // 6. Pre-rendered 4-point twinkling star sprites
    var starColors = ['#F4C86A', '#FFF4DC', '#D47353', '#E39276', '#5E8768', '#567792'];
    var starPx = Math.max(8, Math.round(16 * dpr));
    for (var si = 0; si < starColors.length; si++) {
      var sCol = starColors[si];
      var stc = makeOffscreenCanvas(starPx, starPx);
      var stctx = stc.getContext('2d');
      stctx.setTransform(dpr, 0, 0, dpr, 8 * dpr, 8 * dpr);
      stctx.fillStyle = sCol;
      drawFourPointStarPath(stctx, 6.5);
      spriteCache.stars[sCol] = stc;
    }
  }

  function clearCalloutSpriteCache() {
    spriteCache.callouts = {};
    spriteCache.calloutKeys.length = 0;
    spriteCache.pointDigits = {};
    spriteCache.pointDigitMeta = null;
  }

  function getOrCreateCalloutSprite(text, variant, layerW, dpr) {
    var compact = isCompactCached;
    var key = (variant || 'points') + '|' + text + '|' + (compact ? 'c' : 'd');
    var cached = spriteCache.callouts[key];
    if (cached) return cached;

    var fontSize = compact ? 20 : 23;
    var fontFamily = '"JetBrains Mono", ui-monospace, monospace';
    var fontWeight = '800';
    var strokeW = 4.6;
    var strokeColor = '#1F1E1D';
    var gradTop = '#FFFDF8';
    var gradMid = '#F8E3B8';
    var gradBot = '#E8A872';
    var shadowOffset = 2.6;
    var peakScale = 1.24;
    var life = 0.82;
    var risePx = compact ? 38 : 46;
    var slant = 0;
    var tiltRange = 4.4;

    if (variant === 'multi') {
      fontSize = compact ? 25 : 29;
      fontFamily = '"Be Vietnam Pro", sans-serif';
      fontWeight = '700';
      strokeW = 5.6;
      strokeColor = '#281B16';
      gradTop = '#FFF5C4';
      gradMid = '#F4BD58';
      gradBot = '#D96D49';
      shadowOffset = 3.2;
      peakScale = 1.3;
      life = 1.0;
      risePx = compact ? 42 : 52;
      slant = -0.1;
      tiltRange = 6.5;
    } else if (variant === 'combo') {
      fontSize = compact ? 22 : 25;
      fontFamily = '"Be Vietnam Pro", sans-serif';
      fontWeight = '700';
      strokeW = 5.0;
      strokeColor = '#231A16';
      gradTop = '#FFF6D4';
      gradMid = '#F6C95E';
      gradBot = '#E2814C';
      shadowOffset = 2.8;
      peakScale = 1.28;
      life = 0.96;
      risePx = compact ? 40 : 48;
      slant = -0.07;
      tiltRange = 3.8;
    } else if (variant === 'perfect') {
      fontSize = compact ? 24 : 28;
      fontFamily = '"Be Vietnam Pro", sans-serif';
      fontWeight = '700';
      strokeW = 5.6;
      strokeColor = '#251814';
      gradTop = '#FFFFFF';
      gradMid = '#FFE17A';
      gradBot = '#E27A4E';
      shadowOffset = 3.2;
      peakScale = 1.34;
      life = 1.18;
      risePx = compact ? 46 : 56;
      slant = -0.08;
      tiltRange = 0;
    }

    var fontStr = fontWeight + ' ' + fontSize + 'px ' + fontFamily;
    var probeCtx = fxCtx;
    probeCtx.font = fontStr;
    var rawTextW = Math.ceil(probeCtx.measureText(text).width);
    var maxSafeW = (layerW || 380) - 14;
    if (rawTextW * peakScale > maxSafeW && rawTextW > 0) {
      var fitRatio = maxSafeW / (rawTextW * peakScale);
      fontSize = Math.max(14, Math.floor(fontSize * fitRatio));
      fontStr = fontWeight + ' ' + fontSize + 'px ' + fontFamily;
      probeCtx.font = fontStr;
      rawTextW = Math.min(Math.ceil(maxSafeW / peakScale), Math.ceil(probeCtx.measureText(text).width));
    }

    var padX = Math.ceil(strokeW + 10);
    var padY = Math.ceil(strokeW + shadowOffset + 8);
    var cssW = Math.max(24, rawTextW + padX * 2);
    var cssH = Math.max(24, Math.ceil(fontSize * 1.38) + padY * 2);
    var sDpr = Math.min(2, dpr || 1.5);

    var offscreen = makeOffscreenCanvas(Math.round(cssW * sDpr), Math.round(cssH * sDpr));
    var cctx = offscreen.getContext('2d');
    cctx.setTransform(sDpr, 0, 0, sDpr, cssW * 0.5 * sDpr, cssH * 0.5 * sDpr);
    cctx.textAlign = 'center';
    cctx.textBaseline = 'middle';
    cctx.lineJoin = 'round';
    cctx.miterLimit = 2;
    cctx.font = fontStr;

    if (shadowOffset > 0) {
      cctx.fillStyle = 'rgba(20, 15, 12, 0.44)';
      cctx.fillText(text, 0, shadowOffset);
    }

    cctx.lineWidth = strokeW;
    cctx.strokeStyle = strokeColor;
    cctx.strokeText(text, 0, 0);

    var grad = cctx.createLinearGradient(0, -fontSize * 0.55, 0, fontSize * 0.55);
    grad.addColorStop(0, gradTop);
    grad.addColorStop(0.55, gradMid);
    grad.addColorStop(1, gradBot);
    cctx.fillStyle = grad;
    cctx.fillText(text, 0, 0);

    var entry = {
      canvas: offscreen,
      cssW: cssW,
      cssH: cssH,
      halfScaledW: rawTextW * peakScale * 0.5,
      peakScale: peakScale,
      risePx: risePx,
      life: life,
      slant: slant,
      tiltRange: tiltRange
    };

    spriteCache.callouts[key] = entry;
    spriteCache.calloutKeys.push(key);
    if (spriteCache.calloutKeys.length > 36) {
      var oldest = spriteCache.calloutKeys.shift();
      delete spriteCache.callouts[oldest];
    }
    return entry;
  }

  function buildPointDigitSprites(dpr) {
    if (!fxCtx) return;
    var compact = isCompactCached;
    var fontSize = compact ? 20 : 23;
    var fontStr = '800 ' + fontSize + 'px "JetBrains Mono", ui-monospace, monospace';
    var strokeW = 4.6;
    var strokeColor = '#1F1E1D';
    var gradTop = '#FFFDF8';
    var gradMid = '#F8E3B8';
    var gradBot = '#E8A872';
    var shadowOffset = 2.6;
    var padX = Math.ceil(strokeW + 4);
    var padY = Math.ceil(strokeW + shadowOffset + 6);
    var cssH = Math.max(24, Math.ceil(fontSize * 1.38) + padY * 2);
    var sDpr = Math.min(2, dpr || (compact ? 1.25 : 1.5));

    fxCtx.font = fontStr;
    spriteCache.pointDigits = {};
    var chars = ['+', '0', '1', '2', '3', '4', '5', '6', '7', '8', '9'];
    for (var i = 0; i < chars.length; i++) {
      var ch = chars[i];
      var adv = Math.max(8, fxCtx.measureText(ch).width);
      var cssW = Math.max(16, Math.ceil(adv + padX * 2));
      var off = makeOffscreenCanvas(Math.round(cssW * sDpr), Math.round(cssH * sDpr));
      var gctx = off.getContext('2d');
      gctx.setTransform(sDpr, 0, 0, sDpr, cssW * 0.5 * sDpr, cssH * 0.5 * sDpr);
      gctx.textAlign = 'center';
      gctx.textBaseline = 'middle';
      gctx.lineJoin = 'round';
      gctx.miterLimit = 2;
      gctx.font = fontStr;

      gctx.fillStyle = 'rgba(20, 15, 12, 0.44)';
      gctx.fillText(ch, 0, shadowOffset);

      gctx.lineWidth = strokeW;
      gctx.strokeStyle = strokeColor;
      gctx.strokeText(ch, 0, 0);

      var grad = gctx.createLinearGradient(0, -fontSize * 0.55, 0, fontSize * 0.55);
      grad.addColorStop(0, gradTop);
      grad.addColorStop(0.55, gradMid);
      grad.addColorStop(1, gradBot);
      gctx.fillStyle = grad;
      gctx.fillText(ch, 0, 0);

      spriteCache.pointDigits[ch] = {
        canvas: off,
        cssW: cssW,
        cssH: cssH,
        adv: adv
      };
    }

    spriteCache.pointDigitMeta = {
      compact: compact,
      dpr: sDpr,
      glyphH: cssH,
      peakScale: 1.24,
      risePx: compact ? 38 : 46,
      life: 0.82,
      slant: 0,
      tiltRange: 4.4
    };
  }

  function warmCanvasFonts() {
    if (!fxCtx) return;
    var prewarm = function () {
      if (!fxCtx) return;
      clearCalloutSpriteCache();
      var w = (cachedGeo && cachedGeo.layerWidth) ? cachedGeo.layerWidth : 364;
      var dpr = fxState.dpr || (isCompactCached ? 1.25 : 1.5);
      buildPointDigitSprites(dpr);
      var batch1 = [
        ['GREAT!', 'multi'],
        ['COMBO ×2', 'combo'],
        ['COMBO ×3 ★', 'combo'],
        ['KỶ LỤC MỚI · NEW BEST!', 'perfect'],
        ['REVIVE BLAST!', 'perfect']
      ];
      for (var i = 0; i < batch1.length; i++) {
        getOrCreateCalloutSprite(batch1[i][0], batch1[i][1], w, dpr);
      }
      setTimeout(function () {
        if (!fxCtx) return;
        var w2 = (cachedGeo && cachedGeo.layerWidth) ? cachedGeo.layerWidth : w;
        var dpr2 = fxState.dpr || dpr;
        var batch2 = [
          ['AMAZING!', 'multi'],
          ['EXCELLENT!', 'multi'],
          ['UNBELIEVABLE!', 'multi'],
          ['ALL CLEAR! +300', 'perfect'],
          ['COMBO ×4 ★', 'combo'],
          ['COMBO ×5 ★', 'combo']
        ];
        for (var j = 0; j < batch2.length; j++) {
          getOrCreateCalloutSprite(batch2[j][0], batch2[j][1], w2, dpr2);
        }
      }, 28);
    };
    if (document.fonts && document.fonts.ready && typeof document.fonts.ready.then === 'function') {
      document.fonts.ready.then(function () {
        setTimeout(prewarm, 24);
      });
    } else {
      setTimeout(prewarm, 140);
    }
  }

  function getBoardGeometry(forceRefresh) {
    if (cachedGeo && !forceRefresh) {
      return cachedGeo;
    }
    var savedTransform = '';
    var hadShakeTransform = false;
    if (dom.boardContainer && dom.boardContainer.style.transform) {
      savedTransform = dom.boardContainer.style.transform;
      dom.boardContainer.style.transform = '';
      hadShakeTransform = true;
    }

    var boardRect = dom.gameBoard.getBoundingClientRect();
    var firstRect = cellEls[0][0].getBoundingClientRect();
    var secondRect = cellEls[0][1].getBoundingClientRect();
    var layerRect = dom.fxLayer ? dom.fxLayer.getBoundingClientRect() : boardRect;
    var trayRect = dom.pieceTray ? dom.pieceTray.getBoundingClientRect() : null;
    var slotRects = [
      dom.traySlots[0] ? dom.traySlots[0].getBoundingClientRect() : null,
      dom.traySlots[1] ? dom.traySlots[1].getBoundingClientRect() : null,
      dom.traySlots[2] ? dom.traySlots[2].getBoundingClientRect() : null
    ];

    if (hadShakeTransform && dom.boardContainer) {
      dom.boardContainer.style.transform = savedTransform;
    }

    var cellSize = firstRect.width;
    var pitch = secondRect.left - firstRect.left;
    var gap = Math.max(0, pitch - cellSize);
    cachedGeo = {
      boardRect: boardRect,
      boardOffsetLeft: boardRect.left - layerRect.left,
      boardOffsetTop: boardRect.top - layerRect.top,
      boardWidth: boardRect.width,
      boardHeight: boardRect.height,
      layerLeft: layerRect.left,
      layerTop: layerRect.top,
      layerWidth: layerRect.width,
      layerHeight: layerRect.height,
      originLeft: firstRect.left,
      originTop: firstRect.top,
      originRelX: firstRect.left - layerRect.left,
      originRelY: firstRect.top - layerRect.top,
      cellSize: cellSize,
      gap: gap,
      pitch: pitch,
      trayRect: trayRect,
      slotRects: slotRects
    };
    return cachedGeo;
  }

  function resizeFxCanvas() {
    if (!dom.fxCanvas || !dom.fxLayer) return;
    try {
      if (!fxCtx && typeof dom.fxCanvas.getContext === 'function') {
        fxCtx = dom.fxCanvas.getContext('2d', { alpha: true, desynchronized: true }) ||
          dom.fxCanvas.getContext('2d');
      }
      if (!fxCtx) return;

      var compact = isCompactCached;
      var layerRect = dom.fxLayer.getBoundingClientRect();
      var canvasRect = dom.fxCanvas.getBoundingClientRect();
      var cw = canvasRect.width || (layerRect.width + (compact ? 12 : 112));
      var ch = canvasRect.height || (layerRect.height + (compact ? 48 : 112));
      var rawDpr = root.devicePixelRatio || 1;
      var dpr = compact ? Math.min(1.25, rawDpr) : Math.min(2, rawDpr);
      var padX = Math.max(0, layerRect.left - canvasRect.left) || (compact ? 6 : 56);
      var padY = Math.max(0, layerRect.top - canvasRect.top) || (compact ? 36 : 56);

      var sizeChanged = Math.abs(cw - fxState.width) >= 1 || Math.abs(ch - fxState.height) >= 1;
      var dprChanged = Math.abs(dpr - fxState.dpr) >= 0.05;
      var padChanged = Math.abs(padX - fxState.padX) >= 1 || Math.abs(padY - fxState.padY) >= 1;
      var compactChanged = spriteCache.compact !== compact;
      if (!sizeChanged && !dprChanged && !padChanged && !compactChanged && spriteCache.cellSize > 0) {
        return;
      }

      fxState.padX = padX;
      fxState.padY = padY;
      fxState.width = cw;
      fxState.height = ch;
      fxState.dpr = dpr;

      dom.fxCanvas.width = Math.max(1, Math.round(cw * dpr));
      dom.fxCanvas.height = Math.max(1, Math.round(ch * dpr));

      var geo = getBoardGeometry(false);
      if (geo && geo.cellSize > 1) {
        buildTileSprites(geo.cellSize, dpr);
        resizeDragGhostCanvas(geo);
      }
      if (dprChanged || compactChanged) {
        clearCalloutSpriteCache();
        buildPointDigitSprites(dpr);
      }
      spriteCache.compact = compact;
      if (fxState.preview.active) {
        fxState.previewDirty = true;
        ensureMainLoop();
      }
    } catch (e) {
      fxCtx = null;
    }
  }

  function ensureMainLoop() {
    if (mainRafId) return;
    if (typeof root.requestAnimationFrame !== 'function') return;
    lastLoopTime = (typeof performance !== 'undefined' && performance.now) ? performance.now() : Date.now();
    mainRafId = root.requestAnimationFrame(mainLoop);
  }

  function ensureFxLoop() {
    ensureMainLoop();
  }

  function mainLoop(now) {
    mainRafId = null;
    var dt = lastLoopTime ? (now - lastLoopTime) / 1000 : (1 / 60);
    if (dt < 0.001) dt = 0.001;
    else if (dt > 0.04) dt = 0.04;
    lastLoopTime = now;

    var dragActive = false;
    if (dragState && dragState.isDragging) {
      if (dragState.moveDirty) {
        positionDragGhost(dragState.pendingX, dragState.pendingY);
        dragState.moveDirty = false;
      }
      dragActive = stepDragFrame(dragState, now, dt);
    }

    var scoreActive = stepNumberTween(scoreTween, now);
    var bestActive = stepNumberTween(bestTween, now);
    var fxActive = stepFxFrame(now, dt);

    if (dragActive || scoreActive || bestActive || fxActive) {
      mainRafId = root.requestAnimationFrame(mainLoop);
    }
  }

  function resetBoardShakeDOM() {
    fxState.shake.active = false;
    fxState.lastShakeX = NaN;
    fxState.lastShakeY = NaN;
    if (dom.boardContainer && dom.boardContainer.style.transform) {
      dom.boardContainer.style.transform = '';
    }
  }

  function clearFxCanvas() {
    fxState.particles.length = 0;
    fxState.rings.length = 0;
    fxState.beams.length = 0;
    fxState.rockets.length = 0;
    fxState.clearingTiles.length = 0;
    fxState.callouts.length = 0;
    fxState.flashAlpha = 0;
    fxState.borderFlashAlpha = 0;
    fxState.lastPulseTime = 0;
    fxState.preview.active = false;
    fxState.preview.cells = [];
    fxState.preview.clearCells = [];
    fxState.previewDirty = false;
    resetBoardShakeDOM();
    if (fxCtx && dom.fxCanvas) {
      fxCtx.setTransform(1, 0, 0, 1, 0, 0);
      fxCtx.clearRect(0, 0, dom.fxCanvas.width, dom.fxCanvas.height);
    }
  }

  function isCompactDevice() {
    return isCompactCached;
  }

  function getMaxParticleBudget() {
    return isCompactCached ? 48 : 96;
  }

  function drawFourPointStarPath(ctx, r) {
    ctx.beginPath();
    var inner = r * 0.3;
    ctx.moveTo(0, -r);
    ctx.lineTo(inner, -inner);
    ctx.lineTo(r, 0);
    ctx.lineTo(inner, inner);
    ctx.lineTo(0, r);
    ctx.lineTo(-inner, inner);
    ctx.lineTo(-r, 0);
    ctx.lineTo(-inner, -inner);
    ctx.closePath();
    ctx.fill();
  }

  function drawRoundRectPath(ctx, x, y, w, h, r) {
    var rad = Math.min(r, w * 0.5, h * 0.5);
    if (rad <= 0.5) {
      ctx.beginPath();
      ctx.rect(x, y, w, h);
      ctx.closePath();
      return;
    }
    ctx.beginPath();
    ctx.moveTo(x + rad, y);
    ctx.lineTo(x + w - rad, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
    ctx.lineTo(x + w, y + h - rad);
    ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
    ctx.lineTo(x + rad, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
    ctx.lineTo(x, y + rad);
    ctx.quadraticCurveTo(x, y, x + rad, y);
    ctx.closePath();
  }

  function drawBeveledRoundedTile(ctx, x, y, size, colorHex, topHex, botHex, rad, flashAmount) {
    drawRoundRectPath(ctx, x, y, size, size, rad);
    ctx.fillStyle = botHex;
    ctx.fill();

    var rim = Math.max(2, size * 0.085);
    if (size > rim * 2.2) {
      drawRoundRectPath(ctx, x, y, size, size - rim, rad);
      ctx.fillStyle = topHex;
      ctx.fill();

      drawRoundRectPath(ctx, x + rim * 0.55, y + rim * 0.72, size - rim * 1.1, size - rim * 1.75, Math.max(1.5, rad - 1));
      ctx.fillStyle = colorHex;
      ctx.fill();
    } else {
      drawRoundRectPath(ctx, x, y, size, size, rad);
      ctx.fillStyle = colorHex;
      ctx.fill();
    }

    if (flashAmount > 0.02) {
      var prevAlpha = ctx.globalAlpha;
      ctx.globalAlpha = prevAlpha * Math.min(0.85, flashAmount);
      drawRoundRectPath(ctx, x, y, size, size, rad);
      ctx.fillStyle = '#FFF6E4';
      ctx.fill();
      ctx.globalAlpha = prevAlpha;
    }
  }

  function triggerBoardShake(preset, dirX, dirY) {
    if (prefersReducedMotion || !dom.boardContainer) return;
    var sk = fxState.shake;
    var dx = typeof dirX === 'number' ? dirX : 0;
    var dy = typeof dirY === 'number' ? dirY : 0;

    if (preset === 'place') {
      if (sk.active && sk.amp > 2 && sk.age < sk.duration * 0.7) return;
      sk.active = true;
      sk.age = 0;
      sk.duration = 0.135;
      sk.amp = 0.85;
      sk.kickX = dx * 0.9;
      sk.kickY = 2.6;
      sk.freq = 28;
      sk.decay = 18;
    } else if (preset === 'clear1') {
      sk.active = true;
      sk.age = 0;
      sk.duration = 0.21;
      sk.amp = 4.2;
      sk.kickX = dx * 2.4;
      sk.kickY = (dy !== 0 ? dy * 2.2 : 2.4);
      sk.freq = 36;
      sk.decay = 13;
    } else if (preset === 'clear2') {
      sk.active = true;
      sk.age = 0;
      sk.duration = 0.28;
      sk.amp = 7.0;
      sk.kickX = dx * 3.0;
      sk.kickY = (dy !== 0 ? dy * 2.6 : 3.6);
      sk.freq = 38;
      sk.decay = 10.5;
    } else if (preset === 'mega') {
      sk.active = true;
      sk.age = 0;
      sk.duration = 0.34;
      sk.amp = 10.5;
      sk.kickX = dx * 3.2;
      sk.kickY = 4.6;
      sk.freq = 40;
      sk.decay = 8.4;
    } else if (preset === 'gameover') {
      sk.active = true;
      sk.age = 0;
      sk.duration = 0.38;
      sk.amp = 7.5;
      sk.kickX = 4.2;
      sk.kickY = 0;
      sk.freq = 42;
      sk.decay = 9.0;
    } else {
      return;
    }

    sk.phaseX = 0.35 + Math.random() * 0.9;
    sk.phaseY = 1.75 + Math.random() * 0.9;

    // Zero-latency frame 0 pure-translation kick (0 rotation/scale re-rasterization!)
    var qkx = Math.round(sk.kickX * 2) * 0.5;
    var qky = Math.round(sk.kickY * 2) * 0.5;
    fxState.lastShakeX = qkx;
    fxState.lastShakeY = qky;
    dom.boardContainer.style.transform =
      'translate3d(' + qkx.toFixed(1) + 'px, ' + qky.toFixed(1) + 'px, 0)';
    ensureMainLoop();
  }

  function triggerBoardFlash(alpha, colorHex) {
    if (prefersReducedMotion || !fxCtx) return;
    fxState.flashAlpha = Math.max(fxState.flashAlpha, Math.min(0.32, alpha || 0.16));
    if (colorHex) fxState.flashColor = colorHex;
    ensureMainLoop();
  }

  function explodeFireworkShell(x, y, baseColor) {
    if (!fxCtx) return;
    var maxBudget = getMaxParticleBudget();
    var room = Math.max(0, maxBudget - fxState.particles.length);
    var count = Math.min(room, isCompactCached ? 12 : 20);
    var accent = baseColor || FIREWORK_PALETTE[Math.floor(Math.random() * FIREWORK_PALETTE.length)];
    var gold = '#F4C86A';
    var cream = '#FFF4DC';

    spawnShockwave(x, y, 72 + Math.random() * 24, accent, 2.4);

    for (var i = 0; i < count; i++) {
      var angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.16;
      var ringLayer = i % 3 === 0 ? 0.58 : 1.0;
      var speed = (135 + Math.random() * 145) * ringLayer;
      var vx = Math.cos(angle) * speed;
      var vy = Math.sin(angle) * speed - 20;
      var col = (i % 4 === 0) ? gold : ((i % 5 === 0) ? cream : accent);
      fxState.particles.push({
        kind: i % 4 === 0 ? 'star' : 'spark',
        x: x,
        y: y,
        px: x,
        py: y,
        vx: vx,
        vy: vy,
        gravity: 230,
        drag: 0.945,
        size: i % 4 === 0 ? (3.8 + Math.random() * 2.0) : (2.2 + Math.random() * 1.8),
        color: col,
        rot: Math.random() * Math.PI,
        vrot: (Math.random() - 0.5) * 8,
        age: 0,
        life: 0.54 + Math.random() * 0.24
      });
    }
    ensureMainLoop();
  }

  function drawFxCallouts(dt, dpr, baseTx, baseTy) {
    var arr = fxState.callouts;
    if (arr.length === 0) return;

    var i, c;
    for (i = arr.length - 1; i >= 0; i--) {
      c = arr[i];
      if (c.delay > 0) {
        c.delay -= dt;
        continue;
      }
      if (c.isLazy) {
        c.sprite = getOrCreateCalloutSprite(c.text, c.variant, c.layerW, dpr);
        c.life = c.sprite.life;
        c.x = Math.max(c.sprite.halfScaledW + 6, Math.min(c.layerW - c.sprite.halfScaledW - 6, c.x));
        c.isLazy = false;
      }
      c.age += dt;
      var t = c.age / c.life;
      if (t >= 1) {
        arr[i] = arr[arr.length - 1];
        arr.pop();
        continue;
      }

      var sp = c.isPointDigits ? c.meta : c.sprite;
      var scale;
      var alpha;
      if (t < 0.18) {
        var enter = t / 0.18;
        var overs = 1 - Math.pow(1 - enter, 3);
        scale = 0.42 + (sp.peakScale - 0.42) * overs;
        alpha = Math.min(1, enter * 2.4);
      } else if (t < 0.34) {
        var settle = (t - 0.18) / 0.16;
        scale = sp.peakScale - (sp.peakScale - 1.0) * (1 - Math.pow(1 - settle, 2));
        alpha = 1;
      } else if (t < 0.78) {
        scale = 1.0 + 0.018 * Math.sin((t - 0.34) * 14);
        alpha = 1;
      } else {
        var exit = (t - 0.78) / 0.22;
        scale = 1.0 - 0.12 * exit;
        alpha = Math.max(0, 1 - Math.pow(exit, 1.3));
      }

      var riseEase = 1 - Math.pow(1 - t, 2.6);
      var dy = c.y - sp.risePx * riseEase;
      var curTilt = c.tiltRad * Math.max(0, 1 - t * 2.4);
      var slant = sp.slant || 0;

      var cos = Math.cos(curTilt) * scale;
      var sin = Math.sin(curTilt) * scale;
      fxCtx.setTransform(
        dpr * cos,
        dpr * sin,
        dpr * (cos * slant - sin),
        dpr * (sin * slant + cos),
        baseTx + c.x * dpr,
        baseTy + dy * dpr
      );
      fxCtx.globalAlpha = alpha;
      if (c.isPointDigits) {
        var penX = -c.totalW * 0.5;
        var glyphs = spriteCache.pointDigits;
        for (var gi = 0; gi < c.text.length; gi++) {
          var g = glyphs[c.text.charAt(gi)];
          if (!g) continue;
          fxCtx.drawImage(
            g.canvas,
            penX + g.adv * 0.5 - g.cssW * 0.5,
            -g.cssH * 0.5,
            g.cssW,
            g.cssH
          );
          penX += g.adv;
        }
      } else {
        fxCtx.drawImage(sp.canvas, -sp.cssW * 0.5, -sp.cssH * 0.5, sp.cssW, sp.cssH);
      }
    }

    fxCtx.setTransform(dpr, 0, 0, dpr, baseTx, baseTy);
    fxCtx.globalAlpha = 1;
  }

  function stepFxFrame(now, dt) {
    // 1. Pure-translation GPU shake on boardContainer (zero rotate/scale re-raster, 0.5px quantized!)
    var sk = fxState.shake;
    if (sk.active && dom.boardContainer) {
      sk.age += dt;
      if (sk.age >= sk.duration) {
        resetBoardShakeDOM();
      } else {
        var t = sk.age;
        var env = Math.exp(-sk.decay * t);
        var fadeTail = Math.max(0, 1 - Math.pow(t / sk.duration, 3));
        var w = sk.freq * env + sk.freq * 0.55;
        var sx = (sk.kickX * Math.exp(-16 * t) + sk.amp * Math.sin(t * w + sk.phaseX) * env) * fadeTail;
        var sy = (sk.kickY * Math.exp(-15 * t) + sk.amp * 0.72 * Math.cos(t * w * 1.12 + sk.phaseY) * env) * fadeTail;
        var qx = Math.round(sx * 2) * 0.5;
        var qy = Math.round(sy * 2) * 0.5;
        if (qx !== fxState.lastShakeX || qy !== fxState.lastShakeY) {
          fxState.lastShakeX = qx;
          fxState.lastShakeY = qy;
          dom.boardContainer.style.transform =
            'translate3d(' + qx.toFixed(1) + 'px, ' + qy.toFixed(1) + 'px, 0)';
        }
      }
    }

    if (!fxCtx || !dom.fxCanvas) {
      return sk.active;
    }

    var hasWillClearPulse = fxState.preview.active && fxState.preview.clearCells.length > 0;
    var hasActiveEffects =
      fxState.flashAlpha > 0.004 ||
      fxState.borderFlashAlpha > 0.004 ||
      fxState.clearingTiles.length > 0 ||
      fxState.particles.length > 0 ||
      fxState.rings.length > 0 ||
      fxState.beams.length > 0 ||
      fxState.rockets.length > 0 ||
      fxState.callouts.length > 0;

    if (!fxState.previewDirty && !hasWillClearPulse && !hasActiveEffects) {
      return sk.active;
    }

    if (!fxState.previewDirty && !hasActiveEffects && hasWillClearPulse) {
      if (now - fxState.lastPulseTime < 50) {
        return true;
      }
    }
    if (hasWillClearPulse) {
      fxState.lastPulseTime = now;
    }

    fxState.previewDirty = false;
    var dpr = fxState.dpr || 1;
    var padX = fxState.padX;
    var padY = fxState.padY;
    var baseTx = dpr * padX;
    var baseTy = dpr * padY;
    var transformed = false;
    var geo = cachedGeo || getBoardGeometry(false);
    if (geo && geo.cellSize > 1 && Math.abs(geo.cellSize - spriteCache.cellSize) > 0.4) {
      buildTileSprites(geo.cellSize, dpr);
    }

    fxCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    fxCtx.clearRect(0, 0, fxState.width, fxState.height);
    fxCtx.setTransform(dpr, 0, 0, dpr, baseTx, baseTy);

    var i, arr;

    // A. Canvas-rendered Placement Preview & Pulsing Will-Clear Highlights (0 DOM style recalcs!)
    if (fxState.preview.active && geo && spriteCache.cellSize > 0) {
      var prevColor = fxState.preview.color;
      var pSprite = spriteCache.previews[prevColor];
      var wSprite = spriteCache.willClears[prevColor];
      var cSize = geo.cellSize;
      var pitch = geo.pitch;
      var oX = geo.originRelX;
      var oY = geo.originRelY;

      if (pSprite && fxState.preview.cells.length > 0) {
        fxCtx.globalAlpha = 1;
        var pCells = fxState.preview.cells;
        for (i = 0; i < pCells.length; i++) {
          fxCtx.drawImage(pSprite, oX + pCells[i].col * pitch, oY + pCells[i].row * pitch, cSize, cSize);
        }
      }

      if (wSprite && fxState.preview.clearCells.length > 0) {
        fxCtx.globalAlpha = 0.68 + 0.32 * (0.5 + 0.5 * Math.sin(now * 0.015));
        var wCells = fxState.preview.clearCells;
        for (i = 0; i < wCells.length; i++) {
          fxCtx.drawImage(wSprite, oX + wCells[i].col * pitch, oY + wCells[i].row * pitch, cSize, cSize);
        }
      }
      fxCtx.globalAlpha = 1;
    }

    // B. Brief warm screen flash bloom across board frame on multi/combo/all-clear
    if (fxState.flashAlpha > 0.004 && geo) {
      fxCtx.globalAlpha = fxState.flashAlpha;
      fxCtx.fillStyle = fxState.flashColor || '#FFF6E2';
      drawRoundRectPath(
        fxCtx,
        geo.boardOffsetLeft,
        geo.boardOffsetTop,
        geo.boardWidth,
        geo.boardHeight,
        10
      );
      fxCtx.fill();
      fxState.flashAlpha = Math.max(0, fxState.flashAlpha - dt * 2.2);
    }

    // C. Expanding luminous border ring flash on combo/all-clear (0 DOM pseudo-element layer rebuild!)
    if (fxState.borderFlashAlpha > 0.004 && geo) {
      var expand = (1 - fxState.borderFlashAlpha) * 8;
      fxCtx.globalAlpha = fxState.borderFlashAlpha;
      fxCtx.strokeStyle = fxState.borderFlashColor || '#D47353';
      fxCtx.lineWidth = 2.5;
      drawRoundRectPath(
        fxCtx,
        geo.boardOffsetLeft - 3 - expand,
        geo.boardOffsetTop - 3 - expand,
        geo.boardWidth + 6 + expand * 2,
        geo.boardHeight + 6 + expand * 2,
        16
      );
      fxCtx.stroke();
      fxState.borderFlashAlpha = Math.max(0, fxState.borderFlashAlpha - dt * 2.1);
    }

    // 0. Canvas 2D sprite-blitted rounded beveled clearing tiles (0 path draws per frame!)
    arr = fxState.clearingTiles;
    for (i = arr.length - 1; i >= 0; i--) {
      var ct = arr[i];
      var tSprite = spriteCache.tiles[ct.colorKey] || spriteCache.tiles.terracotta;
      if (!tSprite) {
        arr[i] = arr[arr.length - 1];
        arr.pop();
        continue;
      }
      if (ct.delay > 0) {
        ct.delay -= dt;
        fxCtx.globalAlpha = 1;
        fxCtx.drawImage(tSprite, ct.x, ct.y, ct.size, ct.size);
        continue;
      }
      ct.age += dt;
      var ctt = ct.age / ct.life;
      if (ctt >= 1) {
        arr[i] = arr[arr.length - 1];
        arr.pop();
        continue;
      }

      var scale = ctt < 0.24
        ? (1.0 + 0.16 * (ctt / 0.24))
        : (1.16 * (1 - Math.pow((ctt - 0.24) / 0.76, 1.35)));
      if (scale < 0.08) scale = 0.08;
      var cAlpha = ctt < 0.28 ? 1.0 : Math.max(0, 1 - (ctt - 0.28) / 0.72);
      var flashAmt = ctt < 0.28 ? (1 - ctt / 0.28) * 0.64 : 0;

      if (ctt > 0.2) {
        ct.cx += ct.vx * dt;
        ct.cy += ct.vy * dt;
        ct.rot += ct.vrot * dt;
      }

      var drawSize = ct.size * scale;
      var half = drawSize * 0.5;
      fxCtx.globalAlpha = cAlpha;

      if (Math.abs(ct.rot) > 0.005) {
        var rcos = Math.cos(ct.rot);
        var rsin = Math.sin(ct.rot);
        fxCtx.setTransform(
          dpr * rcos,
          dpr * rsin,
          -dpr * rsin,
          dpr * rcos,
          baseTx + ct.cx * dpr,
          baseTy + ct.cy * dpr
        );
        transformed = true;
        fxCtx.drawImage(tSprite, -half, -half, drawSize, drawSize);
        if (flashAmt > 0.04 && spriteCache.flashTile) {
          fxCtx.globalAlpha = cAlpha * flashAmt;
          fxCtx.drawImage(spriteCache.flashTile, -half, -half, drawSize, drawSize);
        }
      } else {
        if (transformed) {
          fxCtx.setTransform(dpr, 0, 0, dpr, baseTx, baseTy);
          transformed = false;
        }
        fxCtx.drawImage(tSprite, ct.cx - half, ct.cy - half, drawSize, drawSize);
        if (flashAmt > 0.04 && spriteCache.flashTile) {
          fxCtx.globalAlpha = cAlpha * flashAmt;
          fxCtx.drawImage(spriteCache.flashTile, ct.cx - half, ct.cy - half, drawSize, drawSize);
        }
      }
    }

    if (transformed) {
      fxCtx.setTransform(dpr, 0, 0, dpr, baseTx, baseTy);
      transformed = false;
    }

    // 1. Center-out luminous sweep beams (zero per-frame gradient allocations, O(1) swap-pop)
    arr = fxState.beams;
    for (i = arr.length - 1; i >= 0; i--) {
      var b = arr[i];
      b.age += dt;
      var bt = b.age / b.life;
      if (bt >= 1) {
        arr[i] = arr[arr.length - 1];
        arr.pop();
        continue;
      }
      var easeOut = 1 - Math.pow(1 - bt, 3);
      var alpha = (1 - bt) * 0.56;
      var coreAlpha = (1 - bt) * 0.78;
      var curLen = b.len * easeOut;
      var headLen = Math.min(22, curLen * 0.28);

      if (b.dir === 'row') {
        var rx = b.sign < 0 ? (b.x - curLen) : b.x;
        fxCtx.globalAlpha = alpha;
        fxCtx.fillStyle = b.color;
        fxCtx.fillRect(rx, b.y, curLen, b.thick);

        fxCtx.globalAlpha = coreAlpha * 0.45;
        fxCtx.fillStyle = '#FFF6E2';
        fxCtx.fillRect(rx, b.y + b.thick * 0.28, curLen, b.thick * 0.44);

        if (headLen > 2) {
          var hx = b.sign < 0 ? rx : (rx + curLen - headLen);
          fxCtx.globalAlpha = coreAlpha;
          fxCtx.fillRect(hx, b.y, headLen, b.thick);
        }
      } else {
        var cy = b.sign < 0 ? (b.y - curLen) : b.y;
        fxCtx.globalAlpha = alpha;
        fxCtx.fillStyle = b.color;
        fxCtx.fillRect(b.x, cy, b.thick, curLen);

        fxCtx.globalAlpha = coreAlpha * 0.45;
        fxCtx.fillStyle = '#FFF6E2';
        fxCtx.fillRect(b.x + b.thick * 0.28, cy, b.thick * 0.44, curLen);

        if (headLen > 2) {
          var hy = b.sign < 0 ? cy : (cy + curLen - headLen);
          fxCtx.globalAlpha = coreAlpha;
          fxCtx.fillRect(b.x, hy, b.thick, headLen);
        }
      }
    }

    // 2. Shockwave rings (O(1) swap-pop)
    arr = fxState.rings;
    for (i = arr.length - 1; i >= 0; i--) {
      var r = arr[i];
      r.age += dt;
      var rt = r.age / r.life;
      if (rt >= 1) {
        arr[i] = arr[arr.length - 1];
        arr.pop();
        continue;
      }
      var re = 1 - Math.pow(1 - rt, 3);
      var rad = r.startR + (r.endR - r.startR) * re;
      fxCtx.globalAlpha = (1 - rt) * 0.78;
      fxCtx.strokeStyle = r.color;
      fxCtx.lineWidth = Math.max(0.8, r.width * (1 - rt * 0.75));
      fxCtx.beginPath();
      fxCtx.arc(r.x, r.y, rad, 0, Math.PI * 2);
      fxCtx.stroke();
    }

    // 3. Rising firework rockets (O(1) swap-pop)
    arr = fxState.rockets;
    if (arr.length > 0) {
      fxCtx.globalAlpha = 1;
      fxCtx.lineCap = 'round';
      for (i = arr.length - 1; i >= 0; i--) {
        var rk = arr[i];
        if (rk.delay > 0) {
          rk.delay -= dt;
          continue;
        }
        rk.age += dt;
        var kt = Math.min(1, rk.age / rk.life);
        var ke = 1 - Math.pow(1 - kt, 2);
        rk.px = rk.x;
        rk.py = rk.y;
        rk.x = rk.sx + (rk.tx - rk.sx) * ke;
        rk.y = rk.sy + (rk.ty - rk.sy) * ke - Math.sin(kt * Math.PI) * 14;

        fxCtx.strokeStyle = '#F4C86A';
        fxCtx.lineWidth = 2.4;
        fxCtx.beginPath();
        fxCtx.moveTo(rk.px, rk.py);
        fxCtx.lineTo(rk.x, rk.y);
        fxCtx.stroke();

        fxCtx.fillStyle = '#FFF4DC';
        fxCtx.beginPath();
        fxCtx.arc(rk.x, rk.y, 2.5, 0, Math.PI * 2);
        fxCtx.fill();

        if (kt >= 1) {
          arr[i] = arr[arr.length - 1];
          arr.pop();
          explodeFireworkShell(rk.tx, rk.ty, rk.color);
          Sound.playFirework(rk.intensity || 1);
        }
      }
    }

    // 4. Particles (cached shard/star sprites + spark trails, O(1) swap-pop)
    var dragPow60 = Math.pow(0.94, dt * 60);
    fxCtx.lineCap = 'round';
    arr = fxState.particles;
    for (i = arr.length - 1; i >= 0; i--) {
      var p = arr[i];
      p.age += dt;
      var pt = p.age / p.life;
      if (pt >= 1) {
        arr[i] = arr[arr.length - 1];
        arr.pop();
        continue;
      }

      var damp = p.drag ? Math.pow(p.drag, dt * 60) : dragPow60;
      p.px = p.x;
      p.py = p.y;
      p.vx *= damp;
      p.vy = p.vy * damp + p.gravity * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.rot += p.vrot * dt;

      var pAlpha = pt < 0.1 ? (pt / 0.1) : Math.max(0, 1 - Math.pow((pt - 0.1) / 0.9, 1.35));
      fxCtx.globalAlpha = pAlpha;

      if (p.kind === 'spark') {
        if (transformed) {
          fxCtx.setTransform(dpr, 0, 0, dpr, baseTx, baseTy);
          transformed = false;
        }
        fxCtx.strokeStyle = p.color;
        fxCtx.lineWidth = Math.max(1.2, p.size * (1 - pt * 0.42));
        fxCtx.beginPath();
        fxCtx.moveTo(p.px, p.py);
        fxCtx.lineTo(p.x, p.y);
        fxCtx.stroke();
      } else if (p.kind !== 'star' && isCompactCached) {
        if (transformed) {
          fxCtx.setTransform(dpr, 0, 0, dpr, baseTx, baseTy);
          transformed = false;
        }
        var curSMob = p.size * (1 - pt * 0.42);
        var shardImgMob = spriteCache.shards[p.colorKey] || spriteCache.shards[p.color] || spriteCache.shards.terracotta;
        if (shardImgMob) {
          fxCtx.drawImage(shardImgMob, p.x - curSMob * 0.5, p.y - curSMob * 0.5, curSMob, curSMob);
        } else {
          fxCtx.fillStyle = p.color;
          fxCtx.fillRect(p.x - curSMob * 0.5, p.y - curSMob * 0.5, curSMob, curSMob);
        }
      } else {
        var cos = Math.cos(p.rot);
        var sin = Math.sin(p.rot);
        fxCtx.setTransform(
          dpr * cos,
          dpr * sin,
          -dpr * sin,
          dpr * cos,
          baseTx + p.x * dpr,
          baseTy + p.y * dpr
        );
        transformed = true;
        if (p.kind === 'star') {
          var starD = p.size * 2 * (0.75 + 0.38 * Math.sin(p.age * 24));
          var starImg = spriteCache.stars[p.color] || spriteCache.stars['#F4C86A'];
          if (starImg) {
            fxCtx.drawImage(starImg, -starD * 0.5, -starD * 0.5, starD, starD);
          } else {
            fxCtx.fillStyle = p.color;
            drawFourPointStarPath(fxCtx, starD * 0.5);
          }
        } else {
          var curS = p.size * (1 - pt * 0.42);
          var shardImg = spriteCache.shards[p.colorKey] || spriteCache.shards[p.color] || spriteCache.shards.terracotta;
          if (shardImg) {
            fxCtx.drawImage(shardImg, -curS * 0.5, -curS * 0.5, curS, curS);
          } else {
            fxCtx.fillStyle = p.color;
            fxCtx.fillRect(-curS * 0.5, -curS * 0.5, curS, curS);
          }
        }
      }
    }

    if (transformed) {
      fxCtx.setTransform(dpr, 0, 0, dpr, baseTx, baseTy);
      transformed = false;
    }

    // 5. Crisp 120fps Sprite-Cached Arcade Callouts ("chữ bắn lên")
    drawFxCallouts(dt, dpr, baseTx, baseTy);

    fxCtx.globalAlpha = 1;

    return (
      sk.active ||
      hasWillClearPulse ||
      fxState.flashAlpha > 0.004 ||
      fxState.borderFlashAlpha > 0.004 ||
      fxState.clearingTiles.length > 0 ||
      fxState.particles.length > 0 ||
      fxState.rings.length > 0 ||
      fxState.beams.length > 0 ||
      fxState.rockets.length > 0 ||
      fxState.callouts.length > 0
    );
  }

  function spawnClearingTilesFx(clearedCells, fallbackColor, centerCell, geo) {
    if (!fxCtx || !geo || !clearedCells || clearedCells.length === 0) return;
    buildTileSprites(geo.cellSize, fxState.dpr || 1);
    var baseX = geo.originRelX;
    var baseY = geo.originRelY;
    var refR = centerCell ? centerCell.row : 3.5;
    var refC = centerCell ? centerCell.col : 3.5;

    for (var i = 0; i < clearedCells.length; i++) {
      var cc = clearedCells[i];
      var colName = cc.color || fallbackColor || 'terracotta';
      var x = baseX + cc.col * geo.pitch;
      var y = baseY + cc.row * geo.pitch;
      var dr = cc.row - refR;
      var dc = cc.col - refC;
      var distCells = Math.hypot(dr, dc);
      var invDist = distCells > 0.1 ? (1 / distCells) : 0;
      var pushSpeed = 16 + Math.random() * 20;

      fxState.clearingTiles.push({
        x: x,
        y: y,
        cx: x + geo.cellSize * 0.5,
        cy: y + geo.cellSize * 0.5,
        size: geo.cellSize,
        colorKey: colName,
        vx: dc * invDist * pushSpeed + (Math.random() - 0.5) * 14,
        vy: dr * invDist * pushSpeed + (Math.random() - 0.5) * 14 - 8,
        rot: 0,
        vrot: (Math.random() - 0.5) * 1.1,
        delay: Math.min(0.085, distCells * 0.013),
        age: 0,
        life: 0.25
      });
    }
    ensureMainLoop();
  }

  function spawnShockwave(x, y, endRadius, colorHex, lineWidth) {
    if (!fxCtx) return;
    fxState.rings.push({
      x: x,
      y: y,
      startR: 8,
      endR: endRadius || 76,
      color: colorHex || '#D47353',
      width: lineWidth || 2.6,
      age: 0,
      life: 0.42
    });
    ensureMainLoop();
  }

  function spawnClearBeams(clearRows, clearCols, colorName, geo, centerCell) {
    if (!fxCtx || !geo) return;
    var hex = TILE_HEX[colorName] || '#D47353';
    var startX = geo.originRelX;
    var startY = geo.originRelY;
    var boardSpan = 8 * geo.cellSize + 7 * geo.gap;
    var endX = startX + boardSpan;
    var endY = startY + boardSpan;
    var midX = centerCell ? (startX + centerCell.col * geo.pitch + geo.cellSize * 0.5) : (startX + boardSpan * 0.5);
    var midY = centerCell ? (startY + centerCell.row * geo.pitch + geo.cellSize * 0.5) : (startY + boardSpan * 0.5);

    for (var i = 0; i < clearRows.length; i++) {
      var r = clearRows[i];
      var ry = startY + r * geo.pitch;
      if (midX > startX + 2) {
        fxState.beams.push({
          dir: 'row', sign: -1, x: midX, y: ry, len: midX - startX, thick: geo.cellSize, color: hex, age: 0, life: 0.25
        });
      }
      if (endX > midX + 2) {
        fxState.beams.push({
          dir: 'row', sign: 1, x: midX, y: ry, len: endX - midX, thick: geo.cellSize, color: hex, age: 0, life: 0.25
        });
      }
    }
    for (var j = 0; j < clearCols.length; j++) {
      var c = clearCols[j];
      var cx = startX + c * geo.pitch;
      if (midY > startY + 2) {
        fxState.beams.push({
          dir: 'col', sign: -1, x: cx, y: midY, len: midY - startY, thick: geo.cellSize, color: hex, age: 0, life: 0.25
        });
      }
      if (endY > midY + 2) {
        fxState.beams.push({
          dir: 'col', sign: 1, x: cx, y: midY, len: endY - midY, thick: geo.cellSize, color: hex, age: 0, life: 0.25
        });
      }
    }
    ensureMainLoop();
  }

  function spawnPlaceSparks(placedCells, colorName, geo) {
    if (!fxCtx || !geo || !placedCells || placedCells.length === 0) return;
    buildTileSprites(geo.cellSize, fxState.dpr || 1);
    var maxBudget = getMaxParticleBudget();
    var hex = TILE_HEX[colorName] || '#D47353';
    var topHex = TILE_TOP_HEX[colorName] || '#F4C86A';
    var baseX = geo.originRelX + geo.cellSize * 0.5;
    var baseY = geo.originRelY + geo.cellSize * 0.5;

    var sumX = 0;
    var sumY = 0;
    for (var i = 0; i < placedCells.length; i++) {
      sumX += baseX + placedCells[i].col * geo.pitch;
      sumY += baseY + placedCells[i].row * geo.pitch;
    }
    var cx = sumX / placedCells.length;
    var cy = sumY / placedCells.length;

    spawnShockwave(cx, cy, geo.cellSize * 1.15, topHex, 1.8);

    var count = Math.min(placedCells.length + 3, 7);
    for (var p = 0; p < count; p++) {
      if (fxState.particles.length >= maxBudget) break;
      var ref = placedCells[p % placedCells.length];
      var px = baseX + ref.col * geo.pitch + (Math.random() - 0.5) * geo.cellSize * 0.7;
      var py = baseY + ref.row * geo.pitch + (Math.random() - 0.5) * geo.cellSize * 0.7;
      var ang = Math.atan2(py - cy, px - cx) + (Math.random() - 0.5) * 0.8;
      var spd = 48 + Math.random() * 58;
      fxState.particles.push({
        kind: p === 0 ? 'star' : 'shard',
        x: px,
        y: py,
        px: px,
        py: py,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 22,
        gravity: 190,
        drag: 0.91,
        size: p === 0 ? 3.8 : (3.0 + Math.random() * 2.2),
        color: p === 0 ? '#F4C86A' : hex,
        colorKey: colorName || 'terracotta',
        rot: Math.random() * Math.PI,
        vrot: (Math.random() - 0.5) * 9,
        age: 0,
        life: 0.24 + Math.random() * 0.1
      });
    }
    ensureMainLoop();
  }

  function spawnCeramicParticles(cells, isRevive) {
    if (!fxCtx || !cells || cells.length === 0) return;
    var geo = getBoardGeometry();
    buildTileSprites(geo.cellSize, fxState.dpr || 1);
    var baseX = geo.originRelX + geo.cellSize / 2;
    var baseY = geo.originRelY + geo.cellSize / 2;
    var maxCells = Math.min(cells.length, 28);
    var perCell = (cells.length > 18 || isCompactCached) ? 2 : 3;
    var maxBudget = getMaxParticleBudget();

    for (var i = 0; i < maxCells; i++) {
      if (fxState.particles.length >= maxBudget) break;
      var item = cells[i];
      var colName = isRevive ? 'terracotta' : (item.color || 'terracotta');
      var cx = baseX + item.col * geo.pitch;
      var cy = baseY + item.row * geo.pitch;
      var hex = isRevive ? '#D47353' : (TILE_HEX[colName] || '#D47353');

      for (var p = 0; p < perCell; p++) {
        if (fxState.particles.length >= maxBudget) break;
        var angle = (Math.PI * 2 * (p + Math.random())) / perCell;
        var speed = 82 + Math.random() * 125;
        var isStar = p === 0 && (isRevive || i % 3 === 0);
        fxState.particles.push({
          kind: isStar ? 'star' : 'shard',
          x: cx,
          y: cy,
          px: cx,
          py: cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 38,
          gravity: 265,
          drag: 0.93,
          size: isStar ? (4.4 + Math.random() * 2.0) : (4.8 + Math.random() * 3.8),
          color: (p === 2 && isRevive) ? '#F4C86A' : (p === 0 && i % 4 === 0 ? '#F4C86A' : hex),
          colorKey: (p === 2 && isRevive) || (p === 0 && i % 4 === 0) ? '#F4C86A' : colName,
          rot: Math.random() * Math.PI,
          vrot: (Math.random() - 0.5) * 13,
          age: 0,
          life: 0.36 + Math.random() * 0.16
        });
      }
    }
    ensureMainLoop();
  }

  function spawnFireworks(originX, originY, shellCount, intensity) {
    if (!fxCtx) return;
    var geo = getBoardGeometry();
    var w = geo.layerWidth || 380;
    var h = geo.layerHeight || 380;
    var count = Math.max(1, Math.min(isCompactCached ? 3 : 5, shellCount || 2));

    explodeFireworkShell(originX, originY, FIREWORK_PALETTE[0]);
    Sound.playFirework(intensity || 1);

    var maxPending = isCompactCached ? 3 : 5;
    var room = Math.max(0, maxPending - fxState.rockets.length);
    var launchCount = Math.min(count - 1, room);
    for (var s = 0; s < launchCount; s++) {
      var spread = launchCount > 1 ? ((s / (launchCount - 1)) - 0.5) * 0.68 : (s === 0 ? -0.26 : 0.26);
      var tx = w * (0.5 + spread) + (Math.random() - 0.5) * 24;
      var ty = h * (0.04 + Math.random() * 0.28) - 18;
      var color = FIREWORK_PALETTE[(s + 1) % FIREWORK_PALETTE.length];
      fxState.rockets.push({
        sx: originX,
        sy: originY,
        x: originX,
        y: originY,
        px: originX,
        py: originY,
        tx: tx,
        ty: ty,
        color: color,
        delay: 0.05 + s * 0.085,
        age: 0,
        life: 0.16 + Math.random() * 0.06,
        intensity: intensity || 1
      });
    }
    ensureMainLoop();
  }

  function triggerBoardComboImpact(withFlash, withBump) {
    if (!dom.boardContainer) return;
    if (withBump && !fxCtx) {
      restartCssAnim(dom.boardContainer, 'is-impact-bump', 'impactBump', 260);
    }
    if (withFlash) {
      fxState.borderFlashAlpha = 0.85;
      fxState.borderFlashColor = '#D47353';
      triggerBoardFlash(0.18, '#FFF5DC');
      ensureMainLoop();
    }
  }

  function spawnCallout(text, xPx, yPx, variant, delaySec) {
    if (!fxCtx) return;
    var geo = cachedGeo || getBoardGeometry();
    var layerW = geo.layerWidth || 380;
    var layerH = geo.layerHeight || 380;
    var compact = isCompactCached;
    var delay = Math.max(0, delaySec || 0);
    var txtStr = String(text || '');

    var pointMeta = spriteCache.pointDigitMeta;
    if (variant === 'points' && pointMeta && pointMeta.compact === compact) {
      var sumAdv = 0;
      var allFound = txtStr.length > 0;
      for (var pi = 0; pi < txtStr.length; pi++) {
        var g = spriteCache.pointDigits[txtStr.charAt(pi)];
        if (!g) {
          allFound = false;
          break;
        }
        sumAdv += g.adv;
      }
      if (allFound) {
        var halfW = sumAdv * pointMeta.peakScale * 0.5;
        var clampedX = Math.max(halfW + 6, Math.min(layerW - halfW - 6, xPx));
        var clampedY = Math.max(26, Math.min(layerH - 22, yPx));
        var tiltRad = ((Math.random() - 0.5) * pointMeta.tiltRange) * (Math.PI / 180);

        for (var ci = 0; ci < fxState.callouts.length; ci++) {
          var prevC = fxState.callouts[ci];
          if (Math.abs(prevC.x - clampedX) < 76 && Math.abs(prevC.y - clampedY) < 28) {
            prevC.y -= 28;
          }
        }

        fxState.callouts.push({
          isPointDigits: true,
          text: txtStr,
          totalW: sumAdv,
          meta: pointMeta,
          x: clampedX,
          y: clampedY,
          tiltRad: tiltRad,
          delay: delay,
          age: 0,
          life: pointMeta.life
        });
        ensureMainLoop();
        return;
      }
    }

    var key = (variant || 'points') + '|' + txtStr + '|' + (compact ? 'c' : 'd');
    var sprite = spriteCache.callouts[key];
    var estHalfW = sprite ? sprite.halfScaledW : (compact ? 72 : 84);
    var cX = Math.max(estHalfW + 6, Math.min(layerW - estHalfW - 6, xPx));
    var cY = Math.max(26, Math.min(layerH - 22, yPx));
    var cTiltRange = sprite ? sprite.tiltRange : (variant === 'perfect' ? 0 : (variant === 'multi' ? 6.5 : 4.2));
    var cTiltRad = ((Math.random() - 0.5) * cTiltRange) * (Math.PI / 180);

    if ((variant === 'multi' || variant === 'perfect' || variant === 'combo') && fxState.particles.length < getMaxParticleBudget()) {
      for (var s = 0; s < 4; s++) {
        var ang = (Math.PI * 2 * s) / 4 + 0.4;
        var sx = cX + Math.cos(ang) * Math.min(estHalfW * 0.65, 34);
        var sy = cY + Math.sin(ang) * 14;
        fxState.particles.push({
          kind: 'star',
          x: sx,
          y: sy,
          px: sx,
          py: sy,
          vx: Math.cos(ang) * 44,
          vy: Math.sin(ang) * 32 - 20,
          gravity: 110,
          drag: 0.92,
          size: variant === 'perfect' ? 5.2 : 4.2,
          color: s % 2 === 0 ? '#FFF4DC' : '#F4C86A',
          rot: Math.random() * Math.PI,
          vrot: 6,
          age: 0,
          life: 0.42
        });
      }
    }

    for (var cj = 0; cj < fxState.callouts.length; cj++) {
      var prevCJ = fxState.callouts[cj];
      if (Math.abs(prevCJ.x - cX) < 76 && Math.abs(prevCJ.y - cY) < 28) {
        prevCJ.y -= 28;
      }
    }

    if (!sprite && delay > 0) {
      fxState.callouts.push({
        isLazy: true,
        sprite: null,
        text: txtStr,
        variant: variant,
        layerW: layerW,
        x: cX,
        y: cY,
        tiltRad: cTiltRad,
        delay: delay,
        age: 0,
        life: variant === 'perfect' ? 1.18 : (variant === 'multi' ? 1.0 : 0.96)
      });
    } else {
      if (!sprite) {
        sprite = getOrCreateCalloutSprite(txtStr, variant, layerW, fxState.dpr || 1.25);
        cX = Math.max(sprite.halfScaledW + 6, Math.min(layerW - sprite.halfScaledW - 6, xPx));
      }
      fxState.callouts.push({
        sprite: sprite,
        x: cX,
        y: cY,
        tiltRad: cTiltRad,
        delay: delay,
        age: 0,
        life: sprite.life
      });
    }
    ensureMainLoop();
  }

  function getCellCenterRelative(row, col) {
    var geo = getBoardGeometry();
    return {
      x: (geo.originLeft - geo.layerLeft) + col * geo.pitch + geo.cellSize / 2,
      y: (geo.originTop - geo.layerTop) + row * geo.pitch + geo.cellSize / 2
    };
  }

  function showBoardToast(message, durationMs) {
    if (!dom.boardToast) return;
    if (toastTimer) {
      clearTimeout(toastTimer);
      toastTimer = null;
    }
    dom.boardToast.textContent = message;
    dom.boardToast.hidden = false;
    if (durationMs && durationMs > 0) {
      toastTimer = setTimeout(function () {
        dom.boardToast.hidden = true;
        toastTimer = null;
      }, durationMs);
    }
  }

  function hideBoardToast() {
    if (toastTimer) {
      clearTimeout(toastTimer);
      toastTimer = null;
    }
    if (dom.boardToast) {
      dom.boardToast.hidden = true;
    }
  }

  // ---------- Unified Pointer Drag & Drop (Instant Pickup + Forgiving Snap + Coalesced Tracking) ----------

  function initDragGhostCanvas() {
    if (!dom.dragGhost || !dom.dragGhostCanvas) return;
    try {
      ghostCtx = dom.dragGhostCanvas.getContext('2d', { alpha: true }) ||
        dom.dragGhostCanvas.getContext('2d');
    } catch (e) {
      ghostCtx = null;
    }
    dom.dragGhost.classList.remove('is-visible', 'is-returning');
    dom.dragGhost.style.transform = 'translate3d(-9999px, -9999px, 0)';
  }

  function resizeDragGhostCanvas(geo) {
    if (!dom.dragGhost || !dom.dragGhostCanvas || !geo || geo.cellSize <= 1) return;
    if (!ghostCtx) {
      initDragGhostCanvas();
    }
    var boxCss = Math.ceil(5 * geo.cellSize + 4 * geo.gap + 36);
    var rawDpr = root.devicePixelRatio || 1;
    var dpr = isCompactCached ? Math.min(1.5, rawDpr) : Math.min(2, rawDpr);
    if (Math.abs(boxCss - ghostBoxCss) < 1 && Math.abs(dpr - ghostDpr) < 0.05) {
      return;
    }
    ghostBoxCss = boxCss;
    ghostDpr = dpr;
    dom.dragGhost.style.width = boxCss + 'px';
    dom.dragGhost.style.height = boxCss + 'px';
    dom.dragGhostCanvas.width = Math.max(1, Math.round(boxCss * dpr));
    dom.dragGhostCanvas.height = Math.max(1, Math.round(boxCss * dpr));
  }

  function buildDragGhost(piece, geo) {
    var ghost = dom.dragGhost;
    var width = piece.cols * geo.cellSize + Math.max(0, piece.cols - 1) * geo.gap;
    var height = piece.rows * geo.cellSize + Math.max(0, piece.rows - 1) * geo.gap;

    if (!ghostCtx || ghostBoxCss < Math.max(width, height) + 24) {
      resizeDragGhostCanvas(geo);
    }
    if (Math.abs(geo.cellSize - spriteCache.cellSize) > 0.4) {
      buildTileSprites(geo.cellSize, fxState.dpr || ghostDpr);
    }

    var offsetX = (ghostBoxCss - width) * 0.5;
    var offsetY = (ghostBoxCss - height) * 0.5;

    if (ghostCtx) {
      var dpr = ghostDpr || 1;
      ghostCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ghostCtx.clearRect(0, 0, ghostBoxCss, ghostBoxCss);

      var tileSprite = spriteCache.tiles[piece.color];
      var cells = piece.cells;
      var pitch = geo.pitch;
      var cellSize = geo.cellSize;
      var fallbackHex = TILE_HEX[piece.color] || '#D47353';
      var shadowRad = isCompactCached ? 5.5 : 7.0;

      ghostCtx.fillStyle = 'rgba(20, 20, 19, 0.11)';
      for (var i = 0; i < cells.length; i++) {
        var cx0 = offsetX + cells[i][1] * pitch;
        var cy0 = offsetY + cells[i][0] * pitch;
        drawRoundRectPath(ghostCtx, cx0 - 1, cy0 + 7, cellSize + 2, cellSize + 2, shadowRad + 1);
        ghostCtx.fill();
      }
      ghostCtx.fillStyle = 'rgba(20, 20, 19, 0.16)';
      for (var j = 0; j < cells.length; j++) {
        var cx1 = offsetX + cells[j][1] * pitch;
        var cy1 = offsetY + cells[j][0] * pitch;
        drawRoundRectPath(ghostCtx, cx1, cy1 + 4, cellSize, cellSize, shadowRad);
        ghostCtx.fill();
      }
      for (var k = 0; k < cells.length; k++) {
        var cx = offsetX + cells[k][1] * pitch;
        var cy = offsetY + cells[k][0] * pitch;
        if (tileSprite) {
          ghostCtx.drawImage(tileSprite, cx, cy, cellSize, cellSize);
        } else {
          ghostCtx.fillStyle = fallbackHex;
          ghostCtx.fillRect(cx, cy, cellSize, cellSize);
        }
      }
    }

    if (ghost) {
      ghost.classList.remove('is-returning');
      ghost.style.opacity = '';
      ghost.classList.add('is-visible');
    }

    return { width: width, height: height, offsetX: offsetX, offsetY: offsetY };
  }

  function findSnappedPlacement(piece, ghostLeft, ghostTop, geo, currentSnap) {
    var floatCol = (ghostLeft - geo.originLeft) / geo.pitch;
    var floatRow = (ghostTop - geo.originTop) / geo.pitch;

    // Quick out-of-bounds reject with generous border margin
    if (floatRow < -1.65 || floatRow > Engine.BOARD_SIZE + 0.85 ||
        floatCol < -1.65 || floatCol > Engine.BOARD_SIZE + 0.85) {
      return null;
    }

    var baseR = Math.round(floatRow);
    var baseC = Math.round(floatCol);
    var best = null;
    var bestScore = Infinity;

    for (var dr = -1; dr <= 1; dr++) {
      for (var dc = -1; dc <= 1; dc++) {
        var r = baseR + dr;
        var c = baseC + dc;
        var dist = Math.hypot(r - floatRow, c - floatCol);
        if (dist > FORGIVING_SNAP_RADIUS) continue;

        if (!Engine.canPlace(state.board, piece, r, c)) continue;

        var effDist = dist;
        if (r === baseR && c === baseC) effDist -= 0.08;
        if (currentSnap && r === currentSnap.row && c === currentSnap.col && dist <= 0.78) {
          effDist -= 0.14;
        }
        if (effDist < bestScore) {
          bestScore = effDist;
          best = { row: r, col: c };
        }
      }
    }

    return best;
  }

  function computeDragTarget(ds, clientX, clientY) {
    var geo = ds.geo;
    var effCenterX;
    var effCenterY;

    if (ds.pointerType === 'touch') {
      var dx = clientX - ds.startX;
      var dy = clientY - ds.startY;
      effCenterX = ds.startX + dx * TOUCH_GAIN_X;
      effCenterY = ds.startY - ds.touchOffsetY + dy * TOUCH_GAIN_Y;

      var minX = geo.boardRect.left - geo.cellSize * 0.45;
      var maxX = geo.boardRect.right + geo.cellSize * 0.45;
      var minY = geo.boardRect.top - geo.cellSize * 0.45;
      var maxY = (viewportH || 844) - 20;
      if (effCenterX < minX) effCenterX = minX;
      else if (effCenterX > maxX) effCenterX = maxX;
      if (effCenterY < minY) effCenterY = minY;
      else if (effCenterY > maxY) effCenterY = maxY;
    } else {
      effCenterX = clientX;
      effCenterY = clientY;
    }

    return {
      left: effCenterX - ds.ghostWidth / 2,
      top: effCenterY - ds.ghostHeight / 2
    };
  }

  function updateDragSnapPreview(ds, rawLeft, rawTop) {
    ds.lastSnapX = rawLeft;
    ds.lastSnapY = rawTop;

    var snap = findSnappedPlacement(ds.piece, rawLeft, rawTop, ds.geo, ds.lastTarget);
    if (snap) {
      ds.lastValidSnapTime = (typeof performance !== 'undefined' && performance.now)
        ? performance.now()
        : Date.now();
      ds.lastValidSnapLeft = rawLeft;
      ds.lastValidSnapTop = rawTop;

      if (!ds.lastTarget || ds.lastTarget.row !== snap.row || ds.lastTarget.col !== snap.col) {
        ds.lastTarget = snap;
        ds.snapPop = prefersReducedMotion ? 0 : 0.032;
        var prev = applyPreview(ds.piece, snap.row, snap.col);
        Sound.playSnap();
        if (prev && (prev.clearRows.length > 0 || prev.clearCols.length > 0)) {
          var sig = prev.clearRows.join(',') + '|' + prev.clearCols.join(',');
          if (sig !== ds.lastClearSig) {
            ds.lastClearSig = sig;
            Sound.playClearPreview();
            triggerHaptic(5);
          }
        } else {
          ds.lastClearSig = '';
        }
      }
    } else if (ds.lastTarget) {
      ds.lastTarget = null;
      ds.lastClearSig = '';
      clearPreview();
    }
  }

  function applyGhostTransform(ds, x, y, scale, rotDeg) {
    var tx = x - (ds && ds.ghostOffsetX ? ds.ghostOffsetX : 0);
    var ty = y - (ds && ds.ghostOffsetY ? ds.ghostOffsetY : 0);
    var qx = Math.round(tx * 10);
    var qy = Math.round(ty * 10);
    var qs = Math.round(scale * 500);
    var qr = (rotDeg && Math.abs(rotDeg) > 0.04) ? Math.round(rotDeg * 20) : 0;
    if (ds && ds.lastQx === qx && ds.lastQy === qy && ds.lastQs === qs && ds.lastQr === qr) {
      return;
    }
    if (ds) {
      ds.lastQx = qx;
      ds.lastQy = qy;
      ds.lastQs = qs;
      ds.lastQr = qr;
    }
    if (qr !== 0) {
      dom.dragGhost.style.transform =
        'translate3d(' + (qx / 10).toFixed(1) + 'px, ' + (qy / 10).toFixed(1) + 'px, 0) rotate(' + (qr / 20).toFixed(2) + 'deg) scale(' + (qs / 500).toFixed(3) + ')';
    } else {
      dom.dragGhost.style.transform =
        'translate3d(' + (qx / 10).toFixed(1) + 'px, ' + (qy / 10).toFixed(1) + 'px, 0) scale(' + (qs / 500).toFixed(3) + ')';
    }
  }

  function stepDragFrame(ds, now, dt) {
    if (!ds || !ds.isDragging) return false;

    var elapsed = now - ds.pickupStartTime;
    var needsMoreFrames = false;

    if (elapsed < PICKUP_GLIDE_MS) {
      var t = Math.max(0, elapsed / PICKUP_GLIDE_MS);
      var eased = 1 - Math.pow(1 - t, 3);
      ds.renderX = ds.pickupX + (ds.targetX - ds.pickupX) * eased;
      ds.renderY = ds.pickupY + (ds.targetY - ds.pickupY) * eased;
      var targetPickupScale = prefersReducedMotion ? 1.0 : PICKUP_OVERSHOOT_SCALE;
      ds.renderScale = ds.startScale + (targetPickupScale - ds.startScale) * eased;
      needsMoreFrames = true;
    } else {
      ds.renderX = ds.targetX;
      ds.renderY = ds.targetY;
      var restScale = prefersReducedMotion ? 1.0 : HELD_GHOST_SCALE;
      var settleElapsed = elapsed - PICKUP_GLIDE_MS;
      var baseScale = restScale;
      if (!prefersReducedMotion && settleElapsed < 90) {
        var st = Math.min(1, settleElapsed / 90);
        baseScale = PICKUP_OVERSHOOT_SCALE + (restScale - PICKUP_OVERSHOOT_SCALE) * (1 - Math.pow(1 - st, 2));
        needsMoreFrames = true;
      }
      if (ds.snapPop > 0.002) {
        ds.snapPop *= Math.pow(0.76, dt * 60);
        if (ds.snapPop < 0.002) ds.snapPop = 0;
        else needsMoreFrames = true;
      }
      ds.renderScale = baseScale + ds.snapPop;
    }

    if (!prefersReducedMotion) {
      ds.targetTilt *= Math.pow(0.84, dt * 60);
      ds.tiltDeg += (ds.targetTilt - ds.tiltDeg) * Math.min(1, dt * 20);
      if (Math.abs(ds.tiltDeg) > 0.05 || Math.abs(ds.targetTilt) > 0.05) {
        needsMoreFrames = true;
      } else {
        ds.tiltDeg = 0;
        ds.targetTilt = 0;
      }
    } else {
      ds.tiltDeg = 0;
    }

    applyGhostTransform(ds, ds.renderX, ds.renderY, ds.renderScale, ds.tiltDeg);
    return needsMoreFrames;
  }

  function positionDragGhost(clientX, clientY) {
    if (!dragState) return;
    var ds = dragState;
    var coords = computeDragTarget(ds, clientX, clientY);
    var now = (typeof performance !== 'undefined' && performance.now) ? performance.now() : Date.now();

    if (!prefersReducedMotion && ds.prevMoveTime) {
      var dtMove = Math.max(4, now - ds.prevMoveTime);
      var vx = (coords.left - ds.prevTargetX) / dtMove;
      ds.targetTilt = Math.max(-3.0, Math.min(3.0, vx * 1.45));
    }
    ds.prevMoveTime = now;
    ds.prevTargetX = coords.left;
    ds.targetX = coords.left;
    ds.targetY = coords.top;

    if (!ds.lastTarget ||
        Math.abs(coords.left - ds.lastSnapX) >= 2.2 ||
        Math.abs(coords.top - ds.lastSnapY) >= 2.2) {
      updateDragSnapPreview(ds, coords.left, coords.top);
    }
  }

  function cancelPendingReturn() {
    if (returnTimer) {
      clearTimeout(returnTimer);
      returnTimer = null;
    }
    if (dom.dragGhost) {
      dom.dragGhost.classList.remove('is-returning');
      dom.dragGhost.style.opacity = '';
    }
    for (var i = 0; i < 3; i++) {
      if (dom.traySlots[i]) {
        dom.traySlots[i].classList.remove('is-dragging-source');
      }
    }
  }

  function cleanupDragUI(immediate) {
    if (immediate !== false) {
      cancelPendingReturn();
    }
    if (dragState) {
      if (dom.traySlots[dragState.slotIndex]) {
        dom.traySlots[dragState.slotIndex].classList.remove('is-dragging-source');
      }
      dragState.lastQx = NaN;
      dragState.lastQy = NaN;
      dragState.lastQs = NaN;
      dragState.lastQr = NaN;
    }
    if (dom.dragGhost) {
      dom.dragGhost.classList.remove('is-visible', 'is-returning');
      dom.dragGhost.style.transform = 'translate3d(-9999px, -9999px, 0)';
      dom.dragGhost.style.opacity = '';
    }
    clearPreview();
    dragState = null;
  }

  function animateReturnToTray(ds) {
    clearPreview();
    Sound.playCancel();

    var slotIdx = ds.slotIndex;
    var slotEl = dom.traySlots[slotIdx];
    var cachedRect = ds.geo && ds.geo.slotRects && ds.geo.slotRects[slotIdx];
    dragState = null;

    if (!slotEl || !dom.dragGhost || !dom.dragGhost.classList.contains('is-visible')) {
      cleanupDragUI(true);
      return;
    }

    var rect = cachedRect || slotEl.getBoundingClientRect();
    var returnLeft = (rect.left + rect.width / 2) - ds.ghostWidth / 2;
    var returnTop = (rect.top + rect.height / 2) - ds.ghostHeight / 2;
    var targetScale = ds.startScale || 0.6;

    dom.dragGhost.classList.add('is-returning');
    var nextFrame = typeof root.requestAnimationFrame === 'function'
      ? root.requestAnimationFrame
      : function (fn) { return setTimeout(fn, 0); };
    nextFrame(function () {
      if (!dom.dragGhost || !dom.dragGhost.classList.contains('is-visible')) return;
      ds.lastQx = NaN;
      applyGhostTransform(ds, returnLeft, returnTop, targetScale, 0);
      dom.dragGhost.style.opacity = '0.82';
    });

    returnTimer = setTimeout(function () {
      returnTimer = null;
      if (dom.dragGhost) {
        dom.dragGhost.classList.remove('is-returning', 'is-visible');
        dom.dragGhost.style.transform = 'translate3d(-9999px, -9999px, 0)';
        dom.dragGhost.style.opacity = '';
      }
      if (slotEl) {
        slotEl.classList.remove('is-dragging-source');
        restartCssAnim(slotEl, 'is-slot-landed', 'slotLand' + slotIdx, 190);
      }
    }, 135);
  }

  function resolveTraySlotFromPoint(clientX, clientY, targetEl) {
    var slotEl = targetEl && targetEl.closest ? targetEl.closest('.tray-slot') : null;
    if (slotEl) {
      var directIdx = parseInt(slotEl.getAttribute('data-slot'), 10);
      if (directIdx >= 0 && directIdx < 3) {
        var directPiece = state.tray[directIdx];
        if (directPiece && Engine.hasValidPlacement(state.board, directPiece)) {
          return directIdx;
        }
      }
    }

    // Nearest playable slot fallback inside dock gap/padding
    var geo = getBoardGeometry(false);
    var trayRect = geo.trayRect;
    if (!trayRect) return -1;
    if (clientY < trayRect.top - 26 || clientY > trayRect.bottom + 30) {
      return -1;
    }

    var bestIdx = -1;
    var bestDist = Infinity;
    for (var i = 0; i < 3; i++) {
      var p = state.tray[i];
      if (!p || !Engine.hasValidPlacement(state.board, p)) continue;
      var sRect = geo.slotRects && geo.slotRects[i];
      if (!sRect) continue;
      var cx = sRect.left + sRect.width / 2;
      var dist = Math.abs(clientX - cx);
      if (dist <= 115 && dist < bestDist) {
        bestDist = dist;
        bestIdx = i;
      }
    }
    return bestIdx;
  }

  function handleTrayPointerDown(e) {
    if (isAnimatingClear || isGameOverFlow) return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;

    Sound.unlock();

    var slotIndex = resolveTraySlotFromPoint(e.clientX, e.clientY, e.target);
    if (slotIndex === -1) return;

    var piece = state.tray[slotIndex];
    if (!piece) return;

    e.preventDefault();
    cancelPendingReturn();
    if (dragState) {
      cleanupDragUI(true);
    }

    var slotEl = dom.traySlots[slotIndex];
    var geo = getBoardGeometry(false);
    var sourceRect = (geo.slotRects && geo.slotRects[slotIndex]) || slotEl.getBoundingClientRect();

    if (selectedSlot !== null) {
      selectedSlot = null;
      renderTray();
    }

    var size = buildDragGhost(piece, geo);
    var estPieceH = size.height;
    var touchLift = e.pointerType === 'touch'
      ? Math.round(Math.min(118, Math.max(76, geo.cellSize * 1.65 + estPieceH * 0.34)))
      : 0;

    var startScale = Math.max(0.45, Math.min(0.85, (sourceRect.width * 0.56) / Math.max(1, size.width)));
    var initX = (sourceRect.left + sourceRect.width / 2) - size.width / 2;
    var initY = (sourceRect.top + sourceRect.height / 2) - size.height / 2;
    var now = (typeof performance !== 'undefined' && performance.now) ? performance.now() : Date.now();

    if (slotEl) {
      slotEl.classList.remove('is-slot-landed');
      slotEl.classList.add('is-dragging-source');
    }

    dragState = {
      slotIndex: slotIndex,
      piece: piece,
      pointerId: e.pointerId,
      pointerType: e.pointerType || 'mouse',
      startX: e.clientX,
      startY: e.clientY,
      pendingX: e.clientX,
      pendingY: e.clientY,
      moveDirty: false,
      downTime: now,
      maxTravelSq: 0,
      touchOffsetY: touchLift,
      isDragging: true,
      geo: geo,
      ghostWidth: size.width,
      ghostHeight: size.height,
      ghostOffsetX: size.offsetX,
      ghostOffsetY: size.offsetY,
      startScale: startScale,
      pickupX: initX,
      pickupY: initY,
      pickupStartTime: now,
      prevMoveTime: now,
      prevTargetX: initX,
      renderX: initX,
      renderY: initY,
      renderScale: startScale,
      snapPop: 0,
      tiltDeg: 0,
      targetTilt: 0,
      targetX: 0,
      targetY: 0,
      lastQx: NaN,
      lastQy: NaN,
      lastQs: NaN,
      lastQr: NaN,
      lastTarget: null,
      lastSnapX: -9999,
      lastSnapY: -9999,
      lastValidSnapTime: 0,
      lastValidSnapLeft: 0,
      lastValidSnapTop: 0,
      lastClearSig: ''
    };

    var coords = computeDragTarget(dragState, e.clientX, e.clientY);
    dragState.targetX = coords.left;
    dragState.targetY = coords.top;
    dragState.prevTargetX = coords.left;
    applyGhostTransform(dragState, dragState.renderX, dragState.renderY, dragState.renderScale, 0);

    updateDragSnapPreview(dragState, coords.left, coords.top);
    ensureMainLoop();
    Sound.playPickup(slotIndex);
    triggerHaptic(6);
  }

  function handleGlobalPointerMove(e) {
    if (!dragState || e.pointerId !== dragState.pointerId) return;

    var cx = e.clientX;
    var cy = e.clientY;
    if (typeof e.getCoalescedEvents === 'function') {
      var coalesced = e.getCoalescedEvents();
      if (coalesced && coalesced.length > 0) {
        var lastEv = coalesced[coalesced.length - 1];
        cx = lastEv.clientX;
        cy = lastEv.clientY;
      }
    }

    var dx = cx - dragState.startX;
    var dy = cy - dragState.startY;
    var distSq = dx * dx + dy * dy;
    if (distSq > dragState.maxTravelSq) {
      dragState.maxTravelSq = distSq;
    }

    dragState.pendingX = cx;
    dragState.pendingY = cy;
    dragState.moveDirty = true;
    ensureMainLoop();
  }

  function handleGlobalPointerUp(e) {
    if (!dragState || e.pointerId !== dragState.pointerId) return;

    var ds = dragState;
    var slotIndex = ds.slotIndex;
    var now = (typeof performance !== 'undefined' && performance.now) ? performance.now() : Date.now();

    var finalCoords = computeDragTarget(ds, e.clientX, e.clientY);
    var target = findSnappedPlacement(ds.piece, finalCoords.left, finalCoords.top, ds.geo, ds.lastTarget);

    // Thumb-lift slip guard: preserve recent valid snap within 55ms if finger rocked slightly at lift
    if (!target && ds.lastTarget && (now - ds.lastValidSnapTime) <= 55) {
      var slipDist = Math.hypot(finalCoords.left - ds.lastValidSnapLeft, finalCoords.top - ds.lastValidSnapTop);
      if (slipDist <= ds.geo.cellSize * 0.78 && Engine.canPlace(state.board, ds.piece, ds.lastTarget.row, ds.lastTarget.col)) {
        target = ds.lastTarget;
      }
    }

    // Stationary tap-to-select fallback when user taps a tray piece cleanly without dragging
    if (!target && ds.maxTravelSq < 49 && (now - ds.downTime) < 210) {
      cleanupDragUI(true);
      toggleSelectSlot(slotIndex);
      return;
    }

    if (target) {
      cleanupDragUI(true);
      commitPlacement(slotIndex, target.row, target.col);
    } else {
      animateReturnToTray(ds);
    }
  }

  function handleGlobalPointerCancel(e) {
    if (!dragState) return;
    if (e && dragState.pointerId !== e.pointerId) return;
    animateReturnToTray(dragState);
  }

  function toggleSelectSlot(slotIndex) {
    if (isAnimatingClear || isGameOverFlow) return;
    var piece = state.tray[slotIndex];
    if (!piece || !Engine.hasValidPlacement(state.board, piece)) return;

    clearPreview();
    if (selectedSlot === slotIndex) {
      selectedSlot = null;
    } else {
      selectedSlot = slotIndex;
      Sound.playPickup(slotIndex);
    }
    renderTray();
  }

  function resolveClickAnchor(piece, row, col) {
    // Prefer exact top-left anchor if valid, otherwise center-anchored
    if (Engine.canPlace(state.board, piece, row, col)) {
      return { row: row, col: col };
    }
    var cr = row - Math.floor(piece.rows / 2);
    var cc = col - Math.floor(piece.cols / 2);
    if (Engine.canPlace(state.board, piece, cr, cc)) {
      return { row: cr, col: cc };
    }
    // Check small 1-cell neighborhood around centered anchor
    var offsets = [
      [0, -1], [0, 1], [-1, 0], [1, 0],
      [-1, -1], [-1, 1], [1, -1], [1, 1]
    ];
    for (var i = 0; i < offsets.length; i++) {
      var nr = cr + offsets[i][0];
      var nc = cc + offsets[i][1];
      if (Engine.canPlace(state.board, piece, nr, nc)) {
        return { row: nr, col: nc };
      }
    }
    return null;
  }

  function handleBoardPointerMove(e) {
    if (dragState || selectedSlot === null || isAnimatingClear || isGameOverFlow) return;
    var target = e.target.closest('.board-cell');
    if (!target) {
      clearPreview();
      return;
    }
    var r = parseInt(target.getAttribute('data-row'), 10);
    var c = parseInt(target.getAttribute('data-col'), 10);
    var piece = state.tray[selectedSlot];
    if (!piece) return;

    var anchor = resolveClickAnchor(piece, r, c);
    if (anchor) {
      applyPreview(piece, anchor.row, anchor.col);
    } else {
      clearPreview();
    }
  }

  function handleBoardClick(e) {
    if (dragState || selectedSlot === null || isAnimatingClear || isGameOverFlow) return;
    var target = e.target.closest('.board-cell');
    if (!target) return;

    var r = parseInt(target.getAttribute('data-row'), 10);
    var c = parseInt(target.getAttribute('data-col'), 10);
    var piece = state.tray[selectedSlot];
    if (!piece) return;

    var anchor = resolveClickAnchor(piece, r, c);
    if (anchor) {
      var slotIdx = selectedSlot;
      selectedSlot = null;
      clearPreview();
      commitPlacement(slotIdx, anchor.row, anchor.col);
    }
  }

  // ---------- Core Move Commit & Refill ----------

  function isTrayEmpty(tray) {
    return !tray[0] && !tray[1] && !tray[2];
  }

  function clearJustPlacedNodes() {
    if (justPlacedTimer) {
      clearTimeout(justPlacedTimer);
      justPlacedTimer = null;
    }
    for (var i = 0; i < justPlacedNodes.length; i++) {
      justPlacedNodes[i].classList.remove('is-just-placed');
    }
    justPlacedNodes.length = 0;
  }

  function scheduleJustPlacedCleanup() {
    if (justPlacedNodes.length === 0) return;
    justPlacedTimer = setTimeout(clearJustPlacedNodes, 220);
  }

  function commitPlacement(slotIndex, row, col) {
    var piece = state.tray[slotIndex];
    if (!piece) return;

    var res = Engine.applyMove(state.board, piece, row, col, state.combo, state.movesSinceClear);
    if (!res.valid) return;

    Sound.playPlace(piece.cells.length);
    triggerHaptic(8);

    // Update logical state immediately
    var prevBest = state.bestScore;
    var justBrokeRecord = false;
    state.board = res.board;
    state.tray[slotIndex] = null;
    state.score += res.totalPoints;
    if (state.score > state.bestScore) {
      state.bestScore = state.score;
      if (hadBestToBeat && !brokeRecordThisRun && prevBest > 0) {
        brokeRecordThisRun = true;
        justBrokeRecord = true;
      }
    }
    state.combo = res.nextCombo;
    state.movesSinceClear = res.nextMovesSinceClear;
    selectedSlot = null;

    var midIdx = Math.floor(res.placedCells.length / 2);
    var midCell = res.placedCells[midIdx] || { row: row, col: col };
    var center = getCellCenterRelative(midCell.row, midCell.col);
    var dirX = (midCell.col - 3.5) / 3.5;
    var dirY = (midCell.row - 3.5) / 3.5;

    updateScoreUI(false);

    var geo = getBoardGeometry();

    if (justBrokeRecord) {
      setTimeout(function () { Sound.playNewBest(); }, 110);
      if (dom.bestPill) {
        restartCssAnim(dom.bestPill, 'is-new-best', 'newBestPill', 580);
      }
      spawnFireworks(geo.layerWidth / 2, geo.layerHeight * 0.25, 3, 2);
      spawnCallout('KỶ LỤC MỚI · NEW BEST!', geo.layerWidth / 2, Math.max(46, geo.layerHeight * 0.22), 'perfect', 0.04);
    }

    var needsRefill = isTrayEmpty(state.tray);
    clearJustPlacedNodes();

    if (res.lineCount > 0) {
      Sound.playClear(res.lineCount, res.nextCombo);
      triggerHaptic(res.lineCount >= 2 || res.nextCombo >= 2 ? [12, 20, 16] : 14);
      if (res.allClear) {
        Sound.playAllClear();
      }

      // Sync DOM board immediately (0ms input lockout!), while Canvas renders 120fps tile shatter + shake
      renderBoard(false);

      // Pop-animate any placed cells that were not part of the cleared lines (zero per-cell timer closure)
      for (var p = 0; p < res.placedCells.length; p++) {
        var sp = res.placedCells[p];
        if (res.board[sp.row][sp.col] !== null) {
          var sCel = cellEls[sp.row][sp.col];
          sCel.classList.add('is-just-placed');
          justPlacedNodes.push(sCel);
        }
      }
      scheduleJustPlacedCleanup();

      var isComboClear = res.nextCombo >= 2;
      var isMajorClear = res.lineCount >= 2 || res.allClear;
      var isMegaClear = res.allClear || res.lineCount >= 3 || res.nextCombo >= 4;

      if (isMegaClear) {
        triggerBoardShake('mega', dirX, dirY);
        triggerBoardFlash(0.24, '#FFF6E0');
      } else if (isMajorClear || isComboClear) {
        triggerBoardShake('clear2', dirX, dirY);
        triggerBoardFlash(0.15, '#FFF5DF');
      } else {
        triggerBoardShake('clear1', dirX, dirY);
      }

      spawnClearingTilesFx(res.clearedCells, piece.color, midCell, geo);
      spawnClearBeams(res.clearRows, res.clearCols, piece.color, geo, midCell);
      spawnCeramicParticles(res.clearedCells, false);
      spawnShockwave(center.x, center.y, isMegaClear ? 132 : (isMajorClear ? 108 : 78), TILE_HEX[piece.color] || '#D47353', isMajorClear ? 3.2 : 2.6);
      if (isMajorClear || isComboClear) {
        spawnShockwave(center.x, center.y, 146, '#F4C86A', 2.0);
      }

      triggerBoardComboImpact(isComboClear || isMajorClear, isComboClear || isMajorClear);

      if (res.allClear) {
        spawnFireworks(geo.layerWidth / 2, geo.layerHeight * 0.48, 5, 4);
      } else if (isMajorClear || isComboClear) {
        var shells = Math.min(4, Math.max(res.lineCount, res.nextCombo));
        spawnFireworks(center.x, center.y, shells, Math.min(4, shells));
      }

      // Non-overlapping staggered arcade pop-up typography ("chữ bắn lên")
      var hasPraise = res.allClear || res.lineCount >= 2;
      var hasComboBanner = res.nextCombo >= 2;
      var anchorY = Math.max(76, Math.min((geo.layerHeight || 380) - 44, center.y));

      spawnCallout('+' + res.totalPoints, center.x, anchorY + (hasPraise || hasComboBanner ? 22 : -4), 'points', 0.03);

      if (res.allClear) {
        spawnCallout('ALL CLEAR! +300', (geo.layerWidth || 380) / 2, (geo.layerHeight || 380) * 0.44, 'perfect', 0);
      } else if (res.lineCount >= 2) {
        var label = res.lineCount === 2 ? 'GREAT!'
          : (res.lineCount === 3 ? 'AMAZING!'
          : (res.lineCount === 4 ? 'EXCELLENT!' : 'UNBELIEVABLE!'));
        spawnCallout(label, center.x, Math.max(46, anchorY - 26), 'multi', 0);
      }

      if (hasComboBanner) {
        var comboText = res.nextCombo >= 3 ? ('COMBO ×' + res.nextCombo + ' ★') : ('COMBO ×' + res.nextCombo);
        var comboY = hasPraise ? Math.max(24, anchorY - 70) : Math.max(40, anchorY - 26);
        spawnCallout(comboText, center.x, comboY, 'combo', hasPraise ? 0.075 : 0);
      }

      // Immediate refill / next move with 0ms dead-zone
      finishPostMove(needsRefill);
    } else {
      // Non-clearing placement: tactile ceramic thud + micro spark + zero-closure pop
      triggerBoardShake('place', dirX, dirY);
      spawnPlaceSparks(res.placedCells, piece.color, geo);

      for (var i = 0; i < res.placedCells.length; i++) {
        var pc = res.placedCells[i];
        var cel = cellEls[pc.row][pc.col];
        clearAllColorClasses(cel);
        cel.classList.add('is-filled', 'tile-' + piece.color, 'is-just-placed');
        renderedBoard[pc.row][pc.col] = res.board[pc.row][pc.col];
        justPlacedNodes.push(cel);
      }
      scheduleJustPlacedCleanup();
      finishPostMove(needsRefill);
    }
  }

  function triggerTrayDealAnimation() {
    if (!dom.pieceTray) return;
    restartCssAnim(dom.pieceTray, 'is-dealing', 'trayDeal', 380);
  }

  function finishPostMove(needsRefill) {
    if (needsRefill) {
      state.tray = Engine.generateTray(state.board, state.score);
      Sound.playTrayDeal();
    }
    renderTray();
    if (needsRefill) {
      triggerTrayDealAnimation();
    }
    scheduleSave();

    if (!Engine.hasAnyValidMove(state.board, state.tray)) {
      triggerGameOverFlow();
    }
  }

  // ---------- Game Over & Bilingual Quiz Flow ----------

  function triggerGameOverFlow() {
    if (isGameOverFlow) return;
    isGameOverFlow = true;
    selectedSlot = null;
    cleanupDragUI(true);
    renderTray();

    Sound.playGameOver();
    triggerHaptic([18, 36, 22]);

    if (fxCtx) {
      triggerBoardShake('gameover', 1, 0);
    } else if (dom.boardContainer) {
      restartCssAnim(dom.boardContainer, 'is-gameover-shake', 'gameOverShake', 540);
    }

    showBoardToast('Hết nước đi · No more moves', 0);

    if (gameOverTimer) clearTimeout(gameOverTimer);
    gameOverTimer = setTimeout(function () {
      gameOverTimer = null;
      hideBoardToast();
      openQuizModal({ isPractice: false });
    }, 550);
  }

  function getScopedQuestions() {
    var activeSet = {};
    for (var i = 0; i < state.activeChapters.length; i++) {
      activeSet[state.activeChapters[i]] = true;
    }
    var list = QUESTIONS.filter(function (q) { return !!activeSet[q.chapterId]; });
    return list.length > 0 ? list : QUESTIONS;
  }

  function pickNextQuestion() {
    var scoped = getScopedQuestions();
    if (scoped.length === 0) return null;

    var scopedMap = {};
    for (var i = 0; i < scoped.length; i++) {
      scopedMap[scoped[i].id] = true;
    }

    // Filter queue to currently scoped questions
    state.queue = state.queue.filter(function (id) { return !!scopedMap[id]; });

    if (state.queue.length === 0) {
      // Rebuild shuffled queue and gently surface unreviewed missed questions near the front
      var allIds = scoped.map(function (q) { return q.id; });
      var missedInScope = state.mistakes
        .map(function (m) { return m.questionId; })
        .filter(function (id) { return !!scopedMap[id]; });

      var missedSet = {};
      for (var m = 0; m < missedInScope.length; m++) missedSet[missedInScope[m]] = true;

      var remaining = shuffleArray(allIds.filter(function (id) { return !missedSet[id]; }));
      var resurfaced = shuffleArray(missedInScope);

      // Interleave resurfaced mistakes gently (every 2nd-3rd slot) instead of dumping all at once
      var merged = [];
      var rIdx = 0;
      var mIdx = 0;
      while (rIdx < remaining.length || mIdx < resurfaced.length) {
        if (mIdx < resurfaced.length) merged.push(resurfaced[mIdx++]);
        if (rIdx < remaining.length) merged.push(remaining[rIdx++]);
        if (rIdx < remaining.length) merged.push(remaining[rIdx++]);
      }

      if (merged.length > 1 && merged[0] === lastQuestionId) {
        var first = merged.shift();
        merged.push(first);
      }
      state.queue = merged;
    }

    var nextId = state.queue.shift();
    if (nextId === lastQuestionId && state.queue.length > 0) {
      state.queue.push(nextId);
      nextId = state.queue.shift();
    }

    lastQuestionId = nextId;
    saveState();
    return QUESTION_MAP[nextId] || scoped[0];
  }

  function openQuizModal(opts) {
    var isPractice = !!(opts && opts.isPractice);
    var question = pickNextQuestion();
    if (!question) {
      restartGame();
      return;
    }

    var shuffledOrder = shuffleArray([0, 1, 2, 3]);
    var correctDisplayIdx = shuffledOrder.indexOf(question.answerIndex);

    currentQuiz = {
      question: question,
      shuffledOrder: shuffledOrder,
      correctDisplayIdx: correctDisplayIdx,
      answered: false,
      isPractice: isPractice
    };

    applyLangMode(state.langMode);

    var chapter = CHAPTER_MAP[question.chapterId];
    if (dom.quizStatusKicker) {
      dom.quizStatusKicker.textContent = isPractice
        ? 'LUYỆN TẬP THÊM · PRACTICE THEORY'
        : 'HẾT NƯỚC ĐI · THỬ THÁCH VI MÔ';
    }
    if (dom.quizRunSummary) {
      dom.quizRunSummary.textContent = isPractice
        ? 'Ôn luyện thêm lý thuyết Ch. 1–14 (không Hồi sinh ở lượt luyện tập)'
        : ('Điểm hiện tại: ' + state.score.toLocaleString('en-US') + ' · Trả lời đúng để Hồi sinh & dọn bảng');
    }

    if (dom.quizChapterBadge) {
      dom.quizChapterBadge.textContent = chapter
        ? (chapter.shortCode + ' · ' + chapter.titleVi)
        : question.chapterId.toUpperCase();
    }
    if (dom.quizTopicTag) {
      dom.quizTopicTag.textContent = question.topicVi + (question.topicEn ? ' · ' + question.topicEn : '');
    }

    if (dom.quizStemVi) dom.quizStemVi.textContent = question.questionVi;
    if (dom.quizStemEn) dom.quizStemEn.textContent = question.questionEn;

    for (var i = 0; i < dom.quizOptionBtns.length; i++) {
      var btn = dom.quizOptionBtns[i];
      var origIdx = shuffledOrder[i];
      var opt = question.options[origIdx] || { vi: '', en: '' };

      btn.disabled = false;
      btn.classList.remove('is-correct', 'is-wrong', 'is-dimmed');
      btn.setAttribute('data-index', String(i));

      var letterEl = btn.querySelector('.opt-letter');
      var viEl = btn.querySelector('.opt-vi');
      var enEl = btn.querySelector('.opt-en');
      if (letterEl) letterEl.textContent = LETTERS[i];
      if (viEl) viEl.textContent = opt.vi;
      if (enEl) enEl.textContent = opt.en;
    }

    if (dom.quizFeedback) {
      dom.quizFeedback.hidden = true;
      dom.quizFeedback.classList.remove('is-correct', 'is-wrong');
    }
    if (dom.quizActions) {
      dom.quizActions.hidden = true;
    }

    // Close other overlays if open
    if (dom.scopeModal) dom.scopeModal.hidden = true;
    if (dom.journalDrawer) dom.journalDrawer.hidden = true;

    dom.quizModal.hidden = false;
    if (dom.quizCard) dom.quizCard.scrollTop = 0;
  }

  function recordMistake(questionId) {
    var existingIdx = -1;
    for (var i = 0; i < state.mistakes.length; i++) {
      if (state.mistakes[i].questionId === questionId) {
        existingIdx = i;
        break;
      }
    }
    if (existingIdx !== -1) {
      var existing = state.mistakes.splice(existingIdx, 1)[0];
      existing.wrongCount = (existing.wrongCount || 1) + 1;
      existing.lastMissedAt = Date.now();
      state.mistakes.unshift(existing);
    } else {
      state.mistakes.unshift({
        questionId: questionId,
        wrongCount: 1,
        lastMissedAt: Date.now()
      });
    }
  }

  function handleQuizOptionClick(displayIdx) {
    if (!currentQuiz || currentQuiz.answered) return;
    currentQuiz.answered = true;

    var q = currentQuiz.question;
    var isCorrect = displayIdx === currentQuiz.correctDisplayIdx;

    // Lock all option buttons & apply state classes
    for (var i = 0; i < dom.quizOptionBtns.length; i++) {
      var btn = dom.quizOptionBtns[i];
      btn.disabled = true;
      if (isCorrect) {
        if (i === displayIdx) {
          btn.classList.add('is-correct');
        } else {
          btn.classList.add('is-dimmed');
        }
      } else {
        if (i === displayIdx) {
          btn.classList.add('is-wrong');
        } else if (i === currentQuiz.correctDisplayIdx) {
          btn.classList.add('is-correct');
        } else {
          btn.classList.add('is-dimmed');
        }
      }
    }

    // Update statistics
    state.stats.answered = (state.stats.answered || 0) + 1;
    if (!state.stats.byChapter[q.chapterId]) {
      state.stats.byChapter[q.chapterId] = { answered: 0, correct: 0 };
    }
    state.stats.byChapter[q.chapterId].answered += 1;

    if (isCorrect) {
      Sound.playQuizCorrect();
      state.stats.correct = (state.stats.correct || 0) + 1;
      state.stats.streak = (state.stats.streak || 0) + 1;
      if (state.stats.streak > (state.stats.bestStreak || 0)) {
        state.stats.bestStreak = state.stats.streak;
      }
      state.stats.byChapter[q.chapterId].correct += 1;
    } else {
      Sound.playQuizWrong();
      state.stats.streak = 0;
      recordMistake(q.id);
    }

    // Feedback block
    if (dom.quizFeedback) {
      dom.quizFeedback.classList.toggle('is-correct', isCorrect);
      dom.quizFeedback.classList.toggle('is-wrong', !isCorrect);
      dom.quizFeedback.hidden = false;
    }
    if (dom.quizVerdict) {
      if (isCorrect && !currentQuiz.isPractice) {
        dom.quizVerdict.textContent = 'Chính xác! Bạn đủ điều kiện Hồi sinh & dọn vùng bảng dày nhất · Correct! Revive unlocked';
      } else if (isCorrect) {
        dom.quizVerdict.textContent = 'Chính xác! Kiến thức vững vàng · Correct!';
      } else {
        dom.quizVerdict.textContent = 'Chưa chính xác · Đã lưu vào Sổ tay ôn tập · Not quite — saved to Study Journal';
      }
    }
    if (dom.quizExpVi) dom.quizExpVi.textContent = q.explanationVi || '';
    if (dom.quizExpEn) dom.quizExpEn.textContent = q.explanationEn || '';

    // Action buttons
    var canRevive = isCorrect && !currentQuiz.isPractice;
    if (dom.btnQuizRevive) {
      dom.btnQuizRevive.hidden = !canRevive;
      dom.btnQuizRevive.disabled = !canRevive;
    }
    if (dom.btnQuizPractice) {
      dom.btnQuizPractice.hidden = canRevive;
    }
    if (dom.btnQuizNewGame) {
      dom.btnQuizNewGame.hidden = false;
    }
    if (dom.quizActions) {
      dom.quizActions.hidden = false;
    }

    updateAccuracyAndBadges();
    saveState();
  }

  function handleRevive() {
    if (!currentQuiz || !currentQuiz.answered || currentQuiz.isPractice) return;
    if (dom.btnQuizRevive && dom.btnQuizRevive.disabled) return;

    dom.quizModal.hidden = true;
    currentQuiz = null;
    isGameOverFlow = false;
    isAnimatingClear = true;

    var rev = Engine.reviveBoard(state.board);
    Sound.playRevive();

    // Measure static board before procedural shake starts
    var geoRev = getBoardGeometry(true);
    var rx = (geoRev.layerWidth || 380) / 2;
    var ry = (geoRev.layerHeight || 380) * 0.46;

    state.board = rev.board;
    renderBoard(false);

    spawnClearingTilesFx(rev.clearedCells, 'terracotta', { row: 3.5, col: 3.5 }, geoRev);
    spawnCeramicParticles(rev.clearedCells, true);
    spawnShockwave(rx, ry, 145, '#D47353', 3.4);
    spawnFireworks(rx, ry, 4, 3);
    triggerBoardShake('mega', 0, 1);
    triggerBoardFlash(0.26, '#FFF4DC');
    triggerBoardComboImpact(true, true);
    spawnCallout('REVIVE BLAST!', rx, ry, 'perfect', 0);

    state.revivesUsed = (state.revivesUsed || 0) + 1;
    state.combo = 0;
    state.movesSinceClear = 0;

    // Generate a fresh playable 3-piece tray (guaranteed playable after revive)
    var nextTray = Engine.generateTray(state.board, state.score);
    if (!Engine.hasAnyValidMove(state.board, nextTray)) {
      // Safety net: ensure a small fitting piece if board had unusual shape
      var fallbackPiece = {
        uid: 'rev_' + Date.now(),
        shapeId: '1x1',
        cells: [[0, 0]],
        rows: 1,
        cols: 1,
        color: Engine.COLORS[0]
      };
      nextTray[0] = fallbackPiece;
    }
    state.tray = nextTray;

    if (reviveTimer) clearTimeout(reviveTimer);
    reviveTimer = setTimeout(function () {
      reviveTimer = null;
      isAnimatingClear = false;
      renderTray();
      updateScoreUI(true);
      saveState();
    }, 220);
  }

  // ---------- Chapter Scope Modal ----------

  function isPresetActive(preset) {
    if (preset.chapterIds.length !== state.activeChapters.length) return false;
    for (var i = 0; i < preset.chapterIds.length; i++) {
      if (state.activeChapters.indexOf(preset.chapterIds[i]) === -1) return false;
    }
    return true;
  }

  function renderScopeModal() {
    if (!dom.scopePresets || !dom.scopeChapters) return;

    // Presets
    dom.scopePresets.innerHTML = '';
    for (var i = 0; i < SCOPES.length; i++) {
      var preset = SCOPES[i];
      var activePreset = isPresetActive(preset);
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'scope-preset-btn' + (activePreset ? ' is-active' : '');
      btn.setAttribute('data-preset', preset.id);
      btn.setAttribute('aria-pressed', activePreset ? 'true' : 'false');
      btn.title = preset.labelEn || preset.labelVi;
      btn.textContent = preset.labelVi;
      (function (p) {
        btn.addEventListener('click', function () {
          Sound.playClick();
          state.activeChapters = p.chapterIds.slice();
          state.queue = [];
          saveState();
          renderScopeModal();
          updateScopeBadge();
        });
      })(preset);
      dom.scopePresets.appendChild(btn);
    }

    // Chapter chips (Ch. 1–14)
    dom.scopeChapters.innerHTML = '';
    for (var j = 0; j < CHAPTERS.length; j++) {
      var ch = CHAPTERS[j];
      var selected = state.activeChapters.indexOf(ch.id) !== -1;
      var chip = document.createElement('button');
      chip.type = 'button';
      chip.className = 'chapter-chip' + (selected ? ' is-selected is-active' : '');
      chip.setAttribute('data-chapter', ch.id);
      chip.setAttribute('aria-pressed', selected ? 'true' : 'false');
      chip.innerHTML =
        '<span class="chip-code">' + escapeHtml(ch.shortCode) + '</span>' +
        '<span class="chip-title">' + escapeHtml(ch.titleVi) + '</span>';

      (function (chapter) {
        chip.addEventListener('click', function () {
          var idx = state.activeChapters.indexOf(chapter.id);
          if (idx !== -1) {
            // Prevent deselecting all chapters
            if (state.activeChapters.length <= 1) return;
            state.activeChapters.splice(idx, 1);
          } else {
            state.activeChapters.push(chapter.id);
          }
          Sound.playClick();
          state.queue = [];
          saveState();
          renderScopeModal();
          updateScopeBadge();
        });
      })(ch);
      dom.scopeChapters.appendChild(chip);
    }

    if (dom.scopeQuestionCount) {
      var count = getScopedQuestions().length;
      dom.scopeQuestionCount.textContent = count + ' câu hỏi thuần lý thuyết (' + state.activeChapters.length + '/' + CHAPTERS.length + ' chương)';
    }
  }

  function openScopeModal() {
    renderScopeModal();
    if (dom.journalDrawer) dom.journalDrawer.hidden = true;
    dom.scopeModal.hidden = false;
  }

  function closeScopeModal() {
    if (dom.scopeModal) dom.scopeModal.hidden = true;
  }

  // ---------- Study Journal Drawer ----------

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function renderJournalDrawer() {
    var answered = state.stats.answered || 0;
    var correct = state.stats.correct || 0;
    var streak = state.stats.streak || 0;
    var pct = answered > 0 ? Math.round((correct / answered) * 100) + '%' : '—%';

    if (dom.statAnswered) dom.statAnswered.textContent = String(answered);
    if (dom.statAccuracy) dom.statAccuracy.textContent = pct;
    if (dom.statStreak) dom.statStreak.textContent = String(streak);

    // Per-chapter mastery bars
    if (dom.journalChapters) {
      dom.journalChapters.innerHTML = '';
      for (var i = 0; i < CHAPTERS.length; i++) {
        var ch = CHAPTERS[i];
        var rec = state.stats.byChapter[ch.id] || { answered: 0, correct: 0 };
        var ratio = rec.answered > 0 ? Math.round((rec.correct / rec.answered) * 100) : 0;

        var row = document.createElement('div');
        row.className = 'mastery-row';
        row.innerHTML =
          '<div class="mastery-meta">' +
            '<span class="mastery-title"><strong>' + escapeHtml(ch.shortCode) + '</strong> · ' + escapeHtml(ch.titleVi) + '</span>' +
            '<span class="mastery-stat">' + (rec.answered > 0 ? (rec.correct + '/' + rec.answered + ' (' + ratio + '%)') : 'Chưa làm') + '</span>' +
          '</div>' +
          '<div class="mastery-track"><div class="mastery-fill" style="width:' + ratio + '%"></div></div>';
        dom.journalChapters.appendChild(row);
      }
    }

    // Mistakes list
    if (dom.journalMistakes) {
      dom.journalMistakes.innerHTML = '';
      if (state.mistakes.length === 0) {
        var empty = document.createElement('p');
        empty.className = 'journal-empty';
        empty.textContent = 'Chưa có câu sai nào cần ôn lại · No missed questions yet.';
        dom.journalMistakes.appendChild(empty);
      } else {
        for (var m = 0; m < state.mistakes.length; m++) {
          var item = state.mistakes[m];
          var q = QUESTION_MAP[item.questionId];
          if (!q) continue;
          var chInfo = CHAPTER_MAP[q.chapterId];
          var correctOpt = q.options[q.answerIndex] || { vi: '', en: '' };

          var card = document.createElement('article');
          card.className = 'mistake-card';
          card.innerHTML =
            '<div class="mistake-head">' +
              '<span class="chapter-badge">' + escapeHtml(chInfo ? chInfo.shortCode : q.chapterId) + '</span>' +
              '<span class="topic-tag">' + escapeHtml(q.topicVi) + '</span>' +
            '</div>' +
            '<p class="mistake-q-vi">' + escapeHtml(q.questionVi) + '</p>' +
            '<p class="mistake-q-en">' + escapeHtml(q.questionEn) + '</p>' +
            '<div class="mistake-answer">' +
              'Đáp án đúng: ' + escapeHtml(correctOpt.vi) +
              (correctOpt.en ? ' (' + escapeHtml(correctOpt.en) + ')' : '') +
            '</div>' +
            '<p class="mistake-exp-vi">' + escapeHtml(q.explanationVi) + '</p>' +
            '<p class="mistake-exp-en">' + escapeHtml(q.explanationEn) + '</p>' +
            '<button type="button" class="btn-reviewed" data-qid="' + escapeHtml(q.id) + '">Đã hiểu · Mark Reviewed</button>';

          (function (qid) {
            var reviewBtn = card.querySelector('.btn-reviewed');
            if (reviewBtn) {
              reviewBtn.addEventListener('click', function () {
                state.mistakes = state.mistakes.filter(function (entry) {
                  return entry.questionId !== qid;
                });
                saveState();
                updateAccuracyAndBadges();
                renderJournalDrawer();
              });
            }
          })(q.id);

          dom.journalMistakes.appendChild(card);
        }
      }
    }
  }

  function openJournalDrawer() {
    renderJournalDrawer();
    if (dom.scopeModal) dom.scopeModal.hidden = true;
    dom.journalDrawer.hidden = false;
  }

  function closeJournalDrawer() {
    if (dom.journalDrawer) dom.journalDrawer.hidden = true;
  }

  function resetStats() {
    state.stats = createEmptyStats();
    state.mistakes = [];
    state.queue = [];
    saveState();
    updateAccuracyAndBadges();
    renderJournalDrawer();
  }

  // ---------- Game Restart ----------

  function restartGame() {
    if (gameOverTimer) { clearTimeout(gameOverTimer); gameOverTimer = null; }
    if (clearTimer) { clearTimeout(clearTimer); clearTimer = null; }
    if (reviveTimer) { clearTimeout(reviveTimer); reviveTimer = null; }
    if (mainRafId && typeof root.cancelAnimationFrame === 'function') {
      root.cancelAnimationFrame(mainRafId);
      mainRafId = null;
    }
    scoreTween.active = false;
    bestTween.active = false;
    for (var tk in animTimers) {
      if (Object.prototype.hasOwnProperty.call(animTimers, tk) && animTimers[tk]) {
        clearTimeout(animTimers[tk]);
        animTimers[tk] = null;
      }
    }

    cleanupDragUI(true);
    clearJustPlacedNodes();
    clearFxCanvas();
    hideBoardToast();

    isAnimatingClear = false;
    isGameOverFlow = false;
    selectedSlot = null;
    currentQuiz = null;

    if (dom.quizModal) dom.quizModal.hidden = true;
    if (dom.bestPill) dom.bestPill.classList.remove('is-new-best');
    for (var sIdx = 0; sIdx < 3; sIdx++) {
      if (dom.traySlots[sIdx]) dom.traySlots[sIdx].classList.remove('is-slot-landed');
    }
    if (dom.boardContainer) {
      dom.boardContainer.classList.remove('is-gameover-shake', 'is-impact-bump');
      dom.boardContainer.removeAttribute('data-combo-tier');
    }

    state = createFreshState(true);
    hadBestToBeat = state.bestScore > 0;
    brokeRecordThisRun = false;
    renderBoard(true);
    renderTray();
    triggerTrayDealAnimation();
    updateScoreUI(true);
    updateAccuracyAndBadges();
    saveState();
  }

  // ---------- Event Binding ----------

  function bindEvents() {
    var boardResizeObserver = null;

    // Resize / orientation change: invalidate cached geometry and resize FX canvas
    if (root && typeof root.addEventListener === 'function') {
      root.addEventListener('resize', function () {
        refreshViewportFlags();
        invalidateBoardGeometry();
        resizeFxCanvas();
      }, { passive: true });
      root.addEventListener('orientationchange', function () {
        setTimeout(function () {
          refreshViewportFlags();
          invalidateBoardGeometry();
          resizeFxCanvas();
        }, 120);
      }, { passive: true });
      root.addEventListener('pagehide', flushSave);

      // Window-level drag tracking ensures fast swipes never drop outside tray boundaries
      root.addEventListener('pointermove', handleGlobalPointerMove);
      root.addEventListener('pointerup', handleGlobalPointerUp);
      root.addEventListener('pointercancel', handleGlobalPointerCancel);
    }

    if (typeof ResizeObserver === 'function') {
      boardResizeObserver = new ResizeObserver(function () {
        invalidateBoardGeometry();
        resizeFxCanvas();
      });
      if (dom.gameBoard) boardResizeObserver.observe(dom.gameBoard);
      if (dom.pieceTray) boardResizeObserver.observe(dom.pieceTray);
    }

    document.addEventListener('visibilitychange', function () {
      if (document.visibilityState === 'hidden') {
        flushSave();
        if (dragState) {
          cleanupDragUI(true);
        }
      }
    });

    // Prevent iOS Safari long-press context menu & touchmove gesture hijack while dragging
    var trayHitZone = dom.trayDock || dom.pieceTray;
    if (trayHitZone) {
      trayHitZone.addEventListener('contextmenu', function (e) { e.preventDefault(); });
      trayHitZone.addEventListener('pointerdown', handleTrayPointerDown);
      trayHitZone.addEventListener('touchmove', function (e) {
        if (e.cancelable) e.preventDefault();
      }, { passive: false });
    }
    if (dom.boardContainer) {
      dom.boardContainer.addEventListener('contextmenu', function (e) { e.preventDefault(); });
      dom.boardContainer.addEventListener('touchmove', function (e) {
        if (dragState && e.cancelable) e.preventDefault();
      }, { passive: false });
    }

    // Keyboard activation preserved on individual tray slots
    for (var i = 0; i < dom.traySlots.length; i++) {
      (function (slotIdx) {
        var slotEl = dom.traySlots[slotIdx];
        if (!slotEl) return;
        slotEl.addEventListener('keydown', function (e) {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            toggleSelectSlot(slotIdx);
          }
        });
      })(i);
    }

    // Board click-to-place & hover preview when a slot is selected
    dom.gameBoard.addEventListener('pointermove', handleBoardPointerMove);
    dom.gameBoard.addEventListener('pointerleave', function () {
      if (!dragState) clearPreview();
    });
    dom.gameBoard.addEventListener('click', handleBoardClick);

    // Header actions
    if (dom.btnTheme) {
      dom.btnTheme.addEventListener('click', function () {
        Sound.playClick();
        state.theme = state.theme === 'dark' ? 'light' : 'dark';
        applyTheme(state.theme);
        saveState();
      });
    }

    if (dom.btnSound) {
      dom.btnSound.addEventListener('click', function () {
        Sound.toggleMute();
        applySoundUI();
      });
    }

    if (dom.btnRestart) {
      dom.btnRestart.addEventListener('click', function () {
        Sound.playTrayDeal();
        restartGame();
      });
    }

    if (dom.btnScope) {
      dom.btnScope.addEventListener('click', function () {
        Sound.playClick();
        openScopeModal();
      });
    }
    if (dom.btnScopeClose) {
      dom.btnScopeClose.addEventListener('click', function () {
        Sound.playClick();
        closeScopeModal();
      });
    }
    if (dom.scopeModal) {
      dom.scopeModal.addEventListener('click', function (e) {
        if (e.target === dom.scopeModal) closeScopeModal();
      });
    }

    if (dom.btnJournal) {
      dom.btnJournal.addEventListener('click', function () {
        Sound.playClick();
        openJournalDrawer();
      });
    }
    if (dom.quizAccuracyBtn) {
      dom.quizAccuracyBtn.addEventListener('click', function () {
        Sound.playClick();
        openJournalDrawer();
      });
    }
    if (dom.btnJournalClose) {
      dom.btnJournalClose.addEventListener('click', function () {
        Sound.playClick();
        closeJournalDrawer();
      });
    }
    if (dom.journalDrawer) {
      dom.journalDrawer.addEventListener('click', function (e) {
        if (e.target === dom.journalDrawer) closeJournalDrawer();
      });
    }
    if (dom.btnResetStats) {
      dom.btnResetStats.addEventListener('click', function () {
        Sound.playClick();
        resetStats();
      });
    }

    // Quiz modal controls
    for (var l = 0; l < dom.langButtons.length; l++) {
      (function (btn) {
        btn.addEventListener('click', function () {
          var mode = btn.getAttribute('data-lang');
          if (mode === 'both' || mode === 'vi' || mode === 'en') {
            Sound.playClick();
            applyLangMode(mode);
            saveState();
          }
        });
      })(dom.langButtons[l]);
    }

    for (var q = 0; q < dom.quizOptionBtns.length; q++) {
      (function (idx) {
        dom.quizOptionBtns[idx].addEventListener('click', function () {
          handleQuizOptionClick(idx);
        });
      })(q);
    }

    if (dom.btnQuizRevive) {
      dom.btnQuizRevive.addEventListener('click', handleRevive);
    }
    if (dom.btnQuizPractice) {
      dom.btnQuizPractice.addEventListener('click', function () {
        Sound.playClick();
        openQuizModal({ isPractice: true });
      });
    }
    if (dom.btnQuizNewGame) {
      dom.btnQuizNewGame.addEventListener('click', function () {
        Sound.playTrayDeal();
        restartGame();
      });
    }

    // Keyboard shortcuts: 1, 2, 3 & Escape
    document.addEventListener('keydown', function (e) {
      var tag = e.target && e.target.tagName ? e.target.tagName.toLowerCase() : '';
      if (tag === 'input' || tag === 'textarea' || tag === 'select') return;

      if (e.key === 'Escape') {
        if (dom.scopeModal && !dom.scopeModal.hidden) {
          closeScopeModal();
          return;
        }
        if (dom.journalDrawer && !dom.journalDrawer.hidden) {
          closeJournalDrawer();
          return;
        }
        if (selectedSlot !== null) {
          selectedSlot = null;
          clearPreview();
          renderTray();
        }
        return;
      }

      // Only allow 1/2/3 slot shortcuts when no modal/drawer is open
      var modalOpen = (dom.quizModal && !dom.quizModal.hidden) ||
        (dom.scopeModal && !dom.scopeModal.hidden) ||
        (dom.journalDrawer && !dom.journalDrawer.hidden);
      if (modalOpen) return;

      if (e.key === '1' || e.key === '2' || e.key === '3') {
        e.preventDefault();
        toggleSelectSlot(parseInt(e.key, 10) - 1);
      }
    });
  }

  // ---------- Automated Verification & Public API ----------

  function getState() {
    if (!state) return null;
    return {
      board: Engine.cloneBoard(state.board),
      tray: state.tray.map(function (p) { return p ? Object.assign({}, p) : null; }),
      score: state.score,
      bestScore: state.bestScore,
      combo: state.combo,
      movesSinceClear: state.movesSinceClear,
      revivesUsed: state.revivesUsed,
      theme: state.theme,
      langMode: state.langMode,
      activeChapters: state.activeChapters.slice(),
      stats: JSON.parse(JSON.stringify(state.stats)),
      mistakes: state.mistakes.slice(),
      isGameOverFlow: isGameOverFlow,
      currentQuiz: currentQuiz ? {
        questionId: currentQuiz.question.id,
        chapterId: currentQuiz.question.chapterId,
        correctDisplayIdx: currentQuiz.correctDisplayIdx,
        answered: currentQuiz.answered,
        isPractice: currentQuiz.isPractice
      } : null
    };
  }

  function triggerGameOverForTest() {
    if (!state) return;
    // Pack the board into a realistic near-full unplayable pattern if currently open
    if (Engine.hasAnyValidMove(state.board, state.tray)) {
      var packed = Engine.createEmptyBoard();
      var colors = Engine.COLORS;
      for (var r = 0; r < Engine.BOARD_SIZE; r++) {
        for (var c = 0; c < Engine.BOARD_SIZE; c++) {
          if ((r + c) % 2 === 0 || (r % 3 !== 2 && c % 3 !== 2)) {
            packed[r][c] = colors[(r + c) % colors.length];
          }
        }
      }
      state.board = packed;
      var bigShape = Engine.SHAPE_MAP['3x3'] || Engine.SHAPES[Engine.SHAPES.length - 1];
      state.tray = [
        { uid: 'test_0', shapeId: bigShape.id, cells: bigShape.cells.slice(), rows: bigShape.rows, cols: bigShape.cols, color: 'terracotta' },
        { uid: 'test_1', shapeId: bigShape.id, cells: bigShape.cells.slice(), rows: bigShape.rows, cols: bigShape.cols, color: 'ochre' },
        { uid: 'test_2', shapeId: bigShape.id, cells: bigShape.cells.slice(), rows: bigShape.rows, cols: bigShape.cols, color: 'sage' }
      ];
      renderBoard(true);
      renderTray();
      saveState();
    }
    triggerGameOverFlow();
  }

  // ---------- Boot ----------

  function init() {
    Engine = root.MicroBlast.Engine;
    Sound = root.MicroBlast.Sound || noopSound;
    QUESTIONS = Array.isArray(root.MicroBlast.QUESTIONS) ? root.MicroBlast.QUESTIONS : [];
    CHAPTERS = Array.isArray(root.MicroBlast.CHAPTERS) ? root.MicroBlast.CHAPTERS : [];
    SCOPES = Array.isArray(root.MicroBlast.SCOPES) ? root.MicroBlast.SCOPES : [];

    QUESTION_MAP = {};
    for (var i = 0; i < QUESTIONS.length; i++) {
      QUESTION_MAP[QUESTIONS[i].id] = QUESTIONS[i];
    }
    CHAPTER_MAP = {};
    for (var j = 0; j < CHAPTERS.length; j++) {
      CHAPTER_MAP[CHAPTERS[j].id] = CHAPTERS[j];
    }

    if (!Engine) return;

    refreshViewportFlags();
    cacheDOM();
    initBoardDOM();
    initDragGhostCanvas();
    initComboPillDOM();
    initTrayDOMPool();
    resizeFxCanvas();
    invalidateBoardGeometry();

    state = loadState();
    hadBestToBeat = state.bestScore > 0 && state.score < state.bestScore;
    brokeRecordThisRun = false;
    applyTheme(state.theme);
    applySoundUI();
    applyLangMode(state.langMode);

    renderBoard(true);
    renderTray();
    updateScoreUI(true);
    updateAccuracyAndBadges();
    bindEvents();

    // Pre-warm geometry cache right after first layout so the very first touch allocates zero reflow
    if (typeof root.requestAnimationFrame === 'function') {
      root.requestAnimationFrame(function () {
        getBoardGeometry(true);
        resizeFxCanvas();
        warmCanvasFonts();
      });
    }

    // If restored state already has no valid moves, open the Game Over quiz
    if (!Engine.hasAnyValidMove(state.board, state.tray)) {
      triggerGameOverFlow();
    }

    if (typeof navigator !== 'undefined' && 'serviceWorker' in navigator && typeof location !== 'undefined' && /^https?:$/.test(location.protocol)) {
      navigator.serviceWorker.register('./sw.js').catch(function () {});
    }
  }

  root.MicroBlast.App = {
    getState: getState,
    triggerGameOverForTest: triggerGameOverForTest,
    restartGame: restartGame
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})(typeof window !== 'undefined' ? window : globalThis);
