(function (root) {
  'use strict';

  root.MicroBlast = root.MicroBlast || {};

  var STORAGE_KEY = 'claude_micro_blast_state_v1';
  var TOUCH_GAIN_X = 1.24;
  var TOUCH_GAIN_Y = 1.42;
  var SNAP_RADIUS = 0.58;
  var DRAG_THRESHOLD_PX = 4;

  var TILE_HEX = {
    terracotta: '#D97757',
    ochre: '#CFA046',
    sage: '#648C6E',
    slate: '#5C7D99',
    fig: '#8C6880',
    sienna: '#BA6346',
    teal: '#4E8082'
  };

  var LETTERS = ['A', 'B', 'C', 'D'];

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
    playRevive: function () {}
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
  var previewCells = [];
  var willClearCells = [];

  var state = null;
  var selectedSlot = null;
  var dragState = null;
  var returnTimer = null;
  var dealTimer = null;
  var isAnimatingClear = false;
  var isGameOverFlow = false;
  var gameOverTimer = null;
  var toastTimer = null;
  var clearTimer = null;
  var reviveTimer = null;
  var lastQuestionId = null;

  var currentQuiz = null; // { question, shuffledOrder, correctDisplayIdx, answered, isPractice }

  var scoreTween = { current: 0, target: 0, raf: null };
  var bestTween = { current: 0, target: 0, raf: null };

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

  function saveState() {
    if (!state) return;
    try {
      safeStorageSet(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      // Ignore serialization errors
    }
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
    dom.boardToast = document.getElementById('board-toast');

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
      el.textContent = target.toLocaleString('en-US');
      return;
    }

    var startVal = tweenObj.current;
    var diff = target - startVal;
    var duration = Math.min(360, Math.max(140, Math.abs(diff) * 4));
    var startTime = performance.now();
    tweenObj.target = target;

    function step(now) {
      var t = Math.min(1, (now - startTime) / duration);
      // Ease out cubic
      var eased = 1 - Math.pow(1 - t, 3);
      var val = Math.round(startVal + diff * eased);
      tweenObj.current = val;
      el.textContent = val.toLocaleString('en-US');
      if (t < 1) {
        tweenObj.raf = requestAnimationFrame(step);
      } else {
        tweenObj.current = target;
        el.textContent = target.toLocaleString('en-US');
        tweenObj.raf = null;
      }
    }
    tweenObj.raf = requestAnimationFrame(step);
  }

  function updateScoreUI(immediate) {
    tweenNumber(scoreTween, dom.scoreValue, state.score, immediate);
    tweenNumber(bestTween, dom.bestValue, state.bestScore, immediate);

    if (dom.comboPill) {
      if (state.combo > 0) {
        dom.comboPill.textContent = 'COMBO ×' + state.combo;
        dom.comboPill.classList.remove('is-hidden');
      } else {
        dom.comboPill.classList.add('is-hidden');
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
    for (var r = 0; r < Engine.BOARD_SIZE; r++) {
      var rowArr = [];
      for (var c = 0; c < Engine.BOARD_SIZE; c++) {
        var cell = document.createElement('div');
        cell.className = 'board-cell';
        cell.setAttribute('data-row', String(r));
        cell.setAttribute('data-col', String(c));
        cell.setAttribute('role', 'gridcell');
        dom.gameBoard.appendChild(cell);
        rowArr.push(cell);
      }
      cellEls.push(rowArr);
    }
  }

  function clearAllColorClasses(el) {
    for (var i = 0; i < Engine.COLORS.length; i++) {
      el.classList.remove('tile-' + Engine.COLORS[i]);
      el.classList.remove('preview-' + Engine.COLORS[i]);
    }
  }

  function renderBoard() {
    for (var r = 0; r < Engine.BOARD_SIZE; r++) {
      for (var c = 0; c < Engine.BOARD_SIZE; c++) {
        var cell = cellEls[r][c];
        var color = state.board[r][c];
        cell.className = 'board-cell';
        cell.style.removeProperty('--clear-delay');
        if (color) {
          cell.classList.add('is-filled', 'tile-' + color);
        }
      }
    }
    previewCells = [];
    willClearCells = [];
  }

  function clearPreview() {
    for (var i = 0; i < previewCells.length; i++) {
      var el = previewCells[i];
      el.classList.remove('is-preview');
      for (var ci = 0; ci < Engine.COLORS.length; ci++) {
        el.classList.remove('preview-' + Engine.COLORS[ci]);
      }
    }
    for (var j = 0; j < willClearCells.length; j++) {
      willClearCells[j].classList.remove('is-will-clear');
    }
    previewCells = [];
    willClearCells = [];
  }

  function applyPreview(piece, row, col) {
    clearPreview();
    if (!piece) return null;

    var prev = Engine.previewPlacement(state.board, piece, row, col);
    if (!prev.valid) return null;

    for (var i = 0; i < prev.cells.length; i++) {
      var pc = prev.cells[i];
      var el = cellEls[pc.row][pc.col];
      el.classList.add('is-preview', 'preview-' + piece.color);
      previewCells.push(el);
    }

    for (var j = 0; j < prev.clearCells.length; j++) {
      var cc = prev.clearCells[j];
      var cel = cellEls[cc.row][cc.col];
      cel.classList.add('is-will-clear');
      willClearCells.push(cel);
    }

    return prev;
  }

  // ---------- Tray Rendering ----------

  function renderTray() {
    for (var i = 0; i < 3; i++) {
      var slotEl = dom.traySlots[i];
      if (!slotEl) continue;

      var piece = state.tray[i];
      slotEl.innerHTML = '';
      slotEl.classList.remove('is-blocked', 'is-selected', 'is-empty', 'is-dragging-source');

      if (!piece) {
        slotEl.classList.add('is-empty');
        slotEl.setAttribute('aria-disabled', 'true');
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

      var maxDim = Math.max(piece.rows, piece.cols);
      var grid = document.createElement('div');
      grid.className = 'tray-piece';
      if (maxDim >= 5) {
        grid.style.setProperty('--tile-size', 'calc(var(--mini-tile-size) * 0.76)');
      } else if (maxDim === 4) {
        grid.style.setProperty('--tile-size', 'calc(var(--mini-tile-size) * 0.88)');
      }
      grid.style.gridTemplateColumns = 'repeat(' + piece.cols + ', var(--tile-size, var(--mini-tile-size)))';
      grid.style.gridTemplateRows = 'repeat(' + piece.rows + ', var(--tile-size, var(--mini-tile-size)))';

      for (var k = 0; k < piece.cells.length; k++) {
        var tile = document.createElement('div');
        tile.className = 'mini-tile tile-' + piece.color;
        tile.style.gridRow = String(piece.cells[k][0] + 1);
        tile.style.gridColumn = String(piece.cells[k][1] + 1);
        grid.appendChild(tile);
      }

      slotEl.appendChild(grid);
    }
  }

  // ---------- FX & Feedback ----------

  function getBoardGeometry() {
    var boardRect = dom.gameBoard.getBoundingClientRect();
    var firstRect = cellEls[0][0].getBoundingClientRect();
    var secondRect = cellEls[0][1].getBoundingClientRect();
    var cellSize = firstRect.width;
    var pitch = secondRect.left - firstRect.left;
    var gap = Math.max(0, pitch - cellSize);
    return {
      boardRect: boardRect,
      originLeft: firstRect.left,
      originTop: firstRect.top,
      cellSize: cellSize,
      gap: gap,
      pitch: pitch
    };
  }

  function spawnCeramicParticles(cells, isRevive) {
    if (!dom.fxLayer || !cells || cells.length === 0) return;
    var layerRect = dom.fxLayer.getBoundingClientRect();
    var maxCells = Math.min(cells.length, 24);
    var perCell = cells.length > 14 ? 2 : 3;

    for (var i = 0; i < maxCells; i++) {
      var item = cells[i];
      var cellEl = cellEls[item.row] && cellEls[item.row][item.col];
      if (!cellEl) continue;

      var rect = cellEl.getBoundingClientRect();
      var cx = rect.left - layerRect.left + rect.width / 2;
      var cy = rect.top - layerRect.top + rect.height / 2;
      var colorName = isRevive ? 'terracotta' : (item.color || 'terracotta');

      for (var p = 0; p < perCell; p++) {
        var dot = document.createElement('span');
        dot.className = 'fx-particle tile-' + colorName;
        var angle = (Math.PI * 2 * (p + Math.random())) / perCell;
        var dist = 16 + Math.random() * 28;
        var dx = Math.cos(angle) * dist;
        var dy = Math.sin(angle) * dist - 6;
        var size = (5.5 + Math.random() * 4).toFixed(1) + 'px';
        var rot = Math.round((Math.random() - 0.5) * 180) + 'deg';

        dot.style.left = cx + 'px';
        dot.style.top = cy + 'px';
        dot.style.setProperty('--p-size', size);
        dot.style.setProperty('--dx', dx.toFixed(1) + 'px');
        dot.style.setProperty('--dy', dy.toFixed(1) + 'px');
        dot.style.setProperty('--rot', rot);

        dom.fxLayer.appendChild(dot);
        (function (node) {
          setTimeout(function () {
            if (node.parentNode) node.parentNode.removeChild(node);
          }, 560);
        })(dot);
      }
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
    var layerRect = dom.fxLayer.getBoundingClientRect();
    var rect = cellEls[row][col].getBoundingClientRect();
    return {
      x: rect.left - layerRect.left + rect.width / 2,
      y: rect.top - layerRect.top + rect.height / 2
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

  // ---------- Unified Pointer Drag & Drop (rAF Physics + Ergonomic Touch Gain) ----------

  function buildDragGhost(piece, geo) {
    var ghost = dom.dragGhost;
    ghost.classList.remove('is-returning');
    ghost.style.opacity = '1';
    ghost.innerHTML = '';
    var width = piece.cols * geo.cellSize + Math.max(0, piece.cols - 1) * geo.gap;
    var height = piece.rows * geo.cellSize + Math.max(0, piece.rows - 1) * geo.gap;

    ghost.style.display = 'grid';
    ghost.style.gridTemplateColumns = 'repeat(' + piece.cols + ', ' + geo.cellSize + 'px)';
    ghost.style.gridTemplateRows = 'repeat(' + piece.rows + ', ' + geo.cellSize + 'px)';
    ghost.style.gap = geo.gap + 'px';
    ghost.style.width = width + 'px';
    ghost.style.height = height + 'px';

    for (var i = 0; i < piece.cells.length; i++) {
      var tile = document.createElement('div');
      tile.className = 'ghost-cell tile-' + piece.color;
      tile.style.gridRow = String(piece.cells[i][0] + 1);
      tile.style.gridColumn = String(piece.cells[i][1] + 1);
      ghost.appendChild(tile);
    }

    ghost.hidden = false;
    return { width: width, height: height };
  }

  function findSnappedPlacement(piece, ghostLeft, ghostTop, geo) {
    var floatCol = (ghostLeft - geo.originLeft) / geo.pitch;
    var floatRow = (ghostTop - geo.originTop) / geo.pitch;

    // Quick out-of-bounds reject
    if (floatRow < -1.3 || floatRow > Engine.BOARD_SIZE + 0.6 ||
        floatCol < -1.3 || floatCol > Engine.BOARD_SIZE + 0.6) {
      return null;
    }

    var baseR = Math.round(floatRow);
    var baseC = Math.round(floatCol);
    var best = null;
    var bestDist = Infinity;

    for (var dr = -1; dr <= 1; dr++) {
      for (var dc = -1; dc <= 1; dc++) {
        var r = baseR + dr;
        var c = baseC + dc;
        var dist = Math.hypot(r - floatRow, c - floatCol);
        var withinRadius = dist <= SNAP_RADIUS ||
          (r === baseR && c === baseC && Math.abs(r - floatRow) <= SNAP_RADIUS && Math.abs(c - floatCol) <= SNAP_RADIUS);
        if (!withinRadius) continue;

        if (Engine.canPlace(state.board, piece, r, c) && dist < bestDist) {
          bestDist = dist;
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

      var minX = geo.boardRect.left - geo.cellSize * 0.4;
      var maxX = geo.boardRect.right + geo.cellSize * 0.4;
      var minY = geo.boardRect.top - geo.cellSize * 0.4;
      var maxY = (root.innerHeight || 844) - 24;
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
    var snap = findSnappedPlacement(ds.piece, rawLeft, rawTop, ds.geo);
    if (snap) {
      if (!ds.lastTarget || ds.lastTarget.row !== snap.row || ds.lastTarget.col !== snap.col) {
        ds.lastTarget = snap;
        var prev = applyPreview(ds.piece, snap.row, snap.col);
        Sound.playSnap();
        if (prev && (prev.clearRows.length > 0 || prev.clearCols.length > 0)) {
          var sig = prev.clearRows.join(',') + '|' + prev.clearCols.join(',');
          if (sig !== ds.lastClearSig) {
            ds.lastClearSig = sig;
            Sound.playClearPreview();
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
      'translate3d(' + x.toFixed(2) + 'px, ' + y.toFixed(2) + 'px, 0) scale(' + scale.toFixed(3) + ')';
  }

  function stepDragFrame(now) {
    if (!dragState || !dragState.isDragging) return;
    var ds = dragState;
    var dt = ds.lastFrameTime ? (now - ds.lastFrameTime) / 1000 : (1 / 60);
    if (dt < 0.001) dt = 0.001;
    else if (dt > 0.05) dt = 0.05;
    ds.lastFrameTime = now;

    var visualX = ds.targetX;
    var visualY = ds.targetY;
    if (ds.lastTarget) {
      var snapLeft = ds.geo.originLeft + ds.lastTarget.col * ds.geo.pitch;
      var snapTop = ds.geo.originTop + ds.lastTarget.row * ds.geo.pitch;
      visualX = ds.targetX * 0.76 + snapLeft * 0.24;
      visualY = ds.targetY * 0.76 + snapTop * 0.24;
    }

    var posAlpha = 1 - Math.exp(-32 * dt);
    var scaleAlpha = 1 - Math.exp(-26 * dt);

    ds.renderX += (visualX - ds.renderX) * posAlpha;
    ds.renderY += (visualY - ds.renderY) * posAlpha;
    ds.renderScale += (1.0 - ds.renderScale) * scaleAlpha;

    applyGhostTransform(ds.renderX, ds.renderY, ds.renderScale);

    if (typeof root.requestAnimationFrame === 'function') {
      ds.rafId = root.requestAnimationFrame(stepDragFrame);
    }
  }

  function startDragLoop(ds) {
    if (typeof root.requestAnimationFrame !== 'function') {
      applyGhostTransform(ds.targetX, ds.targetY, 1.0);
      return;
    }
    ds.lastFrameTime = (typeof performance !== 'undefined' && performance.now) ? performance.now() : Date.now();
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
    var coords = computeDragTarget(dragState, clientX, clientY);
    dragState.targetX = coords.left;
    dragState.targetY = coords.top;
    updateDragSnapPreview(dragState, coords.left, coords.top);
    if (typeof root.requestAnimationFrame !== 'function') {
      applyGhostTransform(coords.left, coords.top, 1.0);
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
      dom.dragGhost.innerHTML = '';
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
    dragState = null;

    if (!slotEl || !dom.dragGhost || dom.dragGhost.hidden) {
      cleanupDragUI(true);
      return;
    }

    var rect = slotEl.getBoundingClientRect();
    var returnLeft = (rect.left + rect.width / 2) - ds.ghostWidth / 2;
    var returnTop = (rect.top + rect.height / 2) - ds.ghostHeight / 2;

    dom.dragGhost.classList.add('is-returning');
    void dom.dragGhost.offsetWidth;
    applyGhostTransform(returnLeft, returnTop, ds.startScale || 0.6);
    dom.dragGhost.style.opacity = '0.85';

    returnTimer = setTimeout(function () {
      returnTimer = null;
      if (dom.dragGhost) {
        dom.dragGhost.classList.remove('is-returning');
        dom.dragGhost.hidden = true;
        dom.dragGhost.innerHTML = '';
        dom.dragGhost.style.transform = '';
        dom.dragGhost.style.opacity = '';
      }
      if (slotEl) {
        slotEl.classList.remove('is-dragging-source');
      }
    }, 170);
  }

  function handleSlotPointerDown(slotIndex, e) {
    if (isAnimatingClear || isGameOverFlow) return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;

    Sound.unlock();
    cancelPendingReturn();
    if (dragState) {
      cleanupDragUI(true);
    }

    var piece = state.tray[slotIndex];
    if (!piece || !Engine.hasValidPlacement(state.board, piece)) return;

    e.preventDefault();
    var slotEl = dom.traySlots[slotIndex];
    try {
      slotEl.setPointerCapture(e.pointerId);
    } catch (err) {
      // Ignore synthetic events without active pointerId
    }

    var geo = getBoardGeometry();
    var touchLift = e.pointerType === 'touch'
      ? Math.round(Math.min(92, Math.max(74, geo.cellSize * 2.05)))
      : 0;

    dragState = {
      slotIndex: slotIndex,
      piece: piece,
      pointerId: e.pointerId,
      pointerType: e.pointerType || 'mouse',
      startX: e.clientX,
      startY: e.clientY,
      touchOffsetY: touchLift,
      isDragging: false,
      geo: geo,
      ghostWidth: 0,
      ghostHeight: 0,
      startScale: 0.65,
      renderX: 0,
      renderY: 0,
      renderScale: 0.65,
      targetX: 0,
      targetY: 0,
      rafId: null,
      lastFrameTime: 0,
      lastTarget: null,
      lastClearSig: ''
    };
  }

  function handleSlotPointerMove(e) {
    if (!dragState || e.pointerId !== dragState.pointerId) return;

    var dx = e.clientX - dragState.startX;
    var dy = e.clientY - dragState.startY;
    var dist = Math.hypot(dx, dy);

    if (!dragState.isDragging) {
      var threshold = dragState.pointerType === 'touch' ? 3 : DRAG_THRESHOLD_PX;
      if (dist < threshold) return;

      var slotEl = dom.traySlots[dragState.slotIndex];
      var pieceEl = slotEl ? slotEl.querySelector('.tray-piece') : null;
      var sourceRect = (pieceEl || slotEl).getBoundingClientRect();

      dragState.isDragging = true;
      if (selectedSlot !== null) {
        selectedSlot = null;
        renderTray();
      }

      dragState.geo = getBoardGeometry();
      var size = buildDragGhost(dragState.piece, dragState.geo);
      dragState.ghostWidth = size.width;
      dragState.ghostHeight = size.height;

      var startScale = Math.max(0.45, Math.min(0.85, sourceRect.width / Math.max(1, size.width)));
      dragState.startScale = startScale;
      dragState.renderScale = startScale;
      dragState.renderX = (sourceRect.left + sourceRect.width / 2) - size.width / 2;
      dragState.renderY = (sourceRect.top + sourceRect.height / 2) - size.height / 2;

      if (slotEl) {
        slotEl.classList.add('is-dragging-source');
      }

      var coords = computeDragTarget(dragState, e.clientX, e.clientY);
      dragState.targetX = coords.left;
      dragState.targetY = coords.top;
      applyGhostTransform(dragState.renderX, dragState.renderY, dragState.renderScale);

      updateDragSnapPreview(dragState, coords.left, coords.top);
      startDragLoop(dragState);
      Sound.playPickup();
      return;
    }

    positionDragGhost(e.clientX, e.clientY);
  }

  function handleSlotPointerUp(e) {
    if (!dragState || e.pointerId !== dragState.pointerId) return;

    var ds = dragState;
    var wasDragging = ds.isDragging;
    var slotIndex = ds.slotIndex;
    var target = ds.lastTarget;

    var slotEl = dom.traySlots[slotIndex];
    try {
      if (slotEl && slotEl.hasPointerCapture && slotEl.hasPointerCapture(e.pointerId)) {
        slotEl.releasePointerCapture(e.pointerId);
      }
    } catch (err) {
      // Ignore
    }

    if (!wasDragging) {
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

  function handleSlotPointerCancel(e) {
    if (!dragState) return;
    if (e && dragState.pointerId !== e.pointerId) return;
    if (dragState.isDragging) {
      animateReturnToTray(dragState);
    } else {
      cleanupDragUI(true);
    }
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

    // Update logical state immediately
    state.board = res.board;
    state.tray[slotIndex] = null;
    state.score += res.totalPoints;
    if (state.score > state.bestScore) {
      state.bestScore = state.score;
    }
    state.combo = res.nextCombo;
    state.movesSinceClear = res.nextMovesSinceClear;
    selectedSlot = null;

    // Render placed tiles immediately (even if about to clear, so clearing animation plays on them)
    for (var i = 0; i < res.placedCells.length; i++) {
      var pc = res.placedCells[i];
      var cel = cellEls[pc.row][pc.col];
      clearAllColorClasses(cel);
      cel.classList.add('is-filled', 'tile-' + piece.color, 'is-just-placed');
      (function (node) {
        setTimeout(function () {
          node.classList.remove('is-just-placed');
        }, 220);
      })(cel);
    }

    updateScoreUI(false);

    // Compute anchor center for callouts
    var midIdx = Math.floor(res.placedCells.length / 2);
    var midCell = res.placedCells[midIdx] || { row: row, col: col };
    var center = getCellCenterRelative(midCell.row, midCell.col);

    var needsRefill = isTrayEmpty(state.tray);

    if (res.lineCount > 0) {
      isAnimatingClear = true;
      Sound.playClear(res.lineCount, res.nextCombo);
      if (res.allClear) {
        Sound.playAllClear();
      }

      // Staggered wave clear animation
      for (var k = 0; k < res.clearedCells.length; k++) {
        var cc = res.clearedCells[k];
        var clearEl = cellEls[cc.row][cc.col];
        clearEl.classList.add('is-filled', 'tile-' + (cc.color || piece.color), 'is-clearing');
        clearEl.style.setProperty('--clear-delay', (k * 20) + 'ms');
      }

      spawnCeramicParticles(res.clearedCells, false);

      // Callouts
      spawnCallout('+' + res.totalPoints, center.x, center.y - 10, 'points');

      if (res.allClear) {
        var layerRect = dom.fxLayer.getBoundingClientRect();
        spawnCallout('PERFECT CLEAR! +300', layerRect.width / 2, layerRect.height * 0.44, 'perfect');
      } else if (res.lineCount >= 2) {
        var label = res.lineCount === 2 ? 'DOUBLE CLEAR!' : (res.lineCount === 3 ? 'TRIPLE CLEAR!' : 'MULTI CLEAR!');
        spawnCallout(label, center.x, Math.max(36, center.y - 40), 'multi');
      }

      if (res.nextCombo >= 2) {
        spawnCallout('COMBO ×' + res.nextCombo, center.x, Math.max(24, center.y - (res.lineCount >= 2 ? 68 : 40)), 'combo');
      }

      // Render tray now (with consumed slot cleared); refill after wave settles
      renderTray();

      if (clearTimer) clearTimeout(clearTimer);
      clearTimer = setTimeout(function () {
        clearTimer = null;
        isAnimatingClear = false;
        renderBoard();
        finishPostMove(needsRefill);
      }, 340);
    } else {
      finishPostMove(needsRefill);
    }
  }

  function triggerTrayDealAnimation() {
    if (!dom.pieceTray) return;
    if (dealTimer) {
      clearTimeout(dealTimer);
      dealTimer = null;
    }
    dom.pieceTray.classList.remove('is-dealing');
    void dom.pieceTray.offsetWidth;
    dom.pieceTray.classList.add('is-dealing');
    dealTimer = setTimeout(function () {
      dealTimer = null;
      if (dom.pieceTray) {
        dom.pieceTray.classList.remove('is-dealing');
      }
    }, 380);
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
    saveState();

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

    if (dom.boardContainer) {
      dom.boardContainer.classList.remove('is-gameover-shake');
      // Trigger reflow so shake replays reliably
      void dom.boardContainer.offsetWidth;
      dom.boardContainer.classList.add('is-gameover-shake');
      setTimeout(function () {
        dom.boardContainer.classList.remove('is-gameover-shake');
      }, 540);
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
    var layerRect = dom.fxLayer.getBoundingClientRect();
    spawnCallout('REVIVE BLAST!', layerRect.width / 2, layerRect.height * 0.46, 'perfect');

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
    if (dealTimer) { clearTimeout(dealTimer); dealTimer = null; }

    cleanupDragUI(true);
    hideBoardToast();

    isAnimatingClear = false;
    isGameOverFlow = false;
    selectedSlot = null;
    currentQuiz = null;

    if (dom.quizModal) dom.quizModal.hidden = true;
    if (dom.boardContainer) dom.boardContainer.classList.remove('is-gameover-shake');

    state = createFreshState(true);
    renderBoard();
    renderTray();
    triggerTrayDealAnimation();
    updateScoreUI(true);
    updateAccuracyAndBadges();
    saveState();
  }

  // ---------- Event Binding ----------

  function bindEvents() {
    // Tray slot pointer events (unified touch + mouse + pen)
    for (var i = 0; i < dom.traySlots.length; i++) {
      (function (slotIdx) {
        var slotEl = dom.traySlots[slotIdx];
        if (!slotEl) return;
        slotEl.addEventListener('pointerdown', function (e) {
          handleSlotPointerDown(slotIdx, e);
        });
        slotEl.addEventListener('pointermove', handleSlotPointerMove);
        slotEl.addEventListener('pointerup', handleSlotPointerUp);
        slotEl.addEventListener('pointercancel', handleSlotPointerCancel);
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
      renderBoard();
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

    state = loadState();
    applyTheme(state.theme);
    applySoundUI();
    applyLangMode(state.langMode);

    renderBoard();
    renderTray();
    updateScoreUI(true);
    updateAccuracyAndBadges();
    bindEvents();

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
