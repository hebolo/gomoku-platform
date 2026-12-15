<script setup>
import { ref } from 'vue';
import LocalGame from './views/LocalGame.vue';
import AIGame from './views/AIGame.vue';

const mode = ref('local'); // local | ai
</script>

<template>
  <div class="app">
    <nav class="mode-nav">
      <button
        :class="{ active: mode === 'local' }"  
        @click="mode = 'local'"
      >
        双人对战
      </button>
      <button
        :class="{ active: mode === 'ai' }"
        @click="mode = 'ai'"
      >
        人机对战
      </button>
    </nav>

    <LocalGame v-if="mode === 'local'" />
    <AIGame v-else />
  </div>
</template>

<style scoped>
.app {
  padding: 16px;
}

.mode-nav {
  display: flex;
  justify-content: center;
  gap: 12px;
  margin-bottom: 16px;
}

.mode-nav button {
  padding: 6px 16px;
  cursor: pointer;
}

.mode-nav button.active {
  font-weight: bold;
  border: 2px solid #333;
}
</style>