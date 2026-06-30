<script setup>
/**
 * Dealer's area on the table — shows dealer's hand cards and point total.
 */
import CardComponent from './CardComponent.vue'
import { computed } from 'vue'
import { bestTotal } from '../utils/cardUtils.js'

const props = defineProps({
  cards: { type: Array, default: () => [] },
  showTotal: { type: Boolean, default: false },
  phase: { type: String, default: '' },
})

const visibleTotal = computed(() => {
  // Only show the total of face-up cards before dealer turn
  if (!props.showTotal && props.phase !== 'DEALER_TURN' && props.phase !== 'SETTLEMENT') {
    // Show only upcard value
    const upCard = props.cards.find((c) => c.faceUp !== false)
    return upCard ? bestTotal([upCard]) : '?'
  }
  return bestTotal(props.cards)
})
</script>

<template>
  <div class="dealer-area">
    <div class="dealer-label">
      <span class="dealer-icon">🎩</span>
      <span class="dealer-name">庄家</span>
      <span class="dealer-total" v-if="cards.length > 0">{{ visibleTotal }}</span>
    </div>
    <div class="dealer-cards">
      <template v-if="cards.length === 0">
        <CardComponent :card="null" :faceUp="true" />
        <CardComponent :card="null" :faceUp="true" stacked />
      </template>
      <CardComponent
        v-for="(card, i) in cards"
        :key="i"
        :card="card"
        :faceUp="card.faceUp !== false"
        :stacked="i > 0"
      />
    </div>
  </div>
</template>

<style scoped>
.dealer-area {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  padding: 16px 20px;
}

.dealer-label {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: var(--bj-font-size-lg);
  color: var(--bj-text-primary);
  font-family: var(--bj-font-body);
}

.dealer-icon {
  font-size: 1.3rem;
}

.dealer-name {
  font-weight: var(--bj-font-weight-semibold);
}

.dealer-total {
  background: var(--bj-panel-bg);
  padding: 2px 10px;
  border-radius: var(--bj-radius-full);
  font-weight: var(--bj-font-weight-bold);
  font-size: var(--bj-font-size-md);
  color: var(--bj-accent-gold);
}

.dealer-cards {
  display: flex;
  align-items: center;
  min-height: 130px;
}
</style>
