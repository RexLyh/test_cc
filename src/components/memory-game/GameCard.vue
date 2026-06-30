<script setup>
defineProps({
  emoji: { type: String, required: true },
  flipped: { type: Boolean, default: false },
  matched: { type: Boolean, default: false },
  justMatched: { type: Boolean, default: false },
})

const emit = defineEmits(['flip'])
</script>

<template>
  <div
    class="card"
    :class="{ flipped, matched, 'just-matched': justMatched }"
    @click="emit('flip')"
  >
    <div class="card-inner">
      <div class="card-face card-front">{{ emoji }}</div>
      <div class="card-face card-back"></div>
    </div>
  </div>
</template>

<style scoped>
.card {
  aspect-ratio: 1;
  perspective: 800px;
  cursor: pointer;
}

.card:not(.flipped):not(.matched):hover {
  transform: translateY(-3px);
  transition: transform 0.2s ease;
}

.card:not(.flipped):not(.matched):active {
  transform: translateY(0) scale(0.96);
  transition: transform 0.1s ease;
}

.card-inner {
  width: 100%;
  height: 100%;
  position: relative;
  transition: transform 0.5s cubic-bezier(0.4, 0, 0.2, 1);
  transform-style: preserve-3d;
}

.card.flipped .card-inner,
.card.matched .card-inner {
  transform: rotateY(180deg);
}

.card-face {
  position: absolute;
  inset: 0;
  backface-visibility: hidden;
  -webkit-backface-visibility: hidden;
  border-radius: 16px;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.1);
}

/* Back */
.card-back {
  background: linear-gradient(135deg, #7c4dff 0%, #e040fb 50%, #ff6e40 100%);
  overflow: hidden;
}

.card-back::before {
  content: '';
  position: absolute;
  inset: 6px;
  border-radius: 12px;
  border: 2px dashed rgba(255, 255, 255, 0.3);
}

.card-back::after {
  content: '❓';
  position: relative;
  font-size: clamp(1.8rem, 7vw, 2.8rem);
  filter: drop-shadow(0 2px 4px rgba(0, 0, 0, 0.2));
}

/* Front */
.card-front {
  background: linear-gradient(135deg, #fffde7, #fff9c4);
  border: 3px solid #ffe082;
  transform: rotateY(180deg);
  font-size: clamp(2rem, 8vw, 3.2rem);
}

/* Matched */
.card.matched .card-front {
  background: linear-gradient(135deg, #e8f5e9, #c8e6c9);
  border-color: #a5d6a7;
  box-shadow: 0 4px 16px rgba(76, 175, 80, 0.25);
}

.card.matched {
  cursor: default;
}

/* Just-matched animation */
.card.just-matched .card-inner {
  animation: matchGlow 0.6s ease;
}

@keyframes matchGlow {
  0% {
    filter: brightness(1) drop-shadow(0 0 0 rgba(76, 175, 80, 0));
  }
  30% {
    filter: brightness(1.4) drop-shadow(0 0 16px rgba(76, 175, 80, 0.7));
    transform: rotateY(180deg) scale(1.08);
  }
  100% {
    filter: brightness(1) drop-shadow(0 0 0 rgba(76, 175, 80, 0));
    transform: rotateY(180deg) scale(1);
  }
}

@media (max-width: 400px) {
  .card-face {
    border-radius: 12px;
  }

  .card-back::before {
    border-radius: 8px;
    inset: 4px;
  }
}
</style>
