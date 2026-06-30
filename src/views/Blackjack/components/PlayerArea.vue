<script setup>
/**
 * Player's area on the table — shows player's hand(s) and point totals.
 * Supports multiple hands (after split).
 */
import CardComponent from './CardComponent.vue'
import ChipStack from './ChipStack.vue'
import { bestTotal, isBlackjack, isBust, isSoft } from '../utils/cardUtils.js'

defineProps({
  hands: { type: Array, default: () => [] },
  activeHandIndex: { type: Number, default: 0 },
  phase: { type: String, default: '' },
})

function handLabel(hand, index) {
  let label = `手牌 ${index + 1}`
  if (hand.isDoubled) label += ' · 加倍'
  if (isBlackjack(hand.cards)) label += ' · Blackjack!'
  if (isBust(hand.cards)) label += ' · 爆牌!'
  return label
}

function handTotalText(hand) {
  const total = bestTotal(hand.cards)
  if (isBust(hand.cards)) return `💥 ${total}`
  if (isBlackjack(hand.cards)) return 'BJ!'
  const soft = isSoft(hand.cards) ? '软' : ''
  return `${soft}${total}`
}
</script>

<template>
  <div class="player-area">
    <div
      v-for="(hand, i) in hands"
      :key="i"
      class="player-hand"
      :class="{ 'hand--active': i === activeHandIndex && phase === 'PLAYER_TURN' }"
    >
      <div class="hand-header">
        <span class="hand-label">{{ handLabel(hand, i) }}</span>
        <span class="hand-total" :class="{ 'hand-total--bust': isBust(hand.cards) }">
          {{ handTotalText(hand) }}
        </span>
        <ChipStack v-if="hand.bet > 0" :amount="hand.bet" label="下注" size="sm" />
      </div>
      <div class="hand-cards">
        <CardComponent
          v-for="(card, j) in hand.cards"
          :key="j"
          :card="card"
          :faceUp="true"
          :stacked="j > 0"
        />
      </div>
    </div>
  </div>
</template>

<style scoped>
.player-area {
  display: flex;
  flex-wrap: wrap;
  gap: 20px;
  justify-content: center;
  padding: 16px 20px;
}

.player-hand {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
  padding: 12px 18px;
  border-radius: var(--bj-radius-lg);
  background: var(--bj-panel-bg);
  border: 2px solid transparent;
  transition: all var(--bj-transition-normal);
}

.hand--active {
  border-color: var(--bj-border-active);
  background: var(--bj-bg-hover);
  box-shadow: var(--bj-glow-accent);
}

.hand-header {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
  justify-content: center;
}

.hand-label {
  font-size: var(--bj-font-size-sm);
  font-weight: var(--bj-font-weight-semibold);
  color: var(--bj-text-primary);
  min-width: 60px;
  text-align: center;
  font-family: var(--bj-font-body);
}

.hand-total {
  font-size: var(--bj-font-size-md);
  font-weight: var(--bj-font-weight-extrabold);
  color: var(--bj-success);
  background: var(--bj-success-bg);
  padding: 2px 12px;
  border-radius: var(--bj-radius-full);
}

.hand-total--bust {
  color: var(--bj-danger);
  background: var(--bj-danger-bg);
}

.hand-cards {
  display: flex;
  align-items: center;
  min-height: 130px;
}
</style>
