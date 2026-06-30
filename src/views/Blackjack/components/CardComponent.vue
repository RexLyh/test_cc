<script setup>
/**
 * Single playing card component.
 * Renders face-up (suit + rank) or face-down (card back pattern).
 */
defineProps({
  card: {
    type: Object,
    default: null,
    // { suit: '♠', rank: 'A', faceUp: true }
  },
  faceUp: {
    type: Boolean,
    default: true,
  },
  small: {
    type: Boolean,
    default: false,
  },
  stacked: {
    type: Boolean,
    default: false,
  },
  highlight: {
    type: Boolean,
    default: false,
  },
})

/**
 * Suit colors reference CSS custom properties so each theme can define
 * appropriate contrast for dark suits against its card-face background.
 */
const SUIT_COLORS = {
  '♠': 'var(--bj-suit-dark, #1a1a2e)',
  '♥': 'var(--bj-suit-red, #d32f2f)',
  '♦': 'var(--bj-suit-red, #d32f2f)',
  '♣': 'var(--bj-suit-dark, #1a1a2e)',
}
</script>

<template>
  <div
    class="card-wrap"
    :class="{
      'card--small': small,
      'card--stacked': stacked,
      'card--highlight': highlight,
      'card--facedown': !faceUp,
    }"
  >
    <!-- Face Down -->
    <template v-if="!faceUp">
      <div class="card card-back">
        <div class="card-back__pattern">
          <span class="card-back__icon">🂠</span>
        </div>
      </div>
    </template>

    <!-- Face Up -->
    <template v-else-if="card">
      <div
        class="card card-face"
        :style="{ color: SUIT_COLORS[card.suit] || '#1a1a2e' }"
      >
        <div class="card__corner card__corner--top">
          <span class="card__rank">{{ card.rank }}</span>
          <span class="card__suit">{{ card.suit }}</span>
        </div>
        <div class="card__center">
          <span class="card__center-suit">{{ card.suit }}</span>
        </div>
        <div class="card__corner card__corner--bottom">
          <span class="card__rank">{{ card.rank }}</span>
          <span class="card__suit">{{ card.suit }}</span>
        </div>
      </div>
    </template>

    <!-- Empty slot -->
    <template v-else>
      <div class="card card-empty" />
    </template>
  </div>
</template>

<style scoped>
.card-wrap {
  display: inline-flex;
  position: relative;
}

/* ── Card base ─────────────────────────────────── */
.card {
  width: 80px;
  height: 120px;
  border-radius: var(--bj-radius-lg);
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: var(--bj-font-weight-bold);
  position: relative;
  box-shadow: var(--bj-card-shadow);
  transition: transform var(--bj-transition-normal), box-shadow var(--bj-transition-normal);
  user-select: none;
}

.card--small .card {
  width: 56px;
  height: 84px;
  border-radius: var(--bj-radius-md);
}

.card--stacked {
  margin-left: -30px;
}
.card--small.card--stacked {
  margin-left: -20px;
}

/* ── Face-down / back ──────────────────────────── */
.card-back {
  background: var(--bj-card-back-bg);
  border: 2px solid var(--bj-card-back-border);
}

.card-back__pattern {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 100%;
  border-radius: calc(var(--bj-radius-lg) - 2px);
  border: 2px solid var(--bj-card-back-pattern);
  margin: 4px;
}

.card-back__icon {
  font-size: 2rem;
  opacity: 0.7;
}

.card--small .card-back__icon {
  font-size: 1.4rem;
}

/* ── Face-up ───────────────────────────────────── */
.card-face {
  background: var(--bj-card-face-bg);
  border: 2px solid var(--bj-card-face-border);
}

.card--highlight .card-face {
  border-color: var(--bj-card-highlight-border);
  box-shadow: var(--bj-card-highlight-glow);
}

/* ── Corners ───────────────────────────────────── */
.card__corner {
  position: absolute;
  display: flex;
  flex-direction: column;
  align-items: center;
  line-height: 1;
}

.card__corner--top {
  top: 5px;
  left: 7px;
}

.card__corner--bottom {
  bottom: 5px;
  right: 7px;
  transform: rotate(180deg);
}

.card__rank {
  font-size: 1.1rem;
  font-weight: var(--bj-font-weight-extrabold);
}

.card__suit {
  font-size: 0.85rem;
  margin-top: -2px;
}

.card--small .card__rank { font-size: 0.8rem; }
.card--small .card__suit { font-size: 0.6rem; }

/* ── Center suit ───────────────────────────────── */
.card__center {
  display: flex;
  align-items: center;
  justify-content: center;
}

.card__center-suit {
  font-size: 2.2rem;
  opacity: 0.85;
}

.card--small .card__center-suit {
  font-size: 1.5rem;
}

/* ── Empty slot ────────────────────────────────── */
.card-empty {
  background: var(--bj-card-empty-bg);
  border: 2px dashed var(--bj-card-empty-border);
}

/* ── Animation ─────────────────────────────────── */
.card-wrap {
  animation: cardDealIn 0.35s ease-out;
}

@keyframes cardDealIn {
  from { opacity: 0; transform: translateY(-30px) scale(0.8); }
  to   { opacity: 1; transform: translateY(0) scale(1); }
}
</style>
