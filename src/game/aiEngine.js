import { EMPTY } from './constants.js';
import { checkWin, isValidMove, switchPlayer } from './gameEngine.js';

const DIRECTIONS = [
  [1, 0],   // 横
  [0, 1],   // 竖
  [1, 1],   // 主对角线
  [1, -1],  // 副对角线
];

export function chooseMove(board, aiPlayer, difficulty = 'easy') {
  const humanPlayer = switchPlayer(aiPlayer);
  const candidates = generateChoice(board);

  // 空棋盘或没有候选点：下中心，否则第一个合法空位
  if (candidates.length === 0) {
    return fallbackMove(board);
  }

  // 如果AI能五连，那么直接下
  for (const [row, col] of candidates) {
    if (wouldWin(board, row, col, aiPlayer)) {
      return [row, col];
    }
  }

  // 如果人类下一步能五连，那么AI堵
  for (const [row, col] of candidates) {
    if (wouldWin(board, row, col, humanPlayer)) {
      return [row, col];
    }
  }

  // 评分：进攻分 + 防守分
  let bestMove = candidates[0];
  let bestScore = -Infinity;

  for (const [row, col] of candidates) {
    const attackScore = scoreMove(board, row, col, aiPlayer);
    const defendScore = scoreMove(board, row, col, humanPlayer);

    // 攻守权重。攻击分=AI落在该点的棋型分。防守分=人类落在该点的棋型分。
    const totalScore = attackScore + defendScore;

    if (totalScore > bestScore) {
      bestScore = totalScore;
      bestMove = [row, col];
    }
  }

  return bestMove;
}

// 假设在空位落子后是否能赢，结束后恢复棋盘
export function wouldWin(board, row, col, player) {
  if (!isValidMove(board, row, col)) return false;

  board[row][col] = player;
  const win = checkWin(board, row, col, player);
  board[row][col] = EMPTY;

  return win;
}

// 假设player落在 (row,col) 后，四个方向的棋型总分
export function scoreMove(board, row, col, player) {
  if (!isValidMove(board, row, col)) return -Infinity;

  board[row][col] = player;
  let total = 0;

  for (const [dr, dc] of DIRECTIONS) {
    total += scoreDirection(board, row, col, dr, dc, player);
  }

  board[row][col] = EMPTY;
  return total;
}

function scoreDirection(board, row, col, dr, dc, player) {
  let count = 1;      // 包含假设落下的这一子
  let openEnds = 0;

  // 正方向连续同色
  let r = row + dr;
  let c = col + dc;
  while (inBounds(board, r, c) && board[r][c] === player) {
    count++;
    r += dr;
    c += dc;
  }
  if (inBounds(board, r, c) && board[r][c] === EMPTY) {
    openEnds++;
  }

  // 反方向连续同色
  r = row - dr;
  c = col - dc;
  while (inBounds(board, r, c) && board[r][c] === player) {
    count++;
    r -= dr;
    c -= dc;
  }
  if (inBounds(board, r, c) && board[r][c] === EMPTY) {
    openEnds++;
  }

  if (count >= 5) return 100000;
  if (count === 4) {
    if (openEnds === 2) return 10000; // 活四
    if (openEnds === 1) return 1000;  // 冲四
    return 0;
  }
  if (count === 3) {
    if (openEnds === 2) return 1000;  // 活三
    if (openEnds === 1) return 100;   // 眠三
    return 0;
  }
  if (count === 2) {
    if (openEnds === 2) return 100;   // 活二
    if (openEnds === 1) return 10;    // 眠二
    return 0;
  }
  if (count === 1) {
    if (openEnds === 2) return 1;
    return 0;
  }
  return 0;
}

function generateChoice(board) {
  const size = board.length;
  const choice = [];

  for (let row = 0; row < size; row++) {
    for (let col = 0; col < size; col++) {
      if (isValidMove(board, row, col) && hasNearbyPiece(board, row, col)) {
        choice.push([row, col]);
      }
    }
  }

  return choice;
}

function hasNearbyPiece(board, row, col) {
  const size = board.length;
  const startRow = Math.max(0, row - 2);
  const endRow = Math.min(size - 1, row + 2);
  const startCol = Math.max(0, col - 2);
  const endCol = Math.min(size - 1, col + 2);

  for (let r = startRow; r <= endRow; r++) {
    for (let c = startCol; c <= endCol; c++) {
      if (board[r][c] !== EMPTY) return true;
    }
  }
  return false;
}

function fallbackMove(board) {
  const size = board.length;
  const center = Math.floor(size / 2);

  if (isValidMove(board, center, center)) {
    return [center, center];
  }

  for (let row = 0; row < size; row++) {
    for (let col = 0; col < size; col++) {
      if (isValidMove(board, row, col)) {
        return [row, col];
      }
    }
  }

  return null;
}

function inBounds(board, row, col) {
  return (
    row >= 0 &&
    row < board.length &&
    col >= 0 &&
    col < board[0].length
  );
}