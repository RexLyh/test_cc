<script setup>
/**
 * Game over / bankruptcy summary modal.
 */
import { computed } from 'vue'

const props = defineProps({
  show: { type: Boolean, default: false },
  stats: { type: Object, required: true },
  winRate: { type: Number, default: 0 },
})

defineEmits(['restart'])

const maxProfitDisplay = computed(() => {
  const p = props.stats.maxProfit || 0
  return p >= 0 ? `+${p}` : `${p}`
})
</script>

<template>
  <Teleport to="body">
    <Transition name="modal">
      <div v-if="show" class="modal-overlay">
        <div class="go-modal">
          <div class="go-header">
            <span class="go-emoji">💸</span>
            <h2>筹码耗尽!</h2>
            <p class="go-subtitle">游戏结束 — 以下是你的战绩</p>
          </div>

          <div class="go-stats">
            <div class="go-stat">
              <span class="go-stat-val">{{ stats.totalRounds }}</span>
              <span class="go-stat-lbl">总局数</span>
            </div>
            <div class="go-stat">
              <span class="go-stat-val go-stat--win">{{ winRate }}%</span>
              <span class="go-stat-lbl">胜率</span>
            </div>
            <div class="go-stat">
              <span class="go-stat-val">{{ stats.blackjacks }}</span>
              <span class="go-stat-lbl">Blackjack</span>
            </div>
            <div class="go-stat">
              <span class="go-stat-val">{{ stats.maxWinStreak }}</span>
              <span class="go-stat-lbl">最长连胜</span>
            </div>
            <div class="go-stat">
              <span class="go-stat-val go-stat--win">{{ maxProfitDisplay }}</span>
              <span class="go-stat-lbl">最大盈利</span>
            </div>
            <div class="go-stat">
              <span class="go-stat-val" :class="stats.totalProfit >= 0 ? 'go-stat--win' : 'go-stat--lose'">
                {{ stats.totalProfit >= 0 ? '+' : '' }}{{ stats.totalProfit }}
              </span>
              <span class="go-stat-lbl">累计盈亏</span>
            </div>
          </div>

          <button class="restart-btn" @click="$emit('restart')">
            🔄 重新开始
          </button>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.modal-overlay {
  position: fixed;
  inset: 0;
  z-index: 1000;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--bj-bg-overlay);
  backdrop-filter: blur(6px);
}

.go-modal {
  background: var(--bj-bg-modal);
  border-radius: var(--bj-radius-xl);
  padding: 32px;
  max-width: 420px;
  width: 90%;
  color: var(--bj-text-primary);
  box-shadow: var(--bj-shadow-lg);
  text-align: center;
  border: 1px solid var(--bj-border-light);
}

.go-header { margin-bottom: 24px; }

.go-emoji {
  font-size: 3rem;
  display: block;
  margin-bottom: 8px;
}

.go-header h2 {
  margin: 0;
  font-family: var(--bj-font-display);
  font-size: var(--bj-font-size-xl);
  color: var(--bj-danger);
}

.go-subtitle {
  color: var(--bj-text-secondary);
  font-size: var(--bj-font-size-md);
  margin: 6px 0 0;
  font-family: var(--bj-font-body);
}

/* ── Stats grid ────────────────────────────────── */
.go-stats {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
  margin-bottom: 24px;
}

.go-stat {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 12px;
  border-radius: var(--bj-radius-md);
  background: var(--bj-panel-bg);
}

.go-stat-val {
  font-size: var(--bj-font-size-xl);
  font-weight: var(--bj-font-weight-extrabold);
  color: var(--bj-accent-gold);
  font-family: var(--bj-font-mono);
}

.go-stat--win  { color: var(--bj-success); }
.go-stat--lose { color: var(--bj-danger); }

.go-stat-lbl {
  font-size: var(--bj-font-size-xs);
  color: var(--bj-text-secondary);
  margin-top: 2px;
  text-transform: uppercase;
  letter-spacing: var(--bj-letter-spacing-wide);
  font-family: var(--bj-font-body);
}

/* ── Restart ───────────────────────────────────── */
.restart-btn {
  padding: 14px 48px;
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

.restart-btn:hover {
  transform: translateY(-2px);
  box-shadow: var(--bj-btn-primary-hover-glow);
}

/* ── Transition ────────────────────────────────── */
.modal-enter-active { transition: all 0.3s ease; }
.modal-leave-active { transition: all 0.2s ease; }
.modal-enter-from,
.modal-leave-to { opacity: 0; }
.modal-enter-from .go-modal { transform: scale(0.9); }
</style>
