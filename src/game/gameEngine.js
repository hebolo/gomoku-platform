import { EMPTY, BLACK, WHITE, BOARD_SIZE } from './constants.js';

export function createBoard(size = BOARD_SIZE) {
  const grid = [];
  for (let i = 0; i < size; i++) {
    grid.push(Array(size).fill(EMPTY));
  }
  return grid;
}

export function isValidMove(board, row, col) {
  return (
    row >= 0 &&
    row < board.length &&
    col >= 0 &&
    col < board[0].length &&
    board[row][col] === EMPTY
  );
}

// 返回新棋盘，不直接修改原棋盘，便于测试和撤销
export function placeStone(board, row, col, player) {
  if (!isValidMove(board, row, col)) {
    return { ok: false, board };
  }
  const nextBoard = board.map(r => r.slice());  // 浅拷贝
  nextBoard[row][col] = player;
  return { ok: true, board: nextBoard };
}

export function switchPlayer(player) {
  return player === BLACK ? WHITE : BLACK;
}

// 从最后落子点向四个方向数连续棋子
export function checkWin(board, row, col, player) {
  if (board[row][col] !== player) return false;

  const directions = [
    [1, 0],   // 横
    [0, 1],   // 竖
    [1, 1],   // 主对角线
    [1, -1],  // 副对角线
  ];

  for (const [dr, dc] of directions) {
    let count = 1;

    // 正方向
    let r = row + dr;
    let c = col + dc;
    while (
      r >= 0 && r < board.length &&
      c >= 0 && c < board[0].length &&
      board[r][c] === player
    ) {
      count++;
      r += dr;
      c += dc;
    }

    // 反方向
    r = row - dr;
    c = col - dc;
    while (
      r >= 0 && r < board.length &&
      c >= 0 && c < board[0].length &&
      board[r][c] === player
    ) {
      count++;
      r -= dr;
      c -= dc;
    }

    if (count >= 5) return true;
  }

  return false;
}

// 是否和棋
export function isDraw(board) {
  return board.every(row => row.every(cell => cell !== EMPTY));
}