<script setup>
import { ref, computed, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useGameEngine } from './composables/useGameEngine.js'
import { loadBestScores } from './utils/storage.js'
import StatusBar from './components/StatusBar.vue'
import GameGrid from './components/GameGrid.vue'
import ComboEffect from './components/ComboEffect.vue'
import ResultModal from './components/ResultModal.vue'

const route = useRoute()
const router = useRouter()

// ── Difficulty from route ─────────────────────────────────────
const difficulty = computed(() => {
  const d = route.params.difficulty
  return ['easy', 'hard', 'hell'].includes(d) ? d : 'easy'
})

// ── Game engine ───────────────────────────────────────────────
const {
  cards,
  steps,
  matchedPairs,
  combo,
  maxCombo,
  timerDisplay,
  gameWon,
  isLocked,
  isNewRecord,
  totalPairs,
  gridCols,
  flipCard,
  resetGame,
} = useGameEngine(difficulty)

// ── Best scores (read for ResultModal) ────────────────────────
const bestScores = ref(loadBestScores())
const currentBest = computed(() => bestScores.value[difficulty.value])

// ── Combo trigger (incremented each time combo changes, for ComboEffect) ──
const comboTrigger = ref(0)
watch(combo, (newVal, oldVal) => {
  if (newVal > oldVal && newVal >= 3) {
    comboTrigger.value++
  }
})

// ── Back confirmation (PRD §5.2: 防止误触导致进度丢失) ───────
function handleBack() {
  // Only confirm if game is in progress (timer has started)
  if (matchedPairs.value > 0 || steps.value > 0) {
    const leave = window.confirm('确定要离开吗？当前进度将丢失。')
    if (!leave) return
  }
  router.push({ name: 'memory-home' })
}

// ── Victory actions ───────────────────────────────────────────
function handleReplay() {
  resetGame()
}

function handleHome() {
  router.push({ name: 'memory-home' })
}
</script>

<template>
  <div class="play-page">
    <!-- Status bar (fixed top, 64px) -->
    <StatusBar
      :timer-display="timerDisplay"
      :steps="steps"
      :combo="combo"
      :matched-pairs="matchedPairs"
      :total-pairs="totalPairs"
      @back="handleBack"
    />

    <!-- Game grid (padded below status bar) -->
    <div class="game-area">
      <GameGrid :cards="cards" :cols="gridCols" :disabled="isLocked" @flip="flipCard" />
    </div>

    <!-- Combo effect overlay -->
    <ComboEffect :combo="comboTrigger > 0 ? combo : 0" />

    <!-- Victory modal -->
    <ResultModal
      :visible="gameWon"
      :timer-display="timerDisplay"
      :steps="steps"
      :max-combo="maxCombo"
      :is-new-record="isNewRecord"
      :current-best="currentBest"
      @replay="handleReplay"
      @home="handleHome"
    />
  </div>
</template>

<style scoped>
.play-page {
  min-height: 100vh;
  background: linear-gradient(135deg, #f5f3ff 0%, #e8eaf6 50%, #fce4ec 100%);
}

/* Fill the viewport below the fixed status bar, center the grid vertically.
   64 px = desktop StatusBar height (mobile 56 px handled in media query). */
.game-area {
  min-height: 100vh;
  padding-top: 64px;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100vw;
}

@media (max-width: 599px) {
  .game-area {
    padding-top: 56px;
  }
}
</style>
