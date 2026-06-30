<script setup>
defineProps({
  leaderboard: { type: Array, required: true },
})

function rankIcon(index) {
  const icons = ['🥇', '🥈', '🥉']
  return index < 3 ? icons[index] : '#' + (index + 1)
}

function formatTime(seconds) {
  const m = Math.floor(seconds / 60)
  const s = seconds % 60
  return String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0')
}
</script>

<template>
  <div class="leaderboard-panel">
    <h3>🏆 排行榜</h3>

    <!-- Empty state -->
    <div v-if="leaderboard.length === 0" class="lb-empty">
      <span class="lb-empty-icon">📋</span>
      <p>还没有记录<br />快来挑战吧！</p>
    </div>

    <!-- Entries -->
    <div
      v-for="(entry, i) in leaderboard"
      :key="i"
      class="lb-entry"
      :class="{ 'lb-highlight': entry._highlight }"
    >
      <div class="lb-rank">{{ rankIcon(i) }}</div>
      <div class="lb-name" :title="entry.name">{{ entry.name }}</div>
      <div class="lb-stats">
        <div class="lb-clicks">{{ entry.clicks }}次</div>
        <div class="lb-time">{{ formatTime(entry.time) }}</div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.leaderboard-panel {
  flex: 0 0 240px;
  width: 240px;
  background: rgba(255, 255, 255, 0.8);
  backdrop-filter: blur(10px);
  border-radius: 20px;
  padding: 20px 16px 16px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
  position: sticky;
  top: 20px;
  max-height: calc(100vh - 40px);
  overflow-y: auto;
}

.leaderboard-panel h3 {
  text-align: center;
  font-size: 1.1rem;
  color: #5e35b1;
  margin-bottom: 14px;
  letter-spacing: 1px;
}

.lb-empty {
  text-align: center;
  color: #bbb;
  padding: 24px 0;
}

.lb-empty-icon {
  font-size: 2.5rem;
  display: block;
  margin-bottom: 8px;
}

.lb-empty p {
  font-size: 0.85rem;
  line-height: 1.6;
}

.lb-entry {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 10px;
  border-radius: 10px;
  margin-bottom: 4px;
  background: rgba(255, 255, 255, 0.5);
  transition: background 0.2s;
}

.lb-highlight {
  background: linear-gradient(135deg, #e8f5e9, #c8e6c9);
  box-shadow: 0 2px 8px rgba(76, 175, 80, 0.2);
  animation: highlightPulse 1.5s ease-in-out 3;
}

@keyframes highlightPulse {
  0%,
  100% {
    background: linear-gradient(135deg, #e8f5e9, #c8e6c9);
  }
  50% {
    background: linear-gradient(135deg, #c8e6c9, #a5d6a7);
  }
}

.lb-rank {
  flex: 0 0 28px;
  text-align: center;
  font-weight: 700;
  font-size: 0.95rem;
  color: #999;
}

.lb-entry:nth-child(2) .lb-rank {
  color: #f9a825;
  font-size: 1.3rem;
}
.lb-entry:nth-child(3) .lb-rank {
  color: #9e9e9e;
  font-size: 1.2rem;
}
.lb-entry:nth-child(4) .lb-rank {
  color: #bf8040;
  font-size: 1.1rem;
}

.lb-name {
  flex: 1;
  font-size: 0.9rem;
  color: #444;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.lb-stats {
  flex: 0 0 auto;
  text-align: right;
}

.lb-clicks {
  font-size: 0.85rem;
  font-weight: 600;
  color: #5e35b1;
}

.lb-time {
  font-size: 0.72rem;
  color: #999;
}

@media (max-width: 750px) {
  .leaderboard-panel {
    flex: 0 0 auto;
    width: 100%;
    max-width: 480px;
    position: static;
    max-height: none;
  }
}
</style>
