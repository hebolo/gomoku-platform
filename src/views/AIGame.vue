<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue';
import { BLACK, WHITE } from '../game/constants.js';
import {
  createBoard,
  isValidMove,
  placeStone,
  checkWin,
  isDraw,
} from '../game/gameEngine.js';
import { chooseMove } from '../game/aiEngine.js';
import { drawBoard, getBoardMetrics } from '../canvas/drawBoard.js';

const canvasRef = ref(null);
let ctx = null;
let aiTimer = null;

// 人类执黑先手，AI 执白
const humanPlayer = BLACK;
const aiPlayer = WHITE;

const board = ref(createBoard());
const currentPlayer = ref(humanPlayer);
const gameStatus = ref('playing'); // playing | black_win | white_win | draw
const lastMove = ref(null);
const isAiThinking = ref(false);
const difficulty = ref('easy');

const statusText = computed(() => {
  if (gameStatus.value === 'black_win') return '黑棋胜（你赢了）';
  if (gameStatus.value === 'white_win') return '白棋胜（AI 赢了）';
  if (gameStatus.value === 'draw') return '平局';
  if (isAiThinking.value) return 'AI 思考中...';
  return currentPlayer.value === humanPlayer
    ? '你的回合（黑棋）'
    : 'AI 回合（白棋）';
});

function redraw() {
  if (!ctx) return;
  drawBoard(ctx, board.value, lastMove.value);
}

function handleCanvasClick(e) {
  if (gameStatus.value !== 'playing') return;
  if (isAiThinking.value) return;
  if (currentPlayer.value !== humanPlayer) return;

  const canvas = canvasRef.value;
  const { padding, cell } = getBoardMetrics();
  const rect = canvas.getBoundingClientRect();

  // canvas 内部尺寸与 CSS 尺寸可能不同，做一次换算
  const scaleX = canvas.width / rect.width;
  const scaleY = canvas.height / rect.height;
  const x = (e.clientX - rect.left) * scaleX;
  const y = (e.clientY - rect.top) * scaleY;

  const col = Math.round((x - padding) / cell);
  const row = Math.round((y - padding) / cell);

  if (!isValidMove(board.value, row, col)) return;

  const result = placeStone(board.value, row, col, humanPlayer);
  if (!result.ok) return;

  board.value = result.board;
  lastMove.value = { row, col };

  if (checkWin(board.value, row, col, humanPlayer)) {
    gameStatus.value = 'black_win';
    redraw();
    return;
  }

  if (isDraw(board.value)) {
    gameStatus.value = 'draw';
    redraw();
    return;
  }

  // 轮到 AI
  currentPlayer.value = aiPlayer;
  redraw();
  aiTurn();
}

function aiTurn() {
  if (gameStatus.value !== 'playing') return;

  isAiThinking.value = true;

  // 延迟一下，让人类棋子先显示，也模拟 AI 思考
  aiTimer = setTimeout(() => {
    aiTimer = null;

    if (gameStatus.value !== 'playing') {
      isAiThinking.value = false;
      return;
    }

    const move = chooseMove(board.value, aiPlayer, difficulty.value);
    if (!move) {
      isAiThinking.value = false;
      return;
    }

    const [row, col] = move;
    const result = placeStone(board.value, row, col, aiPlayer);
    if (!result.ok) {
      isAiThinking.value = false;
      return;
    }

    board.value = result.board;
    lastMove.value = { row, col };

    if (checkWin(board.value, row, col, aiPlayer)) {
      gameStatus.value = 'white_win';
    } else if (isDraw(board.value)) {
      gameStatus.value = 'draw';
    } else {
      currentPlayer.value = humanPlayer;
    }

    redraw();
    isAiThinking.value = false;
  }, 300);
}

function resetGame() {
  if (aiTimer) {
    clearTimeout(aiTimer);
    aiTimer = null;
  }

  board.value = createBoard();
  currentPlayer.value = humanPlayer;
  gameStatus.value = 'playing';
  lastMove.value = null;
  isAiThinking.value = false;
  redraw();
}

onMounted(() => {
  ctx = canvasRef.value.getContext('2d');
  redraw();
});

onUnmounted(() => {
  if (aiTimer) {
    clearTimeout(aiTimer);
    aiTimer = null;
  }
});
</script>

<template>
  <div class="game-page">
    <h2>人机对战</h2>
    <p>{{ statusText }}</p>

    <div class="toolbar">
      <label>
        难度：
        <select v-model="difficulty" :disabled="isAiThinking">
          <option value="easy">简单</option>
          <option value="medium">中等（占位，后续增强）</option>
        </select>
      </label>
      <button @click="resetGame">重新开始</button>
    </div>

    <canvas
      ref="canvasRef"
      class="gomoku-canvas"
      width="800"
      height="800"
      @click="handleCanvasClick"
    ></canvas>
  </div>
</template>

<style scoped>

.toolbar {
  display: flex;
  gap: 12px;
  align-items: center;
}


</style>