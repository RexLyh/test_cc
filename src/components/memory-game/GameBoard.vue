<script setup>
import GameCard from './GameCard.vue'

defineProps({
  cards: { type: Array, required: true },
})

const emit = defineEmits(['flip'])
</script>

<template>
  <div class="game-grid">
    <GameCard
      v-for="(card, index) in cards"
      :key="card.id"
      :emoji="card.emoji"
      :flipped="card.flipped"
      :matched="card.matched"
      :just-matched="card.justMatched"
      @flip="emit('flip', index)"
    />
  </div>
</template>

<style scoped>
.game-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: clamp(8px, 2vw, 14px);
  width: 100%;
}

@media (max-width: 400px) {
  .game-grid {
    gap: 6px;
  }
}
</style>
