<script setup>
/**
 * Action panel — shown during the PLAYER_TURN phase.
 * Displays available actions for the current hand.
 */
defineProps({
  availableActions: {
    type: Array,
    default: () => [],
  },
  activeHandIndex: {
    type: Number,
    default: 0,
  },
  totalHands: {
    type: Number,
    default: 1,
  },
})

defineEmits(['hit', 'stand', 'double', 'split', 'surrender'])

const ACTION_CONFIG = {
  hit:     { label: '要牌', icon: '➕', color: '#4caf50', description: '再拿一张牌' },
  stand:   { label: '停牌', icon: '✋', color: '#2196f3', description: '保持当前点数' },
  double:  { label: '加倍', icon: '⏫', color: '#ff9800', description: '赌注翻倍，只补一张' },
  split:   { label: '分牌', icon: '✂️', color: '#9c27b0', description: '将对子分成两手' },
  surrender: { label: '投降', icon: '🏳️', color: '#f44336', description: '损失一半赌注离场' },
}

function actionColor(action) {
  return ACTION_CONFIG[action]?.color || '#757575'
}
</script>

<template>
  <div class="action-panel">
    <div v-if="totalHands > 1" class="hand-indicator">
      第 {{ activeHandIndex + 1 }} / {{ totalHands }} 手
    </div>

    <div class="action-buttons">
      <button
        v-for="action in availableActions"
        :key="action"
        class="action-btn"
        :style="{ '--action-color': actionColor(action) }"
        @click="$emit(action)"
      >
        <span class="action-icon">{{ ACTION_CONFIG[action]?.icon }}</span>
        <span class="action-label">{{ ACTION_CONFIG[action]?.label }}</span>
        <span class="action-desc">{{ ACTION_CONFIG[action]?.description }}</span>
      </button>
    </div>

    <div v-if="availableActions.length === 0" class="action-empty">
      等待中...
    </div>
  </div>
</template>

<style scoped>
.action-panel {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  padding: 16px;
}

.hand-indicator {
  font-size: var(--bj-font-size-sm);
  color: var(--bj-text-secondary);
  background: var(--bj-panel-bg);
  padding: 4px 14px;
  border-radius: var(--bj-radius-full);
}

.action-buttons {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  justify-content: center;
}

.action-btn {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  padding: 12px 20px;
  border-radius: var(--bj-radius-md);
  border: 2px solid var(--action-color);
  background: color-mix(in srgb, var(--action-color) 12%, transparent);
  color: var(--bj-text-primary);
  font-family: var(--bj-font-body);
  cursor: pointer;
  transition: all var(--bj-transition-fast);
  min-width: 90px;
}

.action-btn:hover {
  background: color-mix(in srgb, var(--action-color) 24%, transparent);
  transform: translateY(-2px);
  box-shadow: 0 4px 16px color-mix(in srgb, var(--action-color) 30%, transparent);
}

.action-icon {
  font-size: 1.3rem;
}

.action-label {
  font-weight: var(--bj-font-weight-bold);
  font-size: var(--bj-font-size-md);
}

.action-desc {
  font-size: var(--bj-font-size-xs);
  opacity: 0.6;
}

.action-empty {
  color: var(--bj-text-muted);
  font-size: var(--bj-font-size-sm);
  padding: 20px;
}
</style>
