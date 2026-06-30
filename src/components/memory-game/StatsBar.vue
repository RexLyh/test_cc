<script setup>
defineProps({
  matchedPairs: { type: Number, required: true },
  totalPairs: { type: Number, required: true },
  steps: { type: Number, required: true },
  timerDisplay: { type: String, required: true },
})
</script>

<template>
  <div class="stats">
    <div class="stat-card">
      <div class="stat-value">{{ matchedPairs }} / {{ totalPairs }}</div>
      <div class="stat-label">✅ 已匹配</div>
    </div>
    <div class="stat-card">
      <div class="stat-value">{{ steps }}</div>
      <div class="stat-label">👆 点击</div>
    </div>
    <div class="stat-card">
      <div class="stat-value">{{ timerDisplay }}</div>
      <div class="stat-label">⏱ 用时</div>
    </div>
  </div>
</template>

<style scoped>
.stats {
  display: flex;
  gap: 10px;
  width: 100%;
}

.stat-card {
  flex: 1;
  background: rgba(255, 255, 255, 0.75);
  backdrop-filter: blur(10px);
  border-radius: 14px;
  padding: 10px 8px;
  text-align: center;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.06);
}

.stat-value {
  font-size: clamp(1rem, 4vw, 1.3rem);
  font-weight: 700;
  color: #5e35b1;
  white-space: nowrap;
}

.stat-label {
  font-size: 0.75rem;
  color: #999;
  margin-top: 2px;
}

@media (max-width: 400px) {
  .stats {
    gap: 6px;
  }

  .stat-card {
    padding: 8px 6px;
    border-radius: 12px;
  }
}
</style>
