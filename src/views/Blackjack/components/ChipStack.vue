<script setup>
/**
 * Chip stack display — shows an amount with a chip icon.
 */
defineProps({
  amount: {
    type: Number,
    default: 0,
  },
  label: {
    type: String,
    default: '',
  },
  size: {
    type: String,
    default: 'md', // 'sm' | 'md' | 'lg'
  },
  animate: {
    type: Boolean,
    default: false,
  },
  direction: {
    type: String,
    default: null, // 'in' | 'out'
  },
})

const CHIP_COLORS = [
  '#e53935', // red
  '#1e88e5', // blue
  '#43a047', // green
  '#ff8f00', // orange
  '#8e24aa', // purple
]

function chipColor(amount) {
  if (amount >= 500) return CHIP_COLORS[4]
  if (amount >= 100) return CHIP_COLORS[3]
  if (amount >= 50) return CHIP_COLORS[2]
  if (amount >= 10) return CHIP_COLORS[1]
  return CHIP_COLORS[0]
}
</script>

<template>
  <div
    class="chip-stack"
    :class="[
      `chip-stack--${size}`,
      { 'chip-stack--animate-in': animate && direction === 'in' },
      { 'chip-stack--animate-out': animate && direction === 'out' },
    ]"
  >
    <!-- Chip icon -->
    <div class="chip-icon" :style="{ background: chipColor(amount) }">
      <span class="chip-icon__inner">$</span>
    </div>
    <!-- Label & amount -->
    <div class="chip-info">
      <span v-if="label" class="chip-label">{{ label }}</span>
      <span class="chip-amount">{{ amount }}</span>
    </div>
  </div>
</template>

<style scoped>
.chip-stack {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 6px 12px;
  border-radius: var(--bj-radius-md);
  background: var(--bj-panel-bg);
}

.chip-stack--sm { gap: 4px; padding: 3px 8px; }
.chip-stack--lg { gap: 12px; padding: 10px 20px; }

/* ── Chip icon ─────────────────────────────────── */
.chip-icon {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: var(--bj-shadow-sm);
  border: 2px dashed rgba(255, 255, 255, 0.5);
}

.chip-stack--sm .chip-icon { width: 24px; height: 24px; }
.chip-stack--lg .chip-icon { width: 48px; height: 48px; }

.chip-icon__inner {
  color: #fff;
  font-weight: var(--bj-font-weight-extrabold);
  font-size: 1rem;
}

.chip-stack--sm .chip-icon__inner { font-size: 0.7rem; }
.chip-stack--lg .chip-icon__inner { font-size: 1.4rem; }

/* ── Info ──────────────────────────────────────── */
.chip-info {
  display: flex;
  flex-direction: column;
}

.chip-label {
  font-size: var(--bj-font-size-xs);
  color: var(--bj-text-secondary);
  text-transform: uppercase;
  letter-spacing: var(--bj-letter-spacing-wide);
}

.chip-amount {
  font-size: 1.1rem;
  font-weight: var(--bj-font-weight-bold);
  color: var(--bj-accent-gold);
}

.chip-stack--sm .chip-amount { font-size: 0.85rem; }
.chip-stack--lg .chip-amount { font-size: 1.5rem; }

/* ── Animations ────────────────────────────────── */
.chip-stack--animate-in  { animation: chipIn 0.5s ease-out; }
.chip-stack--animate-out { animation: chipOut 0.5s ease-in; }

@keyframes chipIn {
  from { opacity: 0; transform: translateY(-20px) scale(0.5); }
  to   { opacity: 1; transform: translateY(0) scale(1); }
}

@keyframes chipOut {
  from { opacity: 1; transform: translateY(0) scale(1); }
  to   { opacity: 0; transform: translateY(-20px) scale(0.5); }
}
</style>
