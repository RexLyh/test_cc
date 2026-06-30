<script setup>
/**
 * Betting panel — shown during the BETTING phase.
 * Allows the player to adjust and confirm their bet.
 */
import { ref } from 'vue'
import ChipStack from './ChipStack.vue'

const props = defineProps({
  currentBet: { type: Number, required: true },
  playerChips: { type: Number, required: true },
})

const emit = defineEmits(['confirmBet', 'updateBet'])

const presetAmounts = [10, 25, 50, 100, 250, 500]
const customAmount = ref('')

function betPreset(amount) {
  if (amount <= props.playerChips) {
    emit('updateBet', amount)
  }
}

function betAll() {
  emit('updateBet', props.playerChips)
}

function clearBet() {
  emit('updateBet', 0)
}

function applyCustom() {
  const val = parseInt(customAmount.value, 10)
  if (!isNaN(val) && val > 0) {
    emit('updateBet', Math.min(val, props.playerChips))
    customAmount.value = ''
  }
}
</script>

<template>
  <div class="betting-panel">
    <h3 class="betting-title">🎯 下注</h3>

    <!-- Chip display -->
    <div class="betting-chips">
      <ChipStack :amount="playerChips" label="余额" size="lg" />
      <div class="betting-arrow">→</div>
      <ChipStack
        :amount="currentBet"
        label="本局下注"
        size="lg"
        :animate="currentBet > 0"
        direction="in"
      />
    </div>

    <!-- Preset buttons -->
    <div class="betting-presets">
      <button
        v-for="amt in presetAmounts"
        :key="amt"
        class="preset-btn"
        :disabled="amt > playerChips"
        @click="betPreset(amt)"
      >
        +{{ amt }}
      </button>
      <button class="preset-btn preset-btn--all" @click="betAll">
        All In
      </button>
      <button class="preset-btn preset-btn--clear" @click="clearBet">
        ✕
      </button>
    </div>

    <!-- Custom input -->
    <div class="betting-custom">
      <input
        v-model="customAmount"
        type="number"
        min="1"
        :max="playerChips"
        placeholder="自定义金额..."
        class="custom-input"
        @keyup.enter="applyCustom"
      />
      <button class="custom-btn" @click="applyCustom">确定</button>
    </div>

    <!-- Confirm -->
    <button
      class="confirm-btn"
      :disabled="currentBet <= 0 || currentBet > playerChips"
      @click="$emit('confirmBet')"
    >
      开始对局 ▶
    </button>
  </div>
</template>

<style scoped>
.betting-panel {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
  padding: 20px;
}

.betting-title {
  font-family: var(--bj-font-display);
  font-size: var(--bj-font-size-xl);
  color: var(--bj-accent-gold);
  margin: 0;
}

.betting-chips {
  display: flex;
  align-items: center;
  gap: 16px;
}

.betting-arrow {
  font-size: 1.5rem;
  color: var(--bj-text-secondary);
}

/* ── Presets ───────────────────────────────────── */
.betting-presets {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  justify-content: center;
}

.preset-btn {
  padding: 8px 16px;
  border-radius: var(--bj-radius-md);
  border: 1px solid var(--bj-border);
  background: var(--bj-btn-secondary-bg);
  color: var(--bj-btn-secondary-text);
  font-weight: var(--bj-font-weight-semibold);
  cursor: pointer;
  transition: all var(--bj-transition-fast);
  font-size: var(--bj-font-size-sm);
  font-family: var(--bj-font-body);
}

.preset-btn:hover:not(:disabled) {
  background: var(--bj-btn-secondary-hover-bg);
  border-color: var(--bj-border-active);
}

.preset-btn:disabled {
  opacity: 0.3;
  cursor: not-allowed;
}

.preset-btn--all {
  background: var(--bj-warning-bg);
  border-color: var(--bj-border-active);
  color: var(--bj-warning);
}

.preset-btn--clear {
  background: var(--bj-danger-bg);
  border-color: rgba(255, 255, 255, 0.15);
}

/* ── Custom input ──────────────────────────────── */
.betting-custom {
  display: flex;
  gap: 8px;
}

.custom-input {
  width: 140px;
  padding: 8px 12px;
  border-radius: var(--bj-radius-md);
  border: 1px solid var(--bj-border);
  background: var(--bj-bg-input);
  color: var(--bj-text-primary);
  font-size: var(--bj-font-size-sm);
  font-family: var(--bj-font-body);
  outline: none;
  transition: border-color var(--bj-transition-fast);
}

.custom-input:focus {
  border-color: var(--bj-border-active);
}

.custom-btn {
  padding: 8px 16px;
  border-radius: var(--bj-radius-md);
  border: none;
  background: var(--bj-btn-secondary-bg);
  color: var(--bj-btn-secondary-text);
  font-weight: var(--bj-font-weight-semibold);
  font-family: var(--bj-font-body);
  cursor: pointer;
  transition: background var(--bj-transition-fast);
}

.custom-btn:hover {
  background: var(--bj-btn-secondary-hover-bg);
}

/* ── Confirm ───────────────────────────────────── */
.confirm-btn {
  padding: 12px 48px;
  border-radius: var(--bj-radius-lg);
  border: none;
  background: var(--bj-btn-primary-bg);
  color: var(--bj-btn-primary-text);
  font-size: var(--bj-font-size-lg);
  font-weight: var(--bj-font-weight-bold);
  font-family: var(--bj-font-body);
  cursor: pointer;
  transition: all var(--bj-transition-fast);
}

.confirm-btn:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: var(--bj-btn-primary-hover-glow);
}

.confirm-btn:disabled {
  opacity: 0.3;
  cursor: not-allowed;
}
</style>
