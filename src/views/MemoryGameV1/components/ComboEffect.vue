<script setup>
import { ref, watch } from 'vue'

const props = defineProps({
  combo: { type: Number, default: 0 },
})

// Each combo streak gets a unique key so we can layer multiple effects
const effects = ref([])
let _effectId = 0

/**
 * PRD §5.4: Combo text scales (0.5 → 1.2 → 1), floats up 80px, fades out in 900ms.
 */
watch(
  () => props.combo,
  (newCombo) => {
    // Only trigger when combo ≥ 3 (PRD §4)
    if (newCombo < 3) return

    const id = ++_effectId
    effects.value.push({ id, combo: newCombo })

    // Auto-remove after animation (900ms + 100ms buffer)
    setTimeout(() => {
      effects.value = effects.value.filter((e) => e.id !== id)
    }, 1000)
  },
)
</script>

<template>
  <div class="combo-overlay" aria-hidden="true">
    <span
      v-for="efx in effects"
      :key="efx.id"
      class="combo-text"
    >
      🔥 x{{ efx.combo }}
    </span>
  </div>
</template>

<style scoped>
/* Full-screen overlay, pointer-events none so it doesn't block clicks */
.combo-overlay {
  position: fixed;
  inset: 0;
  z-index: 200;
  pointer-events: none;
  display: flex;
  align-items: center;
  justify-content: center;
}

/* PRD §5.4: scale(0.5→1.2→1), translateY(-80px), fade, 900ms */
.combo-text {
  position: absolute;
  font-size: clamp(2rem, 8vw, 4rem);
  font-weight: 900;
  color: #ff6d00;
  text-shadow:
    0 0 20px rgba(255, 109, 0, 0.6),
    0 4px 8px rgba(0, 0, 0, 0.15);
  animation: comboFly 0.9s ease-out forwards;
  white-space: nowrap;
}

@keyframes comboFly {
  0% {
    opacity: 0;
    transform: scale(0.5) translateY(0);
  }
  15% {
    opacity: 1;
    transform: scale(1.2) translateY(-10px);
  }
  30% {
    transform: scale(1) translateY(-20px);
  }
  100% {
    opacity: 0;
    transform: scale(1) translateY(-80px);
  }
}
</style>
