<script setup>
import { computed } from 'vue'
import GameCard from './GameCard.vue'

const props = defineProps({
  cards: { type: Array, required: true },
  cols: { type: Number, required: true },
  disabled: { type: Boolean, default: false },
})

const emit = defineEmits(['flip'])

/**
 * Per-difficulty sizing parameters.
 *
 * Strategy: for fewer columns we allow larger cards (more visual impact);
 * for 8×8 we cap cards at ~65 px so the full grid fits comfortably on screen.
 * Gap shrinks with more columns to save space.
 */
const SIZE_MAP = {
  4: { maxCard: 110, gap: 14, padding: 20 },
  6: { maxCard: 85, gap: 10, padding: 14 },
  8: { maxCard: 65, gap: 7, padding: 10 },
}

const gridStyle = computed(() => {
  const cfg = SIZE_MAP[props.cols] || SIZE_MAP[8]
  const cols = props.cols
  // Total grid width at max card size: N * cardSize + (N-1) * gap + 2 * padding
  const maxWidth = cfg.maxCard * cols + cfg.gap * (cols - 1) + cfg.padding * 2

  return {
    '--cols': cols,
    '--gap': cfg.gap + 'px',
    '--max-card': cfg.maxCard + 'px',
    '--grid-padding': cfg.padding + 'px',
    maxWidth: maxWidth + 'px',
  }
})
</script>

<template>
  <div class="game-grid" :style="gridStyle">
    <GameCard
      v-for="(card, index) in cards"
      :key="card.id"
      :emoji="card.emoji"
      :flipped="card.flipped"
      :matched="card.matched"
      :disabled="disabled || card.matched"
      @flip="emit('flip', index)"
    />
  </div>
</template>

<style scoped>
.game-grid {
  display: grid;
  grid-template-columns: repeat(var(--cols), 1fr);
  gap: var(--gap);
  padding: var(--grid-padding);

  /* Key constraint: grid must fit within viewport height.
     140 px ≈ 64 px status bar + 24 px top gap + 40 px bottom + 12 px safety.
     On wide-but-short screens this prevents cards from going off-screen. */
  width: min(100%, calc(100vh - 140px));

  /* Inherited maxWidth from JS caps card size on large screens */
  margin: 0 auto;
}

/* ── Mobile (PRD §6.3): cards fill screen, smaller gaps ────── */
@media (max-width: 599px) {
  .game-grid {
    width: 100%;
    max-width: 100%;                 /* override JS maxWidth on mobile */
    gap: calc(var(--gap) * 0.75);
    padding: calc(var(--grid-padding) * 0.55);
  }
}
</style>
