<script setup>
/**
 * Persistent stats sidebar — always visible during gameplay.
 * Shows key statistics and provides a button for the detailed stats panel.
 */
defineProps({
  stats: { type: Object, required: true },
  winRate: { type: Number, default: 0 },
  playerChips: { type: Number, default: 0 },
})

defineEmits(['openDetail'])
</script>

<template>
  <aside class="stats-sidebar">
    <div class="stats-header">
      <span class="stats-title">📊 战绩</span>
    </div>

    <div class="stats-list">
      <div class="stat-row">
        <span class="stat-label">总局数</span>
        <span class="stat-value">{{ stats.totalRounds }}</span>
      </div>
      <div class="stat-row">
        <span class="stat-label">胜率</span>
        <span class="stat-value" :class="winRate >= 50 ? 'val--good' : 'val--bad'">
          {{ winRate }}%
        </span>
      </div>
      <div class="stat-row">
        <span class="stat-label">Blackjack</span>
        <span class="stat-value val--gold">{{ stats.blackjacks }}</span>
      </div>
      <div class="stat-row">
        <span class="stat-label">连胜</span>
        <span class="stat-value val--good">{{ stats.currentWinStreak }}</span>
      </div>
      <div class="stat-row">
        <span class="stat-label">连败</span>
        <span class="stat-value val--bad">{{ stats.currentLossStreak }}</span>
      </div>
      <div class="stat-row">
        <span class="stat-label">最大盈利</span>
        <span class="stat-value" :class="(stats.maxProfit || 0) >= 0 ? 'val--good' : 'val--bad'">
          {{ (stats.maxProfit || 0) >= 0 ? '+' : '' }}{{ stats.maxProfit || 0 }}
        </span>
      </div>
      <div class="stat-row">
        <span class="stat-label">累计盈亏</span>
        <span class="stat-value" :class="(stats.totalProfit || 0) >= 0 ? 'val--good' : 'val--bad'">
          {{ (stats.totalProfit || 0) >= 0 ? '+' : '' }}{{ stats.totalProfit || 0 }}
        </span>
      </div>
    </div>

    <button class="detail-btn" @click="$emit('openDetail')">
      详细统计 →
    </button>
  </aside>
</template>

<style scoped>
.stats-sidebar {
  width: 200px;
  min-height: 100%;
  padding: 16px 12px;
  background: var(--bj-sidebar-bg);
  border-right: 1px solid var(--bj-sidebar-border);
  display: flex;
  flex-direction: column;
  gap: 12px;
  flex-shrink: 0;
}

.stats-header {
  padding-bottom: 8px;
  border-bottom: 1px solid var(--bj-border-light);
}

.stats-title {
  font-family: var(--bj-font-display);
  font-size: var(--bj-font-size-md);
  font-weight: var(--bj-font-weight-bold);
  color: var(--bj-accent-gold);
}

.stats-list {
  display: flex;
  flex-direction: column;
  gap: 6px;
  flex: 1;
}

.stat-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 4px 4px;
  border-radius: var(--bj-radius-sm);
  transition: background var(--bj-transition-fast);
}

.stat-row:hover {
  background: var(--bj-bg-hover);
}

.stat-label {
  font-size: var(--bj-font-size-xs);
  color: var(--bj-text-secondary);
  font-family: var(--bj-font-body);
}

.stat-value {
  font-size: var(--bj-font-size-sm);
  font-weight: var(--bj-font-weight-bold);
  color: var(--bj-text-primary);
  font-family: var(--bj-font-mono);
}

.val--good { color: var(--bj-success); }
.val--bad  { color: var(--bj-danger); }
.val--gold { color: var(--bj-accent-gold); }

.detail-btn {
  padding: 8px;
  border-radius: var(--bj-radius-md);
  border: 1px solid var(--bj-border-light);
  background: var(--bj-btn-ghost-bg);
  color: var(--bj-btn-ghost-text);
  font-size: var(--bj-font-size-sm);
  font-family: var(--bj-font-body);
  cursor: pointer;
  transition: all var(--bj-transition-fast);
}

.detail-btn:hover {
  background: var(--bj-btn-ghost-hover-bg);
  color: var(--bj-text-primary);
}
</style>
