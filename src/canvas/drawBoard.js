// 格子边长50px，左上角第一个点坐标(50,50)
// 画布边长800px

var canvas = document.getElementById("canvas");
var ctx = canvas.getContext("2d");

/*
// 横线
for (let i = 1; i <= 15; i++) {
    ctx.beginPath();
    ctx.moveTo(50,50*i);
    ctx.lineTo(750,50*i);
    ctx.stroke();
}

// 竖线
for (let i = 1; i <= 15; i++) {
    ctx.beginPath();
    ctx.moveTo(50*i,50);
    ctx.lineTo(50*i,750);
    ctx.stroke();
}

// 粗点
ctx.beginPath();
ctx.arc(200,200,5,0,2*Math.PI);
ctx.fill();

ctx.beginPath();
ctx.arc(600,200,5,0,2*Math.PI);
ctx.fill();

ctx.beginPath();
ctx.arc(400,400,5,0,2*Math.PI);
ctx.fill();

ctx.beginPath();
ctx.arc(200,600,5,0,2*Math.PI);
ctx.fill();

ctx.beginPath();
ctx.arc(600,200,5,0,2*Math.PI);
ctx.fill();


// 落子
canvas.onmousedown = (e) => {
    let x = e.offsetX;
    let y = e.offsetY;
    ctx.beginPath();
    ctx.arc(x,y,20,0,2*Math.PI);
    ctx.fill();
}

// ctx.beginPath();
// ctx.moveTo(50,50);


// ctx.fillRect(0,0,800,800);

// ctx.lineTo(100,100);
// ctx.fill();
// ctx.stroke();

*/


// src/canvas/drawBoard.js
import { BLACK, EMPTY, BOARD_SIZE } from '../game/constants.js';

const PADDING = 50;
const CELL = 50;
const BOARD_PX = PADDING * 2 + CELL * (BOARD_SIZE - 1); // 800

export function getBoardMetrics() {
  return { padding: PADDING, cell: CELL, boardSize: BOARD_SIZE, boardPx: BOARD_PX };
}

export function drawBoard(ctx, board, lastMove = null) {
  const size = BOARD_SIZE;
  const padding = PADDING;
  const cell = CELL;

  // 清空
  ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);

  // 画横线
  ctx.strokeStyle = '#333333';
  ctx.lineWidth = 1;
  for (let i = 0; i < size; i++) {
    const y = padding + i * cell;
    ctx.beginPath();
    ctx.moveTo(padding, y);
    ctx.lineTo(padding + (size - 1) * cell, y);
    ctx.stroke();
  }

  // 画竖线
  for (let i = 0; i < size; i++) {
    const x = padding + i * cell;
    ctx.beginPath();
    ctx.moveTo(x, padding);
    ctx.lineTo(x, padding + (size - 1) * cell);
    ctx.stroke();
  }

  // 标准星位：索引 3、7、11
  const starPoints = [
    [3, 3], [3, 11], [11, 3], [11, 11], [7, 7],
  ];
  ctx.fillStyle = '#333333';
  for (const [r, c] of starPoints) {
    ctx.beginPath();
    ctx.arc(padding + c * cell, padding + r * cell, 4, 0, 2 * Math.PI);
    ctx.fill();
  }

  // 根据 board 画棋子
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      const player = board[r][c];
      if (player === EMPTY) continue;

      const x = padding + c * cell;
      const y = padding + r * cell;

      ctx.beginPath();
      ctx.arc(x, y, cell * 0.4, 0, 2 * Math.PI);
      ctx.fillStyle = player === BLACK ? '#111111' : '#ffffff';
      ctx.fill();
      ctx.strokeStyle = player === BLACK ? '#000000' : '#999999';
      ctx.stroke();
    }
  }

  // 最后一手标记
  if (lastMove) {
    const { row, col } = lastMove;
    const x = padding + col * cell;
    const y = padding + row * cell;
    ctx.beginPath();
    ctx.arc(x, y, 5, 0, 2 * Math.PI);
    ctx.fillStyle = 'ff0000';
    ctx.fill();
  }
}

