<script setup>
defineProps({
  timerDisplay: { type: String, required: true },
  steps: { type: Number, required: true },
  combo: { type: Number, default: 0 },
  matchedPairs: { type: Number, required: true },
  totalPairs: { type: Number, required: true },
})

const emit = defineEmits(['back'])
</script>

<template>
  <div class="status-bar">
    <!-- Left: back button (PRD §5.2: 左上角 < 返回) -->
    <button class="back-btn" @click="emit('back')">
      <span class="back-arrow">&lt;</span>
      <span class="back-label">返回</span>
    </button>

    <!-- Center: timer + steps (PRD §5.2: 顶部状态栏) -->
    <div class="stats-center">
      <div class="stat-item">
        <span class="stat-icon">⏱</span>
        <span class="stat-value">{{ timerDisplay }}</span>
      </div>
      <div class="stat-divider"></div>
      <div class="stat-item">
        <span class="stat-icon">👣</span>
        <span class="stat-value">{{ steps }}</span>
      </div>
    </div>

    <!-- Right: matched count + combo badge -->
    <div class="stats-right">
      <div class="stat-item">
        <span class="stat-icon">✅</span>
        <span class="stat-value">{{ matchedPairs }}/{{ totalPairs }}</span>
      </div>
      <!-- Combo badge (PRD §4: 实时连击数显示，归零隐藏) -->
      <div v-if="combo > 0" class="combo-badge">
        🔥 {{ combo }}
      </div>
    </div>
  </div>
</template>

<style scoped>
/* ── Bar (PRD §5.2: fixed top, 64px, frosted glass) ─────────── */
.status-bar {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 100;
  height: 64px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 16px;
  background: rgba(255, 255, 255, 0.75);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  box-shadow: 0 2px 16px rgba(0, 0, 0, 0.06);
}

/* ── Back button ─────────────────────────────────────────────── */
.back-btn {
  display: flex;
  align-items: center;
  gap: 2px;
  background: none;
  border: none;
  cursor: pointer;
  padding: 6px 10px 6px 6px;
  border-radius: 10px;
  color: #666;
  font-size: 0.95rem;
  transition: all 0.2s;
  flex-shrink: 0;
}

.back-btn:hover {
  color: #5e35b1;
  background: rgba(124, 77, 255, 0.08);
}

.back-arrow {
  font-size: 1.1rem;
  font-weight: 700;
}

.back-label {
  font-weight: 500;
}

/* ── Center stats ────────────────────────────────────────────── */
.stats-center {
  display: flex;
  align-items: center;
  gap: 12px;
}

.stat-divider {
  width: 1px;
  height: 20px;
  background: #e0e0e0;
}

.stat-item {
  display: flex;
  align-items: center;
  gap: 4px;
}

.stat-icon {
  font-size: 0.9rem;
}

.stat-value {
  font-size: 0.95rem;
  font-weight: 700;
  color: #5e35b1;
  white-space: nowrap;
  font-variant-numeric: tabular-nums;
}

/* ── Right area ──────────────────────────────────────────────── */
.stats-right {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-shrink: 0;
}

/* Combo badge (PRD §4: displays current combo, hidden at 0) */
.combo-badge {
  padding: 4px 10px;
  border-radius: 20px;
  background: linear-gradient(135deg, #ff6d00, #ff9100);
  color: #fff;
  font-size: 0.82rem;
  font-weight: 700;
  animation: comboPulse 0.3s ease;
  white-space: nowrap;
}

@keyframes comboPulse {
  from { transform: scale(0.7); }
  to   { transform: scale(1); }
}

/* ── Responsive ──────────────────────────────────────────────── */
@media (max-width: 400px) {
  .status-bar {
    padding: 0 10px;
    height: 56px;
  }

  .back-label {
    display: none;
  }

  .stat-value {
    font-size: 0.85rem;
  }
}
</style>
