<script setup>
/**
 * Blackjack game main view — route-level page component.
 * Owns the theme context (data-theme attribute) and wires up
 * the TableLayout component with the useBlackjackGame composable.
 */
import { ref, onMounted } from 'vue'
import { useBlackjackGame } from './composables/useBlackjackGame.js'
import { useTheme } from './composables/useTheme.js'
import TableLayout from './components/TableLayout.vue'
import ThemeSwitcher from './components/ThemeSwitcher.vue'

// ── Theme ──────────────────────────────────────────
import './assets/styles/fonts.css'
import './assets/styles/themes.css'
const { activeTheme } = useTheme()

// ── Game ───────────────────────────────────────────
const game = useBlackjackGame()

const {
  phase,
  playerChips,
  currentBet,
  dealerHand,
  playerHands,
  activeHandIndex,
  availableActions,
  showSettlement,
  roundResults,
  payoutTotal,
  isGameOver,
  gameOverShown,
  stats,
  winRate,
  anim,
  confirmBet,
  setBet,
  hit,
  stand,
  doubleDown,
  split,
  surrender,
  nextRound,
  restartGame,
} = game

const { resultEffect, toastMessage, showToast } = anim

const showStatsDetail = ref(false)

onMounted(() => {
  game.initGame()
})
</script>

<template>
  <div class="blackjack-app" :data-theme="activeTheme">
    <ThemeSwitcher />
    <TableLayout
      :phase="phase"
      :playerChips="playerChips"
      :currentBet="currentBet"
      :dealerHand="dealerHand"
      :playerHands="playerHands"
      :activeHandIndex="activeHandIndex"
      :availableActions="availableActions"
      :showSettlement="showSettlement"
      :roundResults="roundResults"
      :payoutTotal="payoutTotal"
      :isGameOver="isGameOver"
      :gameOverShown="gameOverShown"
      :stats="stats"
      :winRate="winRate"
      :resultEffect="resultEffect"
      :toastMessage="toastMessage"
      :showToast="showToast"
      v-model:showStatsDetail="showStatsDetail"
      @confirmBet="confirmBet"
      @updateBet="setBet"
      @hit="hit"
      @stand="stand"
      @double="doubleDown"
      @split="split"
      @surrender="surrender"
      @nextRound="nextRound"
      @restart="restartGame"
      @openStatsDetail="showStatsDetail = true"
      @closeStatsDetail="showStatsDetail = false"
    />
  </div>
</template>

<style>
/* ═══════════════════════════════════════════════════
   Root-level styles — reset & base for Blackjack app.
   Uses inherited CSS custom properties from data-theme.
   ═══════════════════════════════════════════════════ */

.blackjack-app {
  width: 100%;
  height: 100vh;
  font-family: var(--bj-font-body);
  font-size: var(--bj-font-size-md);
  font-weight: var(--bj-font-weight-normal);
  color: var(--bj-text-primary);
  background: var(--bj-bg-primary);
  position: relative;
  letter-spacing: var(--bj-letter-spacing-normal);
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}

/* Ensure all children inherit the font */
.blackjack-app *,
.blackjack-app *::before,
.blackjack-app *::after {
  box-sizing: border-box;
}

/* Reduced motion */
@media (prefers-reduced-motion: reduce) {
  .blackjack-app *,
  .blackjack-app *::before,
  .blackjack-app *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
  }
}
</style>
