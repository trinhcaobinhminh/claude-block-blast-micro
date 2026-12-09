(function (root) {
  'use strict';

  root.MicroBlast = root.MicroBlast || {};

  var STORAGE_KEY = 'claude_micro_blast_state_v1';
  var TOUCH_GAIN_X = 1.18;
  var TOUCH_GAIN_Y = 1.32;
  var FORGIVING_SNAP_RADIUS = 1.18;
  var PICKUP_GLIDE_MS = 60;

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
    playGameOver: function () {},
    playQuizCorrect: function () {},
    playQuizWrong: function () {},
    playRevive: function () {},
    playFirework: function () {}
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
  var ghostCellPool = [];
  var traySlotPools = [];
  var renderedBoard = [];
  var previewCells = [];
  var willClearCells = [];
  var activePreviewColor = '';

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

  var fxCtx = null;
  var fxState = {
    clearingTiles: [],
    particles: [],
    rings: [],
    beams: [],
    rockets: [],
    rafId: null,
    lastTime: 0,
    width: 0,
    height: 0,
    padX: 84,
    padY: 84,
    dpr: 1
  };

  var currentQuiz = null; // { question, shuffledOrder, correctDisplayIdx, answered, isPractice }

  var scoreTween = { current: 0, target: 0, displayed: -1, raf: null };
  var bestTween = { current: 0, target: 0, displayed: -1, raf: null };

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
    }, 90);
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

  // ---------- Number Tweening ----------

  function tweenNumber(tweenObj, el, nextVal, immediate) {
    if (!el) return;
    var target = Math.max(0, Math.round(nextVal));
    if (tweenObj.raf) {
      cancelAnimationFrame(tweenObj.raf);
      tweenObj.raf = null;
    }
    if (immediate || target === tweenObj.current) {
      tweenObj.current = target;
      tweenObj.target = target;
      if (tweenObj.displayed !== target) {
        tweenObj.displayed = target;
        el.textContent = formatNumber(target);
      }
      return;
    }

    var startVal = tweenObj.current;
    var diff = target - startVal;
    var duration = Math.min(320, Math.max(120, Math.abs(diff) * 4));
    var startTime = performance.now();
    tweenObj.target = target;

    function step(now) {
      var t = Math.min(1, (now - startTime) / duration);
      // Ease out cubic
      var eased = 1 - Math.pow(1 - t, 3);
      var val = Math.round(startVal + diff * eased);
      tweenObj.current = val;
      if (val !== tweenObj.displayed) {
        tweenObj.displayed = val;
        el.textContent = formatNumber(val);
      }
      if (t < 1) {
        tweenObj.raf = requestAnimationFrame(step);
      } else {
        tweenObj.current = target;
        if (tweenObj.displayed !== target) {
          tweenObj.displayed = target;
          el.textContent = formatNumber(target);
        }
        tweenObj.raf = null;
      }
    }
    tweenObj.raf = requestAnimationFrame(step);
  }

  function updateScoreUI(immediate) {
    var scoreChanged = !immediate && state.score > scoreTween.target;
    tweenNumber(scoreTween, dom.scoreValue, state.score, immediate);
    tweenNumber(bestTween, dom.bestValue, state.bestScore, immediate);

    if (scoreChanged && dom.scoreValue) {
      restartCssAnim(dom.scoreValue, 'is-score-pop', 'scorePop', 240);
    }

    if (dom.comboPill) {
      if (state.combo > 0) {
        var movesUsed = Math.min(2, Math.max(0, Number(state.movesSinceClear) || 0));
        var remMoves = 2 - movesUsed;
        var labelText = state.combo >= 3 ? ('COMBO ×' + state.combo + ' ★') : ('COMBO ×' + state.combo);
        var comboSig = labelText + '|' + movesUsed;

        if (dom.comboPill.dataset.sig !== comboSig) {
          dom.comboPill.dataset.sig = comboSig;
          var pip1Cls = remMoves >= 1 ? (movesUsed === 2 ? 'combo-pip is-warning' : 'combo-pip is-lit') : 'combo-pip';
          var pip2Cls = remMoves >= 2 ? 'combo-pip is-lit' : (movesUsed === 2 ? 'combo-pip is-warning' : 'combo-pip');

          dom.comboPill.innerHTML =
            '<span>' + labelText + '</span>' +
            '<span class="combo-pips" aria-hidden="true">' +
              '<span class="' + pip1Cls + '"></span>' +
              '<span class="' + pip2Cls + '"></span>' +
            '</span>';
        }
        dom.comboPill.classList.remove('is-hidden');
        dom.comboPill.classList.toggle('is-hot', state.combo === 2);
        dom.comboPill.classList.toggle('is-blazing', state.combo >= 3);
        dom.comboPill.classList.toggle('is-expiring', movesUsed >= 2);
      } else {
        if (dom.comboPill.dataset.sig) {
          dom.comboPill.dataset.sig = '';
          dom.comboPill.innerHTML = '';
        }
        dom.comboPill.classList.add('is-hidden');
        dom.comboPill.classList.remove('is-hot', 'is-blazing', 'is-expiring');
      }
    }

    if (dom.boardContainer) {
      if (state.combo >= 4) dom.boardContainer.setAttribute('data-combo-tier', '3');
      else if (state.combo >= 2) dom.boardContainer.setAttribute('data-combo-tier', '2');
      else if (state.combo === 1) dom.boardContainer.setAttribute('data-combo-tier', '1');
      else dom.boardContainer.removeAttribute('data-combo-tier');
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
          cell.classList.contains('is-revive-blast') ||
          cell.classList.contains('is-will-clear') ||
          cell.classList.contains('is-preview');

        if (needsReset) {
          cell.className = color ? ('board-cell is-filled tile-' + color) : 'board-cell';
          if (cell.style.getPropertyValue('--clear-delay')) {
            cell.style.removeProperty('--clear-delay');
          }
          renderedBoard[r][c] = color;
        }
      }
    }
    previewCells = [];
    willClearCells = [];
    activePreviewColor = '';
  }

  function clearPreview() {
    var prevCls = activePreviewColor ? ('preview-' + activePreviewColor) : '';
    var i;
    for (i = 0; i < previewCells.length; i++) {
      var el = previewCells[i];
      el.classList.remove('is-preview');
      if (prevCls) el.classList.remove(prevCls);
    }
    for (i = 0; i < willClearCells.length; i++) {
      var wEl = willClearCells[i];
      wEl.classList.remove('is-will-clear');
      if (prevCls) wEl.classList.remove(prevCls);
    }
    previewCells = [];
    willClearCells = [];
    activePreviewColor = '';
  }

  function applyPreview(piece, row, col) {
    clearPreview();
    if (!piece) return null;

    var prev = Engine.previewPlacement(state.board, piece, row, col);
    if (!prev.valid) return null;

    var pCls = 'preview-' + piece.color;
    activePreviewColor = piece.color;

    for (var i = 0; i < prev.cells.length; i++) {
      var pc = prev.cells[i];
      var el = cellEls[pc.row][pc.col];
      el.classList.add('is-preview', pCls);
      previewCells.push(el);
    }

    for (var j = 0; j < prev.clearCells.length; j++) {
      var cc = prev.clearCells[j];
      var cel = cellEls[cc.row][cc.col];
      cel.classList.add('is-will-clear', pCls);
      willClearCells.push(cel);
    }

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

  // ---------- Geometry Cache & 120fps Canvas FX Engine ----------

  function invalidateBoardGeometry() {
    cachedGeo = null;
  }

  function getBoardGeometry(forceRefresh) {
    if (cachedGeo && !forceRefresh) {
      return cachedGeo;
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
    var cellSize = firstRect.width;
    var pitch = secondRect.left - firstRect.left;
    var gap = Math.max(0, pitch - cellSize);
    cachedGeo = {
      boardRect: boardRect,
      layerLeft: layerRect.left,
      layerTop: layerRect.top,
      layerWidth: layerRect.width,
      layerHeight: layerRect.height,
      originLeft: firstRect.left,
      originTop: firstRect.top,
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
        fxCtx = dom.fxCanvas.getContext('2d');
      }
      if (!fxCtx) return;

      var layerRect = dom.fxLayer.getBoundingClientRect();
      var canvasRect = dom.fxCanvas.getBoundingClientRect();
      var cw = canvasRect.width || (layerRect.width + 168);
      var ch = canvasRect.height || (layerRect.height + 168);
      var dpr = Math.min(2, (root.devicePixelRatio || 1));

      fxState.padX = Math.max(0, layerRect.left - canvasRect.left) || 84;
      fxState.padY = Math.max(0, layerRect.top - canvasRect.top) || 84;
      fxState.width = cw;
      fxState.height = ch;
      fxState.dpr = dpr;

      dom.fxCanvas.width = Math.max(1, Math.round(cw * dpr));
      dom.fxCanvas.height = Math.max(1, Math.round(ch * dpr));
    } catch (e) {
      fxCtx = null;
    }
  }

  function ensureFxLoop() {
    if (!fxCtx || fxState.rafId) return;
    if (typeof root.requestAnimationFrame !== 'function') return;
    fxState.lastTime = (typeof performance !== 'undefined' && performance.now) ? performance.now() : Date.now();
    fxState.rafId = root.requestAnimationFrame(stepFxFrame);
  }

  function clearFxCanvas() {
    if (fxState.rafId && typeof root.cancelAnimationFrame === 'function') {
      root.cancelAnimationFrame(fxState.rafId);
      fxState.rafId = null;
    }
    fxState.particles.length = 0;
    fxState.rings.length = 0;
    fxState.beams.length = 0;
    fxState.rockets.length = 0;
    fxState.clearingTiles.length = 0;
    if (fxCtx && dom.fxCanvas) {
      fxCtx.setTransform(1, 0, 0, 1, 0, 0);
      fxCtx.clearRect(0, 0, dom.fxCanvas.width, dom.fxCanvas.height);
    }
  }

  function isCompactDevice() {
    return (root.innerWidth || 800) <= 520;
  }

  function getMaxParticleBudget() {
    return isCompactDevice() ? 84 : 120;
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

  function explodeFireworkShell(x, y, baseColor) {
    if (!fxCtx) return;
    var maxBudget = getMaxParticleBudget();
    var room = Math.max(0, maxBudget - fxState.particles.length);
    var count = Math.min(room, isCompactDevice() ? 20 : 26);
    var accent = baseColor || FIREWORK_PALETTE[Math.floor(Math.random() * FIREWORK_PALETTE.length)];
    var gold = '#F4C86A';
    var cream = '#FFF4DC';

    spawnShockwave(x, y, 68 + Math.random() * 24, accent, 2.4);

    for (var i = 0; i < count; i++) {
      var angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.16;
      var ringLayer = i % 3 === 0 ? 0.58 : 1.0;
      var speed = (130 + Math.random() * 145) * ringLayer;
      var vx = Math.cos(angle) * speed;
      var vy = Math.sin(angle) * speed - 18;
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
        size: i % 4 === 0 ? (3.6 + Math.random() * 2.2) : (2.1 + Math.random() * 1.8),
        color: col,
        rot: Math.random() * Math.PI,
        vrot: (Math.random() - 0.5) * 8,
        age: 0,
        life: 0.56 + Math.random() * 0.26
      });
    }
    ensureFxLoop();
  }

  function stepFxFrame(now) {
    fxState.rafId = null;
    if (!fxCtx || !dom.fxCanvas) return;

    var dt = fxState.lastTime ? (now - fxState.lastTime) / 1000 : (1 / 60);
    if (dt < 0.001) dt = 0.001;
    else if (dt > 0.04) dt = 0.04;
    fxState.lastTime = now;

    var dpr = fxState.dpr || 1;
    var padX = fxState.padX;
    var padY = fxState.padY;
    var baseTx = dpr * padX;
    var baseTy = dpr * padY;
    var transformed = false;

    fxCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    fxCtx.clearRect(0, 0, fxState.width, fxState.height);
    fxCtx.setTransform(dpr, 0, 0, dpr, baseTx, baseTy);

    var i, arr;

    // 0. Canvas 2D staggered beveled tile clear pops (0ms DOM lockout!)
    arr = fxState.clearingTiles;
    for (i = arr.length - 1; i >= 0; i--) {
      var ct = arr[i];
      if (ct.delay > 0) {
        ct.delay -= dt;
        // Hold static beveled tile until outward ripple hits it
        fxCtx.globalAlpha = 1;
        fxCtx.fillStyle = ct.colorHex;
        fxCtx.fillRect(ct.x, ct.y, ct.size, ct.size);
        fxCtx.fillStyle = ct.topHex;
        fxCtx.fillRect(ct.x, ct.y, ct.size, 2.5);
        fxCtx.fillStyle = ct.botHex;
        fxCtx.fillRect(ct.x, ct.y + ct.size - 3, ct.size, 3);
        continue;
      }
      ct.age += dt;
      var ctt = ct.age / ct.life;
      if (ctt >= 1) {
        arr[i] = arr[arr.length - 1];
        arr.pop();
        continue;
      }
      var scale = ctt < 0.28
        ? (1.0 + 0.14 * (ctt / 0.28))
        : (1.14 * (1 - Math.pow((ctt - 0.28) / 0.72, 1.35)));
      if (scale < 0.08) scale = 0.08;
      var cAlpha = ctt < 0.3 ? 1.0 : Math.max(0, 1 - (ctt - 0.3) / 0.7);
      var drawSize = ct.size * scale;
      var dx = ct.cx - drawSize * 0.5;
      var dy = ct.cy - drawSize * 0.5;

      fxCtx.globalAlpha = cAlpha;
      fxCtx.fillStyle = ct.colorHex;
      fxCtx.fillRect(dx, dy, drawSize, drawSize);
      if (ctt < 0.36) {
        fxCtx.globalAlpha = cAlpha * (1 - ctt / 0.36) * 0.45;
        fxCtx.fillStyle = '#FFF6E4';
        fxCtx.fillRect(dx, dy, drawSize, drawSize);
      } else {
        fxCtx.fillStyle = ct.botHex;
        fxCtx.fillRect(dx, dy + drawSize - 2.5, drawSize, 2.5);
      }
    }

    // 1. Line-clear luminous sweep beams (zero per-frame gradient allocations, O(1) swap-pop)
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
      var alpha = (1 - bt) * 0.58;
      var headLen = Math.min(26, b.len * 0.22);
      if (b.dir === 'row') {
        var curW = b.len * easeOut;
        fxCtx.globalAlpha = alpha;
        fxCtx.fillStyle = b.color;
        fxCtx.fillRect(b.x, b.y, curW, b.thick);
        if (curW > headLen) {
          fxCtx.globalAlpha = (1 - bt) * 0.72;
          fxCtx.fillStyle = '#FFF6E0';
          fxCtx.fillRect(b.x + curW - headLen, b.y, headLen, b.thick);
        }
      } else {
        var curH = b.len * easeOut;
        fxCtx.globalAlpha = alpha;
        fxCtx.fillStyle = b.color;
        fxCtx.fillRect(b.x, b.y, b.thick, curH);
        if (curH > headLen) {
          fxCtx.globalAlpha = (1 - bt) * 0.72;
          fxCtx.fillStyle = '#FFF6E0';
          fxCtx.fillRect(b.x, b.y + curH - headLen, b.thick, headLen);
        }
      }
    }

    // 2. Shockwave rings (zero save/restore overhead, O(1) swap-pop)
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
      fxCtx.globalAlpha = (1 - rt) * 0.76;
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

    // 4. Particles (stoneware shards, firework comet sparks, twinkling stars, O(1) swap-pop)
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

      var pAlpha = pt < 0.12 ? (pt / 0.12) : Math.max(0, 1 - Math.pow((pt - 0.12) / 0.88, 1.35));
      fxCtx.globalAlpha = pAlpha;

      if (p.kind === 'spark') {
        if (transformed) {
          fxCtx.setTransform(dpr, 0, 0, dpr, baseTx, baseTy);
          transformed = false;
        }
        fxCtx.strokeStyle = p.color;
        fxCtx.lineWidth = Math.max(1.2, p.size * (1 - pt * 0.45));
        fxCtx.beginPath();
        fxCtx.moveTo(p.px, p.py);
        fxCtx.lineTo(p.x, p.y);
        fxCtx.stroke();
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
        fxCtx.fillStyle = p.color;
        if (p.kind === 'star') {
          var starR = p.size * (0.75 + 0.35 * Math.sin(p.age * 24));
          drawFourPointStarPath(fxCtx, starR);
        } else {
          var curS = p.size * (1 - pt * 0.45);
          fxCtx.fillRect(-curS * 0.5, -curS * 0.5, curS, curS);
        }
      }
    }

    if (transformed) {
      fxCtx.setTransform(dpr, 0, 0, dpr, baseTx, baseTy);
    }
    fxCtx.globalAlpha = 1;

    if (
      fxState.clearingTiles.length > 0 ||
      fxState.particles.length > 0 ||
      fxState.rings.length > 0 ||
      fxState.beams.length > 0 ||
      fxState.rockets.length > 0
    ) {
      fxState.rafId = root.requestAnimationFrame(stepFxFrame);
    }
  }

  function spawnClearingTilesFx(clearedCells, fallbackColor, centerCell, geo) {
    if (!fxCtx || !geo || !clearedCells || clearedCells.length === 0) return;
    var baseX = geo.originLeft - geo.layerLeft;
    var baseY = geo.originTop - geo.layerTop;
    var refR = centerCell ? centerCell.row : 3.5;
    var refC = centerCell ? centerCell.col : 3.5;

    for (var i = 0; i < clearedCells.length; i++) {
      var cc = clearedCells[i];
      var colName = cc.color || fallbackColor;
      var x = baseX + cc.col * geo.pitch;
      var y = baseY + cc.row * geo.pitch;
      var distCells = Math.hypot(cc.row - refR, cc.col - refC);
      fxState.clearingTiles.push({
        x: x,
        y: y,
        cx: x + geo.cellSize * 0.5,
        cy: y + geo.cellSize * 0.5,
        size: geo.cellSize,
        colorHex: TILE_HEX[colName] || '#D47353',
        topHex: TILE_TOP_HEX[colName] || 'rgba(255, 252, 245, 0.34)',
        botHex: TILE_BOT_HEX[colName] || 'rgba(20, 16, 12, 0.24)',
        delay: Math.min(0.09, distCells * 0.014),
        age: 0,
        life: 0.24
      });
    }
    ensureFxLoop();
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
    ensureFxLoop();
  }

  function spawnClearBeams(clearRows, clearCols, colorName, geo) {
    if (!fxCtx || !geo) return;
    var hex = TILE_HEX[colorName] || '#D47353';
    var startX = geo.originLeft - geo.layerLeft;
    var startY = geo.originTop - geo.layerTop;
    var boardSpan = 8 * geo.cellSize + 7 * geo.gap;

    for (var i = 0; i < clearRows.length; i++) {
      var r = clearRows[i];
      fxState.beams.push({
        dir: 'row',
        x: startX,
        y: startY + r * geo.pitch,
        len: boardSpan,
        thick: geo.cellSize,
        color: hex,
        age: 0,
        life: 0.26
      });
    }
    for (var j = 0; j < clearCols.length; j++) {
      var c = clearCols[j];
      fxState.beams.push({
        dir: 'col',
        x: startX + c * geo.pitch,
        y: startY,
        len: boardSpan,
        thick: geo.cellSize,
        color: hex,
        age: 0,
        life: 0.26
      });
    }
    ensureFxLoop();
  }

  function spawnCeramicParticles(cells, isRevive) {
    if (!fxCtx || !cells || cells.length === 0) return;
    var geo = getBoardGeometry();
    var baseX = geo.originLeft - geo.layerLeft + geo.cellSize / 2;
    var baseY = geo.originTop - geo.layerTop + geo.cellSize / 2;
    var maxCells = Math.min(cells.length, 28);
    var perCell = (cells.length > 16 || isCompactDevice()) ? 2 : 3;
    var maxBudget = getMaxParticleBudget();

    for (var i = 0; i < maxCells; i++) {
      if (fxState.particles.length >= maxBudget) break;
      var item = cells[i];
      var cx = baseX + item.col * geo.pitch;
      var cy = baseY + item.row * geo.pitch;
      var hex = isRevive ? '#D47353' : (TILE_HEX[item.color] || '#D47353');

      for (var p = 0; p < perCell; p++) {
        if (fxState.particles.length >= maxBudget) break;
        var angle = (Math.PI * 2 * (p + Math.random())) / perCell;
        var speed = 75 + Math.random() * 115;
        fxState.particles.push({
          kind: p === 0 && isRevive ? 'star' : 'shard',
          x: cx,
          y: cy,
          px: cx,
          py: cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 35,
          gravity: 260,
          drag: 0.93,
          size: 4.5 + Math.random() * 3.8,
          color: (p === 2 && isRevive) ? '#F4C86A' : hex,
          rot: Math.random() * Math.PI,
          vrot: (Math.random() - 0.5) * 12,
          age: 0,
          life: 0.36 + Math.random() * 0.16
        });
      }
    }
    ensureFxLoop();
  }

  function spawnFireworks(originX, originY, shellCount, intensity) {
    if (!fxCtx) return;
    var geo = getBoardGeometry();
    var w = geo.layerWidth || 380;
    var h = geo.layerHeight || 380;
    var count = Math.max(1, Math.min(5, shellCount || 2));

    // Immediate celebratory burst near center
    explodeFireworkShell(originX, originY, FIREWORK_PALETTE[0]);
    Sound.playFirework(intensity || 1);

    // Launch staggered high sky shells across upper half & halo of board
    for (var s = 0; s < count - 1; s++) {
      var spread = count > 2 ? ((s / (count - 2)) - 0.5) * 0.72 : (s === 0 ? -0.26 : 0.26);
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
    ensureFxLoop();
  }

  function triggerBoardComboImpact(withFlash, withBump) {
    if (!dom.boardContainer) return;
    if (withBump) {
      restartCssAnim(dom.boardContainer, 'is-impact-bump', 'impactBump', 260);
    }
    if (withFlash) {
      restartCssAnim(dom.boardContainer, 'is-combo-flash', 'comboFlash', 540);
    }
  }

  function spawnCallout(text, xPx, yPx, variant) {
    if (!dom.fxLayer) return;
    var el = document.createElement('div');
    var cls = 'fx-callout';
    if (variant === 'combo') cls += ' is-combo';
    else if (variant === 'multi') cls += ' is-major';
    else if (variant === 'perfect') cls += ' is-all-clear';
    el.className = cls;
    el.textContent = text;
    el.style.left = xPx + 'px';
    el.style.top = yPx + 'px';
    dom.fxLayer.appendChild(el);
    setTimeout(function () {
      if (el.parentNode) el.parentNode.removeChild(el);
    }, 900);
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

  function initDragGhostPool() {
    if (!dom.dragGhost) return;
    dom.dragGhost.innerHTML = '';
    ghostCellPool = [];
    for (var i = 0; i < 9; i++) {
      var cell = document.createElement('div');
      cell.className = 'ghost-cell';
      cell.hidden = true;
      dom.dragGhost.appendChild(cell);
      ghostCellPool.push(cell);
    }
  }

  function buildDragGhost(piece, geo) {
    var ghost = dom.dragGhost;
    if (ghostCellPool.length < 9) {
      initDragGhostPool();
    }
    ghost.classList.remove('is-returning');
    ghost.style.opacity = '1';

    var width = piece.cols * geo.cellSize + Math.max(0, piece.cols - 1) * geo.gap;
    var height = piece.rows * geo.cellSize + Math.max(0, piece.rows - 1) * geo.gap;

    ghost.style.display = 'grid';
    ghost.style.gridTemplateColumns = 'repeat(' + piece.cols + ', ' + geo.cellSize + 'px)';
    ghost.style.gridTemplateRows = 'repeat(' + piece.rows + ', ' + geo.cellSize + 'px)';
    ghost.style.gap = geo.gap + 'px';
    ghost.style.width = width + 'px';
    ghost.style.height = height + 'px';

    var tileCls = 'ghost-cell tile-' + piece.color;
    var cells = piece.cells;
    for (var i = 0; i < ghostCellPool.length; i++) {
      var tile = ghostCellPool[i];
      if (i < cells.length) {
        tile.className = tileCls;
        tile.style.gridRow = String(cells[i][0] + 1);
        tile.style.gridColumn = String(cells[i][1] + 1);
        tile.hidden = false;
      } else {
        tile.hidden = true;
      }
    }

    ghost.hidden = false;
    return { width: width, height: height };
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
      var maxY = (root.innerHeight || 844) - 20;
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

  function applyGhostTransform(x, y, scale) {
    dom.dragGhost.style.transform =
      'translate3d(' + x.toFixed(1) + 'px, ' + y.toFixed(1) + 'px, 0) scale(' + scale.toFixed(3) + ')';
  }

  function stepDragFrame(now) {
    if (!dragState || !dragState.isDragging) return;
    var ds = dragState;
    ds.rafId = null;

    var elapsed = now - ds.pickupStartTime;
    if (elapsed < PICKUP_GLIDE_MS) {
      var t = Math.max(0, elapsed / PICKUP_GLIDE_MS);
      var eased = 1 - Math.pow(1 - t, 3);
      ds.renderX = ds.pickupX + (ds.targetX - ds.pickupX) * eased;
      ds.renderY = ds.pickupY + (ds.targetY - ds.pickupY) * eased;
      ds.renderScale = ds.startScale + (1.0 - ds.startScale) * eased;
      applyGhostTransform(ds.renderX, ds.renderY, ds.renderScale);
      scheduleDragRender(ds);
      return;
    }

    ds.renderX = ds.targetX;
    ds.renderY = ds.targetY;
    ds.renderScale = 1.0;
    applyGhostTransform(ds.renderX, ds.renderY, 1.0);
  }

  function scheduleDragRender(ds) {
    if (!ds || ds.rafId) return;
    if (typeof root.requestAnimationFrame !== 'function') {
      applyGhostTransform(ds.targetX, ds.targetY, 1.0);
      return;
    }
    ds.rafId = root.requestAnimationFrame(stepDragFrame);
  }

  function stopDragLoop(ds) {
    if (ds && ds.rafId && typeof root.cancelAnimationFrame === 'function') {
      root.cancelAnimationFrame(ds.rafId);
      ds.rafId = null;
    }
  }

  function positionDragGhost(clientX, clientY) {
    if (!dragState) return;
    var ds = dragState;
    var coords = computeDragTarget(ds, clientX, clientY);
    ds.targetX = coords.left;
    ds.targetY = coords.top;

    var now = (typeof performance !== 'undefined' && performance.now) ? performance.now() : Date.now();
    if (now - ds.pickupStartTime >= PICKUP_GLIDE_MS) {
      stopDragLoop(ds);
      ds.renderX = coords.left;
      ds.renderY = coords.top;
      ds.renderScale = 1.0;
      applyGhostTransform(coords.left, coords.top, 1.0);
    } else {
      scheduleDragRender(ds);
    }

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
    stopDragLoop(dragState);
    if (immediate !== false) {
      cancelPendingReturn();
    }
    if (dragState && dom.traySlots[dragState.slotIndex]) {
      dom.traySlots[dragState.slotIndex].classList.remove('is-dragging-source');
    }
    if (dom.dragGhost) {
      dom.dragGhost.hidden = true;
      dom.dragGhost.style.transform = '';
      dom.dragGhost.style.opacity = '';
    }
    clearPreview();
    dragState = null;
  }

  function animateReturnToTray(ds) {
    stopDragLoop(ds);
    clearPreview();
    Sound.playCancel();

    var slotIdx = ds.slotIndex;
    var slotEl = dom.traySlots[slotIdx];
    var cachedRect = ds.geo && ds.geo.slotRects && ds.geo.slotRects[slotIdx];
    dragState = null;

    if (!slotEl || !dom.dragGhost || dom.dragGhost.hidden) {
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
      if (!dom.dragGhost || dom.dragGhost.hidden) return;
      applyGhostTransform(returnLeft, returnTop, targetScale);
      dom.dragGhost.style.opacity = '0.82';
    });

    returnTimer = setTimeout(function () {
      returnTimer = null;
      if (dom.dragGhost) {
        dom.dragGhost.classList.remove('is-returning');
        dom.dragGhost.hidden = true;
        dom.dragGhost.style.transform = '';
        dom.dragGhost.style.opacity = '';
      }
      if (slotEl) {
        slotEl.classList.remove('is-dragging-source');
      }
    }, 140);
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
      slotEl.classList.add('is-dragging-source');
    }

    dragState = {
      slotIndex: slotIndex,
      piece: piece,
      pointerId: e.pointerId,
      pointerType: e.pointerType || 'mouse',
      startX: e.clientX,
      startY: e.clientY,
      downTime: now,
      maxTravelSq: 0,
      touchOffsetY: touchLift,
      isDragging: true,
      geo: geo,
      ghostWidth: size.width,
      ghostHeight: size.height,
      startScale: startScale,
      pickupX: initX,
      pickupY: initY,
      pickupStartTime: now,
      renderX: initX,
      renderY: initY,
      renderScale: startScale,
      targetX: 0,
      targetY: 0,
      rafId: null,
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
    applyGhostTransform(dragState.renderX, dragState.renderY, dragState.renderScale);

    updateDragSnapPreview(dragState, coords.left, coords.top);
    scheduleDragRender(dragState);
    Sound.playPickup();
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

    positionDragGhost(cx, cy);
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
      Sound.playPickup();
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

    updateScoreUI(false);

    if (justBrokeRecord) {
      var geoRec = getBoardGeometry();
      spawnFireworks(geoRec.layerWidth / 2, geoRec.layerHeight * 0.25, 3, 2);
      spawnCallout('KỶ LỤC MỚI · NEW BEST!', geoRec.layerWidth / 2, Math.max(30, geoRec.layerHeight * 0.16), 'perfect');
    }

    var needsRefill = isTrayEmpty(state.tray);

    if (res.lineCount > 0) {
      Sound.playClear(res.lineCount, res.nextCombo);
      triggerHaptic(res.lineCount >= 2 || res.nextCombo >= 2 ? [10, 22, 14] : 12);
      if (res.allClear) {
        Sound.playAllClear();
      }

      var geo = getBoardGeometry();

      // Sync DOM board immediately (0ms input lockout!), while Canvas renders the 120fps tile explosion
      renderBoard(false);

      // Pop-animate any placed cells that were not part of the cleared lines
      for (var p = 0; p < res.placedCells.length; p++) {
        var sp = res.placedCells[p];
        if (res.board[sp.row][sp.col] !== null) {
          var sCel = cellEls[sp.row][sp.col];
          sCel.classList.add('is-just-placed');
          (function (node) {
            setTimeout(function () {
              node.classList.remove('is-just-placed');
            }, 210);
          })(sCel);
        }
      }

      spawnClearingTilesFx(res.clearedCells, piece.color, midCell, geo);
      spawnClearBeams(res.clearRows, res.clearCols, piece.color, geo);
      spawnCeramicParticles(res.clearedCells, false);
      spawnShockwave(center.x, center.y, res.lineCount >= 2 ? 115 : 74, TILE_HEX[piece.color] || '#D47353', 2.8);

      var isComboClear = res.nextCombo >= 2;
      var isMajorClear = res.lineCount >= 2 || res.allClear;
      triggerBoardComboImpact(isComboClear || isMajorClear, isComboClear || isMajorClear);

      if (res.allClear) {
        spawnFireworks(geo.layerWidth / 2, geo.layerHeight * 0.48, 5, 4);
      } else if (isMajorClear || isComboClear) {
        var shells = Math.min(4, Math.max(res.lineCount, res.nextCombo));
        spawnFireworks(center.x, center.y, shells, Math.min(4, shells));
      }

      // Authentic Block Blast praise & point popups
      spawnCallout('+' + res.totalPoints, center.x, center.y - 10, 'points');

      if (res.allClear) {
        spawnCallout('ALL CLEAR! +300', geo.layerWidth / 2, geo.layerHeight * 0.44, 'perfect');
      } else if (res.lineCount >= 2) {
        var label = res.lineCount === 2 ? 'GREAT!'
          : (res.lineCount === 3 ? 'AMAZING!'
          : (res.lineCount === 4 ? 'EXCELLENT!' : 'UNBELIEVABLE!'));
        spawnCallout(label, center.x, Math.max(36, center.y - 40), 'multi');
      }

      if (res.nextCombo >= 2) {
        var comboText = res.nextCombo >= 3 ? ('COMBO ×' + res.nextCombo + ' ★') : ('COMBO ×' + res.nextCombo);
        spawnCallout(comboText, center.x, Math.max(24, center.y - (res.lineCount >= 2 ? 68 : 40)), 'combo');
      }

      // Immediate refill / next move with 0ms dead-zone
      finishPostMove(needsRefill);
    } else {
      // Non-clearing placement: update placed cells via diffed render
      for (var i = 0; i < res.placedCells.length; i++) {
        var pc = res.placedCells[i];
        var cel = cellEls[pc.row][pc.col];
        clearAllColorClasses(cel);
        cel.classList.add('is-filled', 'tile-' + piece.color, 'is-just-placed');
        renderedBoard[pc.row][pc.col] = res.board[pc.row][pc.col];
        (function (node) {
          setTimeout(function () {
            node.classList.remove('is-just-placed');
          }, 210);
        })(cel);
      }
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

    if (dom.boardContainer) {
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

    // Animate blast on cleared cells before emptying them
    for (var i = 0; i < rev.clearedCells.length; i++) {
      var cc = rev.clearedCells[i];
      var el = cellEls[cc.row][cc.col];
      el.classList.add('is-revive-blast');
      el.style.setProperty('--clear-delay', (i * 14) + 'ms');
    }

    spawnCeramicParticles(rev.clearedCells, true);
    var geoRev = getBoardGeometry(true);
    var rx = (geoRev.layerWidth || 380) / 2;
    var ry = (geoRev.layerHeight || 380) * 0.46;
    spawnShockwave(rx, ry, 140, '#D47353', 3.4);
    spawnFireworks(rx, ry, 4, 3);
    triggerBoardComboImpact(true, true);
    spawnCallout('REVIVE BLAST!', rx, ry, 'perfect');

    state.board = rev.board;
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
      renderBoard();
      renderTray();
      updateScoreUI(true);
      saveState();
    }, 420);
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
    for (var tk in animTimers) {
      if (Object.prototype.hasOwnProperty.call(animTimers, tk) && animTimers[tk]) {
        clearTimeout(animTimers[tk]);
        animTimers[tk] = null;
      }
    }

    cleanupDragUI(true);
    clearFxCanvas();
    hideBoardToast();

    isAnimatingClear = false;
    isGameOverFlow = false;
    selectedSlot = null;
    currentQuiz = null;

    if (dom.quizModal) dom.quizModal.hidden = true;
    if (dom.boardContainer) {
      dom.boardContainer.classList.remove('is-gameover-shake', 'is-combo-flash', 'is-impact-bump');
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
        invalidateBoardGeometry();
        resizeFxCanvas();
      }, { passive: true });
      root.addEventListener('orientationchange', function () {
        setTimeout(function () {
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

    cacheDOM();
    initBoardDOM();
    initDragGhostPool();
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
