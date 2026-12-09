(function (root) {
  'use strict';

  root.MicroBlast = root.MicroBlast || {};

  var BOARD_SIZE = 8;

  var COLORS = [
    'terracotta',
    'ochre',
    'sage',
    'slate',
    'fig',
    'sienna',
    'teal'
  ];

  function defineShape(id, cells, tier, weight) {
    var maxR = 0;
    var maxC = 0;
    var i;
    for (i = 0; i < cells.length; i++) {
      if (cells[i][0] > maxR) maxR = cells[i][0];
      if (cells[i][1] > maxC) maxC = cells[i][1];
    }
    var rows = maxR + 1;
    var cols = maxC + 1;
    var rowCounts = new Array(rows);
    var colCounts = new Array(cols);
    for (i = 0; i < rows; i++) rowCounts[i] = 0;
    for (i = 0; i < cols; i++) colCounts[i] = 0;
    for (i = 0; i < cells.length; i++) {
      rowCounts[cells[i][0]]++;
      colCounts[cells[i][1]]++;
    }
    return {
      id: id,
      cells: cells,
      rows: rows,
      cols: cols,
      rowCounts: rowCounts,
      colCounts: colCounts,
      tier: tier,
      weight: weight
    };
  }

  // Authentic full Block Blast polyomino library (no rotation)
  var SHAPES = [
    // --- Small ---
    defineShape('1x1', [[0, 0]], 'small', 0.35),
    defineShape('1x2', [[0, 0], [0, 1]], 'small', 1.0),
    defineShape('2x1', [[0, 0], [1, 0]], 'small', 1.0),
    defineShape('1x3', [[0, 0], [0, 1], [0, 2]], 'small', 1.15),
    defineShape('3x1', [[0, 0], [1, 0], [2, 0]], 'small', 1.15),
    defineShape('2x2', [[0, 0], [0, 1], [1, 0], [1, 1]], 'small', 1.25),
    // 3-cell corner Ls (4 orientations)
    defineShape('l3_tl', [[0, 0], [0, 1], [1, 0]], 'small', 0.9),
    defineShape('l3_tr', [[0, 0], [0, 1], [1, 1]], 'small', 0.9),
    defineShape('l3_bl', [[0, 0], [1, 0], [1, 1]], 'small', 0.9),
    defineShape('l3_br', [[0, 1], [1, 0], [1, 1]], 'small', 0.9),
    // 2-cell diagonals (2 orientations)
    defineShape('diag2_dr', [[0, 0], [1, 1]], 'small', 0.55),
    defineShape('diag2_dl', [[0, 1], [1, 0]], 'small', 0.55),

    // --- Medium ---
    defineShape('1x4', [[0, 0], [0, 1], [0, 2], [0, 3]], 'medium', 1.05),
    defineShape('4x1', [[0, 0], [1, 0], [2, 0], [3, 0]], 'medium', 1.05),
    defineShape('2x3', [[0, 0], [0, 1], [0, 2], [1, 0], [1, 1], [1, 2]], 'medium', 0.9),
    defineShape('3x2', [[0, 0], [0, 1], [1, 0], [1, 1], [2, 0], [2, 1]], 'medium', 0.9),
    // T (4 orientations)
    defineShape('t_down', [[0, 0], [0, 1], [0, 2], [1, 1]], 'medium', 0.85),
    defineShape('t_up', [[0, 1], [1, 0], [1, 1], [1, 2]], 'medium', 0.85),
    defineShape('t_right', [[0, 0], [1, 0], [2, 0], [1, 1]], 'medium', 0.85),
    defineShape('t_left', [[0, 1], [1, 0], [1, 1], [2, 1]], 'medium', 0.85),
    // 4-cell L & J (8 orientations)
    defineShape('l4_v1', [[0, 0], [1, 0], [2, 0], [2, 1]], 'medium', 0.75),
    defineShape('l4_v2', [[0, 1], [1, 1], [2, 1], [2, 0]], 'medium', 0.75),
    defineShape('l4_v3', [[0, 0], [0, 1], [1, 0], [2, 0]], 'medium', 0.75),
    defineShape('l4_v4', [[0, 0], [0, 1], [1, 1], [2, 1]], 'medium', 0.75),
    defineShape('l4_h1', [[0, 0], [1, 0], [1, 1], [1, 2]], 'medium', 0.75),
    defineShape('l4_h2', [[0, 2], [1, 0], [1, 1], [1, 2]], 'medium', 0.75),
    defineShape('l4_h3', [[0, 0], [0, 1], [0, 2], [1, 0]], 'medium', 0.75),
    defineShape('l4_h4', [[0, 0], [0, 1], [0, 2], [1, 2]], 'medium', 0.75),
    // S & Z (4 orientations)
    defineShape('s_h', [[0, 1], [0, 2], [1, 0], [1, 1]], 'medium', 0.7),
    defineShape('z_h', [[0, 0], [0, 1], [1, 1], [1, 2]], 'medium', 0.7),
    defineShape('s_v', [[0, 0], [1, 0], [1, 1], [2, 1]], 'medium', 0.7),
    defineShape('z_v', [[0, 1], [1, 0], [1, 1], [2, 0]], 'medium', 0.7),
    // 3-cell diagonals (2 orientations, authentic Block Blast regular shapes)
    defineShape('diag3_dr', [[0, 0], [1, 1], [2, 2]], 'medium', 0.36),
    defineShape('diag3_dl', [[0, 2], [1, 1], [2, 0]], 'medium', 0.36),

    // --- Large ---
    defineShape('1x5', [[0, 0], [0, 1], [0, 2], [0, 3], [0, 4]], 'large', 0.85),
    defineShape('5x1', [[0, 0], [1, 0], [2, 0], [3, 0], [4, 0]], 'large', 0.85),
    defineShape('3x3', [
      [0, 0], [0, 1], [0, 2],
      [1, 0], [1, 1], [1, 2],
      [2, 0], [2, 1], [2, 2]
    ], 'large', 0.8),
    // 5-cell big corner Ls (4 orientations)
    defineShape('l5_tl', [[0, 0], [0, 1], [0, 2], [1, 0], [2, 0]], 'large', 0.65),
    defineShape('l5_tr', [[0, 0], [0, 1], [0, 2], [1, 2], [2, 2]], 'large', 0.65),
    defineShape('l5_bl', [[0, 0], [1, 0], [2, 0], [2, 1], [2, 2]], 'large', 0.65),
    defineShape('l5_br', [[0, 2], [1, 2], [2, 0], [2, 1], [2, 2]], 'large', 0.65)
  ];

  var SHAPE_MAP = {};
  for (var si = 0; si < SHAPES.length; si++) {
    SHAPE_MAP[SHAPES[si].id] = SHAPES[si];
  }

  var uidCounter = 0;

  function createEmptyBoard() {
    var board = [];
    for (var r = 0; r < BOARD_SIZE; r++) {
      var row = [];
      for (var c = 0; c < BOARD_SIZE; c++) {
        row.push(null);
      }
      board.push(row);
    }
    return board;
  }

  function cloneBoard(board) {
    var copy = new Array(BOARD_SIZE);
    for (var r = 0; r < BOARD_SIZE; r++) {
      copy[r] = board[r].slice();
    }
    return copy;
  }

  function canPlace(board, piece, row, col) {
    if (!board || !piece || !piece.cells) return false;
    if (typeof row !== 'number' || typeof col !== 'number') return false;
    if ((row | 0) !== row || (col | 0) !== col) return false;

    var cells = piece.cells;
    for (var i = 0; i < cells.length; i++) {
      var r = row + cells[i][0];
      var c = col + cells[i][1];
      if (r < 0 || r >= BOARD_SIZE || c < 0 || c >= BOARD_SIZE) {
        return false;
      }
      if (board[r][c] !== null) {
        return false;
      }
    }
    return true;
  }

  function hasValidPlacement(board, piece) {
    if (!board || !piece || !piece.cells) return false;
    var maxRow = BOARD_SIZE - (piece.rows || 1);
    var maxCol = BOARD_SIZE - (piece.cols || 1);
    for (var r = 0; r <= maxRow; r++) {
      for (var c = 0; c <= maxCol; c++) {
        if (canPlace(board, piece, r, c)) {
          return true;
        }
      }
    }
    return false;
  }

  function hasAnyValidMove(board, tray) {
    if (!board || !Array.isArray(tray)) return false;
    for (var i = 0; i < tray.length; i++) {
      if (tray[i] && hasValidPlacement(board, tray[i])) {
        return true;
      }
    }
    return false;
  }

  function simulatePlaceAndClear(board, piece, row, col) {
    var next = cloneBoard(board);
    var cells = piece.cells;
    var fill = piece.color || 'terracotta';
    for (var i = 0; i < cells.length; i++) {
      next[row + cells[i][0]][col + cells[i][1]] = fill;
    }

    var fullRows = [];
    var fullCols = [];
    var r, c, full;

    for (r = 0; r < BOARD_SIZE; r++) {
      full = true;
      for (c = 0; c < BOARD_SIZE; c++) {
        if (next[r][c] === null) {
          full = false;
          break;
        }
      }
      if (full) fullRows.push(r);
    }

    for (c = 0; c < BOARD_SIZE; c++) {
      full = true;
      for (r = 0; r < BOARD_SIZE; r++) {
        if (next[r][c] === null) {
          full = false;
          break;
        }
      }
      if (full) fullCols.push(c);
    }

    for (var ri = 0; ri < fullRows.length; ri++) {
      var rr = fullRows[ri];
      for (c = 0; c < BOARD_SIZE; c++) {
        next[rr][c] = null;
      }
    }
    for (var ci = 0; ci < fullCols.length; ci++) {
      var cc = fullCols[ci];
      for (r = 0; r < BOARD_SIZE; r++) {
        next[r][cc] = null;
      }
    }

    return {
      board: next,
      cleared: fullRows.length + fullCols.length
    };
  }

  function getCandidatePlacements(board, piece) {
    var clearing = [];
    var regular = [];
    var maxRow = BOARD_SIZE - (piece.rows || 1);
    var maxCol = BOARD_SIZE - (piece.cols || 1);

    for (var r = 0; r <= maxRow; r++) {
      for (var c = 0; c <= maxCol; c++) {
        if (!canPlace(board, piece, r, c)) continue;
        // Quick check whether this placement completes at least one row or col
        var sim = simulatePlaceAndClear(board, piece, r, c);
        if (sim.cleared > 0) {
          clearing.push({ r: r, c: c, board: sim.board, cleared: sim.cleared });
        } else {
          regular.push({ r: r, c: c, board: sim.board, cleared: 0 });
        }
      }
    }

    if (clearing.length > 1) {
      clearing.sort(function (a, b) { return b.cleared - a.cleared; });
    }
    return clearing.concat(regular);
  }

  function findCandidatePositions(board, piece) {
    var rowCounts = [0, 0, 0, 0, 0, 0, 0, 0];
    var colCounts = [0, 0, 0, 0, 0, 0, 0, 0];
    var r, c, i;

    for (r = 0; r < BOARD_SIZE; r++) {
      var rowArr = board[r];
      var rc = 0;
      for (c = 0; c < BOARD_SIZE; c++) {
        if (rowArr[c] !== null) {
          rc++;
          colCounts[c]++;
        }
      }
      rowCounts[r] = rc;
    }

    var pRows = piece.rows || 1;
    var pCols = piece.cols || 1;
    var pieceRowCounts = piece.rowCounts;
    var pieceColCounts = piece.colCounts;
    if (!pieceRowCounts || !pieceColCounts) {
      pieceRowCounts = [0, 0, 0, 0, 0];
      pieceColCounts = [0, 0, 0, 0, 0];
      for (i = 0; i < piece.cells.length; i++) {
        pieceRowCounts[piece.cells[i][0]]++;
        pieceColCounts[piece.cells[i][1]]++;
      }
    }

    var maxRow = BOARD_SIZE - pRows;
    var maxCol = BOARD_SIZE - pCols;
    var clearing = [];
    var regular = [];

    for (r = 0; r <= maxRow; r++) {
      for (c = 0; c <= maxCol; c++) {
        if (!canPlace(board, piece, r, c)) continue;
        var clears = 0;
        for (i = 0; i < pRows; i++) {
          if (pieceRowCounts[i] > 0 && rowCounts[r + i] + pieceRowCounts[i] === BOARD_SIZE) {
            clears++;
          }
        }
        for (i = 0; i < pCols; i++) {
          if (pieceColCounts[i] > 0 && colCounts[c + i] + pieceColCounts[i] === BOARD_SIZE) {
            clears++;
          }
        }
        if (clears > 0) {
          clearing.push({ r: r, c: c, cleared: clears });
        } else {
          regular.push({ r: r, c: c, cleared: 0 });
        }
      }
    }

    if (clearing.length > 1) {
      clearing.sort(function (a, b) { return b.cleared - a.cleared; });
    }
    return clearing.concat(regular);
  }

  function canPlaceAllInSomeOrder(board, pieces, requireClear) {
    var list = [];
    if (Array.isArray(pieces)) {
      for (var i = 0; i < pieces.length; i++) {
        if (pieces[i]) list.push(pieces[i]);
      }
    }
    if (list.length === 0) return true;
    if (list.length === 1) {
      if (!requireClear) return hasValidPlacement(board, list[0]);
      var singlePos = findCandidatePositions(board, list[0]);
      return singlePos.length > 0 && singlePos[0].cleared > 0;
    }

    var budget = { remaining: 900 };

    function dfs(curBoard, rem, hadClear) {
      if (rem.length === 0) return !requireClear || hadClear;
      if (rem.length === 1) {
        if (!requireClear || hadClear) return hasValidPlacement(curBoard, rem[0]);
        var lastPos = findCandidatePositions(curBoard, rem[0]);
        return lastPos.length > 0 && lastPos[0].cleared > 0;
      }
      if (budget.remaining <= 0) return false;

      // Gather lightweight candidate positions without cloning boards; order smallest non-empty first (MRV)
      var branches = [];
      var seenShape = {};
      for (var idx = 0; idx < rem.length; idx++) {
        var piece = rem[idx];
        var key = piece.shapeId || piece.id || String(idx);
        if (seenShape[key]) continue;
        seenShape[key] = true;

        var positions = findCandidatePositions(curBoard, piece);
        if (positions.length === 0) continue;
        branches.push({ idx: idx, piece: piece, positions: positions });
      }

      if (branches.length === 0) return false;
      if (branches.length > 1) {
        branches.sort(function (a, b) {
          return a.positions.length - b.positions.length;
        });
      }

      for (var b = 0; b < branches.length; b++) {
        var br = branches[b];
        var nextRem = [];
        for (var j = 0; j < rem.length; j++) {
          if (j !== br.idx) nextRem.push(rem[j]);
        }

        var posList = br.positions;
        for (var k = 0; k < posList.length; k++) {
          budget.remaining--;
          if (budget.remaining <= 0) return false;
          var pos = posList[k];
          var sim = simulatePlaceAndClear(curBoard, br.piece, pos.r, pos.c);
          if (dfs(sim.board, nextRem, hadClear || sim.cleared > 0)) {
            return true;
          }
        }
      }
      return false;
    }

    return dfs(board, list, false);
  }

  function getShapeWeightForScore(shape, score) {
    var s = Number(score) || 0;
    if (shape.tier === 'large') {
      if (s < 350) return shape.weight * 0.42;
      if (s < 1500) return shape.weight * 0.72;
      if (s < 5000) return shape.weight;
      return shape.weight * 1.22;
    }
    if (shape.tier === 'small') {
      if (s < 350) return shape.weight * 1.2;
      if (s >= 5000) return shape.weight * 0.88;
      return shape.weight;
    }
    return shape.weight;
  }

  // Precomputed cumulative/bracket weight tables across the 4 score brackets (zero per-draw allocations)
  var BRACKET_SCORES = [0, 500, 2000, 6000];
  var WEIGHT_TABLES = (function buildWeightTables() {
    var tables = new Array(BRACKET_SCORES.length);
    for (var b = 0; b < BRACKET_SCORES.length; b++) {
      var refScore = BRACKET_SCORES[b];
      var withLarge = new Array(SHAPES.length);
      var noLarge = new Array(SHAPES.length);
      var totalLarge = 0;
      var totalNoLarge = 0;
      for (var i = 0; i < SHAPES.length; i++) {
        var sh = SHAPES[i];
        var w = getShapeWeightForScore(sh, refScore);
        withLarge[i] = w;
        totalLarge += w;
        var wn = sh.tier === 'large' ? 0 : w;
        noLarge[i] = wn;
        totalNoLarge += wn;
      }
      tables[b] = {
        allow: { weights: withLarge, total: totalLarge },
        deny: { weights: noLarge, total: totalNoLarge }
      };
    }
    return tables;
  })();

  function pickWeightedShape(score, allowLarge) {
    var s = Number(score) || 0;
    var bracketIdx = s < 350 ? 0 : (s < 1500 ? 1 : (s < 5000 ? 2 : 3));
    var entry = allowLarge ? WEIGHT_TABLES[bracketIdx].allow : WEIGHT_TABLES[bracketIdx].deny;
    var weights = entry.weights;
    var r = Math.random() * entry.total;
    for (var j = 0; j < SHAPES.length; j++) {
      r -= weights[j];
      if (r <= 0) return SHAPES[j];
    }
    return SHAPES[0];
  }

  function makePieceFromShape(shape, color) {
    uidCounter++;
    var clonedCells = new Array(shape.cells.length);
    for (var i = 0; i < shape.cells.length; i++) {
      clonedCells[i] = [shape.cells[i][0], shape.cells[i][1]];
    }
    return {
      uid: 'p_' + uidCounter + '_' + Math.random().toString(36).slice(2, 6),
      shapeId: shape.id,
      cells: clonedCells,
      rows: shape.rows,
      cols: shape.cols,
      rowCounts: shape.rowCounts,
      colCounts: shape.colCounts,
      color: color
    };
  }

  function pickTrioColors() {
    var pool = COLORS.slice();
    for (var i = pool.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = pool[i];
      pool[i] = pool[j];
      pool[j] = tmp;
    }
    return [pool[0], pool[1], pool[2]];
  }

  function drawCandidateTrio(score) {
    var s = Number(score) || 0;
    var maxLarge = s < 1500 ? 1 : 2;
    var shapes = [];
    var largeCount = 0;

    for (var i = 0; i < 3; i++) {
      var sh = pickWeightedShape(s, largeCount < maxLarge);
      // Avoid 3 identical shapes in one tray
      if (i === 2 && shapes[0].id === shapes[1].id && sh.id === shapes[0].id) {
        var guard = 0;
        while (sh.id === shapes[0].id && guard < 12) {
          sh = pickWeightedShape(s, largeCount < maxLarge);
          guard++;
        }
      }
      if (sh.tier === 'large') largeCount++;
      shapes.push(sh);
    }

    var colors = pickTrioColors();
    return [
      makePieceFromShape(shapes[0], colors[0]),
      makePieceFromShape(shapes[1], colors[1]),
      makePieceFromShape(shapes[2], colors[2])
    ];
  }

  function countOccupiedCells(board) {
    var count = 0;
    for (var r = 0; r < BOARD_SIZE; r++) {
      for (var c = 0; c < BOARD_SIZE; c++) {
        if (board[r][c] !== null) count++;
      }
    }
    return count;
  }

  function countImmediatelyPlaceable(board, trio) {
    var count = 0;
    for (var i = 0; i < trio.length; i++) {
      if (hasValidPlacement(board, trio[i])) count++;
    }
    return count;
  }

  function generateTray(board, score) {
    var s = Number(score) || 0;
    var occupied = countOccupiedCells(board);
    var crowded = occupied >= 34;
    var attempt, trio;
    var bestFallback = null;
    var bestCount = 0;

    // Pass 1a: When board > 52% full, prioritize a 3-piece solvable trio that enables at least 1 line clear
    if (crowded) {
      for (attempt = 0; attempt < 16; attempt++) {
        trio = drawCandidateTrio(s);
        if (canPlaceAllInSomeOrder(board, trio, true)) {
          return trio;
        }
      }
    }

    // Pass 1b: Up to 28 attempts for any trio where all 3 can be placed in some order
    for (attempt = 0; attempt < 28; attempt++) {
      trio = drawCandidateTrio(s);
      if (canPlaceAllInSomeOrder(board, trio, false)) {
        return trio;
      }
      var imm = countImmediatelyPlaceable(board, trio);
      if (imm > bestCount) {
        bestCount = imm;
        bestFallback = trio;
      }
    }

    if (bestFallback && bestCount >= 2) {
      return bestFallback;
    }

    // Pass 2: Quick fallback up to 16 attempts where at least 1-2 pieces fit immediately
    for (attempt = 0; attempt < 16; attempt++) {
      trio = drawCandidateTrio(s);
      var placeable = countImmediatelyPlaceable(board, trio);
      if (placeable >= 2) {
        return trio;
      }
      if (placeable > bestCount) {
        bestCount = placeable;
        bestFallback = trio;
      }
    }
    if (bestFallback && bestCount >= 1) {
      return bestFallback;
    }

    // Pass 3: Final weighted draw so genuine Game Over occurs naturally when packed
    return drawCandidateTrio(s);
  }

  function previewPlacement(board, piece, row, col) {
    if (!canPlace(board, piece, row, col)) {
      return {
        valid: false,
        cells: [],
        clearRows: [],
        clearCols: [],
        clearCells: []
      };
    }

    var placedCells = [];
    var placedMap = {};
    for (var i = 0; i < piece.cells.length; i++) {
      var pr = row + piece.cells[i][0];
      var pc = col + piece.cells[i][1];
      placedCells.push({ row: pr, col: pc });
      placedMap[pr + ',' + pc] = true;
    }

    var clearRows = [];
    var clearCols = [];
    var r, c, full;

    for (r = 0; r < BOARD_SIZE; r++) {
      full = true;
      for (c = 0; c < BOARD_SIZE; c++) {
        if (board[r][c] === null && !placedMap[r + ',' + c]) {
          full = false;
          break;
        }
      }
      if (full) clearRows.push(r);
    }

    for (c = 0; c < BOARD_SIZE; c++) {
      full = true;
      for (r = 0; r < BOARD_SIZE; r++) {
        if (board[r][c] === null && !placedMap[r + ',' + c]) {
          full = false;
          break;
        }
      }
      if (full) clearCols.push(c);
    }

    var clearCells = [];
    var seen = {};
    for (var ri = 0; ri < clearRows.length; ri++) {
      var rr = clearRows[ri];
      for (c = 0; c < BOARD_SIZE; c++) {
        var rk = rr + ',' + c;
        if (!seen[rk]) {
          seen[rk] = true;
          clearCells.push({ row: rr, col: c });
        }
      }
    }
    for (var ci = 0; ci < clearCols.length; ci++) {
      var cc = clearCols[ci];
      for (r = 0; r < BOARD_SIZE; r++) {
        var ck = r + ',' + cc;
        if (!seen[ck]) {
          seen[ck] = true;
          clearCells.push({ row: r, col: cc });
        }
      }
    }

    return {
      valid: true,
      cells: placedCells,
      clearRows: clearRows,
      clearCols: clearCols,
      clearCells: clearCells
    };
  }

  function applyMove(board, piece, row, col, combo, movesSinceClear) {
    var curCombo = Number(combo) || 0;
    var curMoves = Number(movesSinceClear) || 0;

    if (!canPlace(board, piece, row, col)) {
      return {
        valid: false,
        board: board,
        placedCells: [],
        clearRows: [],
        clearCols: [],
        clearedCells: [],
        lineCount: 0,
        allClear: false,
        nextCombo: curCombo,
        nextMovesSinceClear: curMoves,
        placePoints: 0,
        clearPoints: 0,
        allClearPoints: 0,
        totalPoints: 0
      };
    }

    var nextBoard = cloneBoard(board);
    var placedCells = [];
    var fill = piece.color || COLORS[0];

    for (var i = 0; i < piece.cells.length; i++) {
      var pr = row + piece.cells[i][0];
      var pc = col + piece.cells[i][1];
      nextBoard[pr][pc] = fill;
      placedCells.push({ row: pr, col: pc });
    }

    var clearRows = [];
    var clearCols = [];
    var r, c, full;

    for (r = 0; r < BOARD_SIZE; r++) {
      full = true;
      for (c = 0; c < BOARD_SIZE; c++) {
        if (nextBoard[r][c] === null) {
          full = false;
          break;
        }
      }
      if (full) clearRows.push(r);
    }

    for (c = 0; c < BOARD_SIZE; c++) {
      full = true;
      for (r = 0; r < BOARD_SIZE; r++) {
        if (nextBoard[r][c] === null) {
          full = false;
          break;
        }
      }
      if (full) clearCols.push(c);
    }

    var clearedCells = [];
    var seen = {};
    for (var ri = 0; ri < clearRows.length; ri++) {
      var rr = clearRows[ri];
      for (c = 0; c < BOARD_SIZE; c++) {
        var rk = rr + ',' + c;
        if (!seen[rk]) {
          seen[rk] = true;
          clearedCells.push({ row: rr, col: c, color: nextBoard[rr][c] });
        }
      }
    }
    for (var ci = 0; ci < clearCols.length; ci++) {
      var cc = clearCols[ci];
      for (r = 0; r < BOARD_SIZE; r++) {
        var ck = r + ',' + cc;
        if (!seen[ck]) {
          seen[ck] = true;
          clearedCells.push({ row: r, col: cc, color: nextBoard[r][cc] });
        }
      }
    }

    for (var k = 0; k < clearedCells.length; k++) {
      nextBoard[clearedCells[k].row][clearedCells[k].col] = null;
    }

    var lineCount = clearRows.length + clearCols.length;
    var nextCombo;
    var nextMovesSinceClear;

    if (lineCount > 0) {
      nextCombo = curMoves < 3 ? curCombo + 1 : 1;
      nextMovesSinceClear = 0;
    } else {
      nextMovesSinceClear = curMoves + 1;
      nextCombo = nextMovesSinceClear >= 3 ? 0 : curCombo;
    }

    var placePoints = piece.cells.length;
    var baseClearPoints = lineCount > 0
      ? (lineCount === 1 ? 10 : 10 * lineCount * (lineCount - 1))
      : 0;
    var clearPoints = baseClearPoints * nextCombo;

    var allClear = false;
    var allClearPoints = 0;
    if (lineCount > 0) {
      allClear = true;
      for (r = 0; r < BOARD_SIZE && allClear; r++) {
        for (c = 0; c < BOARD_SIZE; c++) {
          if (nextBoard[r][c] !== null) {
            allClear = false;
            break;
          }
        }
      }
      if (allClear) {
        allClearPoints = 300;
      }
    }

    var totalPoints = placePoints + clearPoints + allClearPoints;

    return {
      valid: true,
      board: nextBoard,
      placedCells: placedCells,
      clearRows: clearRows,
      clearCols: clearCols,
      clearedCells: clearedCells,
      lineCount: lineCount,
      allClear: allClear,
      nextCombo: nextCombo,
      nextMovesSinceClear: nextMovesSinceClear,
      placePoints: placePoints,
      clearPoints: clearPoints,
      allClearPoints: allClearPoints,
      totalPoints: totalPoints
    };
  }

  function reviveBoard(board) {
    var nextBoard = cloneBoard(board);
    var r, c;

    // Strategy A: Densest 4x4 subgrid (tie-breaker: closer to board center (2,2))
    var bestBox = { r0: 2, c0: 2, count: -1, dist: 999 };
    for (var r0 = 0; r0 <= BOARD_SIZE - 4; r0++) {
      for (var c0 = 0; c0 <= BOARD_SIZE - 4; c0++) {
        var cnt = 0;
        for (r = r0; r < r0 + 4; r++) {
          for (c = c0; c < c0 + 4; c++) {
            if (nextBoard[r][c] !== null) cnt++;
          }
        }
        var dist = Math.abs(r0 - 2) + Math.abs(c0 - 2);
        if (cnt > bestBox.count || (cnt === bestBox.count && dist < bestBox.dist)) {
          bestBox = { r0: r0, c0: c0, count: cnt, dist: dist };
        }
      }
    }

    var boxCells = [];
    for (r = bestBox.r0; r < bestBox.r0 + 4; r++) {
      for (c = bestBox.c0; c < bestBox.c0 + 4; c++) {
        if (nextBoard[r][c] !== null) {
          boxCells.push({ row: r, col: c, color: nextBoard[r][c] });
        }
      }
    }

    // Strategy B: 2 fullest rows + 2 fullest columns
    var rowCounts = [];
    var colCounts = [];
    for (r = 0; r < BOARD_SIZE; r++) {
      var rc = 0;
      for (c = 0; c < BOARD_SIZE; c++) {
        if (nextBoard[r][c] !== null) rc++;
      }
      rowCounts.push({ idx: r, count: rc, dist: Math.abs(r - 3.5) });
    }
    for (c = 0; c < BOARD_SIZE; c++) {
      var cc = 0;
      for (r = 0; r < BOARD_SIZE; r++) {
        if (nextBoard[r][c] !== null) cc++;
      }
      colCounts.push({ idx: c, count: cc, dist: Math.abs(c - 3.5) });
    }

    rowCounts.sort(function (a, b) {
      if (b.count !== a.count) return b.count - a.count;
      return a.dist - b.dist;
    });
    colCounts.sort(function (a, b) {
      if (b.count !== a.count) return b.count - a.count;
      return a.dist - b.dist;
    });

    var topRows = [rowCounts[0].idx, rowCounts[1].idx];
    var topCols = [colCounts[0].idx, colCounts[1].idx];
    var crossCells = [];
    var seen = {};

    for (var ri = 0; ri < topRows.length; ri++) {
      var rr = topRows[ri];
      for (c = 0; c < BOARD_SIZE; c++) {
        if (nextBoard[rr][c] !== null) {
          var rk = rr + ',' + c;
          if (!seen[rk]) {
            seen[rk] = true;
            crossCells.push({ row: rr, col: c, color: nextBoard[rr][c] });
          }
        }
      }
    }
    for (var ci = 0; ci < topCols.length; ci++) {
      var colIdx = topCols[ci];
      for (r = 0; r < BOARD_SIZE; r++) {
        if (nextBoard[r][colIdx] !== null) {
          var ck = r + ',' + colIdx;
          if (!seen[ck]) {
            seen[ck] = true;
            crossCells.push({ row: r, col: colIdx, color: nextBoard[r][colIdx] });
          }
        }
      }
    }

    var chosenCells = crossCells.length > boxCells.length ? crossCells : boxCells;
    for (var k = 0; k < chosenCells.length; k++) {
      nextBoard[chosenCells[k].row][chosenCells[k].col] = null;
    }

    return {
      board: nextBoard,
      clearedCells: chosenCells
    };
  }

  root.MicroBlast.Engine = {
    BOARD_SIZE: BOARD_SIZE,
    COLORS: COLORS,
    SHAPES: SHAPES,
    SHAPE_MAP: SHAPE_MAP,
    createEmptyBoard: createEmptyBoard,
    cloneBoard: cloneBoard,
    canPlace: canPlace,
    hasValidPlacement: hasValidPlacement,
    hasAnyValidMove: hasAnyValidMove,
    canPlaceAllInSomeOrder: canPlaceAllInSomeOrder,
    generateTray: generateTray,
    previewPlacement: previewPlacement,
    applyMove: applyMove,
    reviveBoard: reviveBoard
  };
})(typeof window !== 'undefined' ? window : globalThis);
