<script setup>
import { ref, onMounted, computed } from 'vue';
import { BLACK } from '../game/constants.js';
import {
  createBoard,
  isValidMove,
  placeStone,
  checkWin,
  isDraw,
  switchPlayer,
} from '../game/gameEngine.js';
import { drawBoard, getBoardMetrics } from '../canvas/drawBoard.js';

const canvasRef = ref(null);
let ctx = null;

const board = ref(createBoard());
const currentPlayer = ref(BLACK);
const gameStatus = ref('playing'); // playing | black_win | white_win | draw
const lastMove = ref(null);

const statusText = computed(() => {
  if (gameStatus.value === 'black_win') return '黑棋胜';
  if (gameStatus.value === 'white_win') return '白棋胜';
  if (gameStatus.value === 'draw') return '平局';
  return currentPlayer.value === BLACK ? '黑棋回合' : '白棋回合';
});

function redraw() {
  if (!ctx) return;
  drawBoard(ctx, board.value, lastMove.value);
}

function handleCanvasClick(e) {
  if (gameStatus.value !== 'playing') return;

  const canvas = canvasRef.value;
  const { padding, cell } = getBoardMetrics();
  const rect = canvas.getBoundingClientRect();

  // 如果 CSS 尺寸和 canvas 内部尺寸一致，那么 scale 为 1
  const scaleX = canvas.width / rect.width;
  const scaleY = canvas.height / rect.height;
  const x = (e.clientX - rect.left) * scaleX;
  const y = (e.clientY - rect.top) * scaleY;

  // 点击位置吸附到最近交叉点
  const col = Math.round((x - padding) / cell);
  const row = Math.round((y - padding) / cell);

  if (!isValidMove(board.value, row, col)) return;

  const player = currentPlayer.value;
  const result = placeStone(board.value, row, col, player);
  if (!result.ok) return;

  board.value = result.board;
  lastMove.value = { row, col };

  if (checkWin(board.value, row, col, player)) {
    gameStatus.value = player === BLACK ? 'black_win' : 'white_win';
  } else if (isDraw(board.value)) {
    gameStatus.value = 'draw';
  } else {
    currentPlayer.value = switchPlayer(currentPlayer.value);
  }

  redraw();
}

function resetGame() {
  board.value = createBoard();
  currentPlayer.value = BLACK;
  gameStatus.value = 'playing';
  lastMove.value = null;
  redraw();
}

onMounted(() => {
  ctx = canvasRef.value.getContext('2d');
  redraw();
});
</script>

<template>
  <div class="local-game">
    <h2>本地双人五子棋</h2>
    <p>{{ statusText }}</p>

    <canvas
      ref="canvasRef"
      width="800"
      height="800"
      @click="handleCanvasClick"
    ></canvas>

    <div>
      <button @click="resetGame">重新开始</button>
    </div>
  </div>
</template>

<style scoped>
canvas {
  display: block;
  border: 1px solid #000000;
  background-color: #ee9900;
  cursor: pointer;
}
</style>