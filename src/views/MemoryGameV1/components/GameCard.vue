<script setup>
defineProps({
  emoji: { type: String, required: true },
  flipped: { type: Boolean, default: false },
  matched: { type: Boolean, default: false },
  disabled: { type: Boolean, default: false },
})

const emit = defineEmits(['flip'])
</script>

<template>
  <div
    class="card"
    :class="{ flipped, matched, disabled }"
    @click="!disabled && emit('flip')"
  >
    <div class="card-inner">
      <!-- Front: emoji + green checkmark -->
      <div class="card-face card-front">
        <span class="emoji">{{ emoji }}</span>
        <span v-if="matched" class="checkmark">✅</span>
      </div>
      <!-- Back: gradient + "?" -->
      <div class="card-face card-back">
        <span class="question-mark">❓</span>
      </div>
    </div>
  </div>
</template>

<style scoped>
/* ── Card container ───────────────────────────────────────────
   container-type enables cqi units so emoji / icon sizes
   scale with the card's actual rendered dimensions,
   regardless of viewport width.                            */
.card {
  aspect-ratio: 1;
  perspective: 800px;
  cursor: pointer;
  container-type: inline-size;
  -webkit-tap-highlight-color: transparent;
  user-select: none;
}

/* ── Hover / active (on un-flipped, un-matched cards only) ── */
.card:not(.flipped):not(.matched):not(.disabled):hover {
  transform: translateY(-3px);
  transition: transform 0.2s ease;
}

.card:not(.flipped):not(.matched):not(.disabled):active {
  transform: translateY(0) scale(0.96);
  transition: transform 0.1s ease;
}

.card.matched { cursor: default; }
.card.disabled { pointer-events: none; }

/* ── 3D flip (PRD §5.4: 300ms ease-in-out) ────────────────── */
.card-inner {
  width: 100%;
  height: 100%;
  position: relative;
  transition: transform 0.3s ease-in-out;
  transform-style: preserve-3d;
}

.card.flipped .card-inner,
.card.matched .card-inner {
  transform: rotateY(180deg);
}

/* ── Faces ─────────────────────────────────────────────────── */
.card-face {
  position: absolute;
  inset: 0;
  backface-visibility: hidden;
  -webkit-backface-visibility: hidden;
  border-radius: 14%;               /* proportional to card size */
  display: flex;
  align-items: center;
  justify-content: center;
}

/* ── Back face ─────────────────────────────────────────────── */
.card-back {
  background: linear-gradient(135deg, #7c4dff 0%, #e040fb 50%, #ff6e40 100%);
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.1);
}

.card-back::before {
  content: '';
  position: absolute;
  inset: 8%;
  border-radius: 10%;
  border: 2px dashed rgba(255, 255, 255, 0.3);
}

.question-mark {
  font-size: 52cqi;                  /* 52 % of card inline-size → scales with card */
  filter: drop-shadow(0 2px 4px rgba(0, 0, 0, 0.2));
  position: relative;
  z-index: 1;
  line-height: 1;
}

/* ── Front face ────────────────────────────────────────────── */
.card-front {
  background: linear-gradient(135deg, #fffde7, #fff9c4);
  border: 3px solid #ffe082;
  transform: rotateY(180deg);
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.1);
}

.emoji {
  font-size: 58cqi;                  /* 58 % of card width */
  line-height: 1;
}

/* ── Matched state ─────────────────────────────────────────── */
.card.matched .card-front {
  background: linear-gradient(135deg, #e8f5e9, #c8e6c9);
  border-color: #a5d6a7;
  box-shadow: 0 4px 16px rgba(76, 175, 80, 0.25);
}

/* Checkmark — scale-in (PRD §5.4: 200ms, 100ms delay) */
.checkmark {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  font-size: 42cqi;                  /* 42 % of card width */
  animation: checkPop 0.2s cubic-bezier(0.34, 1.56, 0.64, 1) 0.1s both;
  pointer-events: none;
  line-height: 1;
}

@keyframes checkPop {
  from {
    opacity: 0;
    transform: translate(-50%, -50%) scale(0);
  }
  to {
    opacity: 1;
    transform: translate(-50%, -50%) scale(1);
  }
}
</style>
