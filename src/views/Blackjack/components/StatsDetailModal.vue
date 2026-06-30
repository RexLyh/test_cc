<script setup>
/**
 * Detailed statistics modal — shows profit chart and operation frequency.
 */
import { computed } from 'vue'

const props = defineProps({
  show: { type: Boolean, default: false },
  stats: { type: Object, required: true },
})

defineEmits(['close'])

// SVG chart dimensions
const chartWidth = 340
const chartHeight = 160
const padding = { top: 10, right: 10, bottom: 20, left: 40 }

const chartPoints = computed(() => {
  const history = props.stats.profitHistory || []
  if (history.length < 2) return ''
  const w = chartWidth - padding.left - padding.right
  const h = chartHeight - padding.top - padding.bottom
  const profits = history.map((p) => p.chips - 1000)
  const minVal = Math.min(0, ...profits)
  const maxVal = Math.max(0, ...profits)
  const range = maxVal - minVal || 1

  return history
    .map((p, i) => {
      const x = padding.left + (i / (history.length - 1)) * w
      const y = padding.top + h - ((p.chips - 1000 - minVal) / range) * h
      return `${i === 0 ? 'M' : 'L'} ${x} ${y}`
    })
    .join(' ')
})

const hasHistory = computed(() => (props.stats.profitHistory || []).length > 1)

// Operation frequency
const totalOps = computed(() => {
  const c = props.stats.operationCounts || {}
  return c.hit + c.stand + c.double + c.split + c.surrender || 1
})

function opPct(op) {
  const count = (props.stats.operationCounts || {})[op] || 0
  return Math.round((count / totalOps.value) * 100)
}

const ZERO_LINE_Y = computed(() => {
  const history = props.stats.profitHistory || []
  if (history.length < 2) return chartHeight - padding.bottom
  const h = chartHeight - padding.top - padding.bottom
  const profits = history.map((p) => p.chips - 1000)
  const minVal = Math.min(0, ...profits)
  const maxVal = Math.max(0, ...profits)
  const range = maxVal - minVal || 1
  return padding.top + h - ((0 - minVal) / range) * h
})
</script>

<template>
  <Teleport to="body">
    <Transition name="modal">
      <div v-if="show" class="modal-overlay" @click.self="$emit('close')">
        <div class="detail-modal">
          <div class="detail-header">
            <h3>📊 详细统计</h3>
            <button class="close-btn" @click="$emit('close')">✕</button>
          </div>

          <!-- Profit chart -->
          <div class="chart-section">
            <h4>盈亏曲线</h4>
            <svg v-if="hasHistory" :viewBox="`0 0 ${chartWidth} ${chartHeight}`" class="profit-chart">
              <!-- Grid lines -->
              <line
                :x1="padding.left" :y1="ZERO_LINE_Y"
                :x2="chartWidth - padding.right" :y2="ZERO_LINE_Y"
                stroke="rgba(255,255,255,0.15)" stroke-dasharray="4 4"
              />
              <!-- Profit line -->
              <path
                :d="chartPoints"
                fill="none"
                stroke="#4caf50"
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"
              />
            </svg>
            <p v-else class="no-data">暂无数据（至少需要 2 局）</p>
          </div>

          <!-- Operation frequency -->
          <div class="ops-section">
            <h4>操作频率</h4>
            <div class="op-bars">
              <div class="op-bar" v-for="op in ['hit','stand','double','split','surrender']" :key="op">
                <span class="op-label">{{ {hit:'要牌',stand:'停牌',double:'加倍',split:'分牌',surrender:'投降'}[op] }}</span>
                <div class="op-track">
                  <div class="op-fill" :style="{ width: opPct(op) + '%' }" />
                </div>
                <span class="op-pct">{{ opPct(op) }}%</span>
              </div>
            </div>
          </div>

          <!-- Max streaks -->
          <div class="streak-section">
            <div class="streak-item">
              <span>最长连胜</span>
              <strong class="val--good">{{ stats.maxWinStreak }}</strong>
            </div>
            <div class="streak-item">
              <span>最长连败</span>
              <strong class="val--bad">{{ stats.maxLossStreak }}</strong>
            </div>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.modal-overlay {
  position: fixed;
  inset: 0;
  z-index: 1001;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--bj-bg-overlay);
  backdrop-filter: blur(3px);
}

.detail-modal {
  background: var(--bj-bg-modal);
  border-radius: var(--bj-radius-xl);
  padding: 24px;
  max-width: 440px;
  width: 90%;
  color: var(--bj-text-primary);
  box-shadow: var(--bj-shadow-lg);
  border: 1px solid var(--bj-border-light);
}

.detail-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 18px;
}

.detail-header h3 {
  margin: 0;
  font-family: var(--bj-font-display);
  color: var(--bj-accent-gold);
  font-size: var(--bj-font-size-lg);
}

.close-btn {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  border: 1px solid var(--bj-border);
  background: var(--bj-btn-ghost-bg);
  color: var(--bj-text-muted);
  cursor: pointer;
  transition: all var(--bj-transition-fast);
  display: flex;
  align-items: center;
  justify-content: center;
  font-family: var(--bj-font-body);
}

.close-btn:hover {
  background: var(--bj-danger-bg);
  color: var(--bj-danger);
}

/* ── Chart ─────────────────────────────────────── */
.chart-section h4,
.ops-section h4 {
  font-size: var(--bj-font-size-xs);
  color: var(--bj-text-muted);
  text-transform: uppercase;
  letter-spacing: var(--bj-letter-spacing-wide);
  margin: 0 0 10px;
  font-family: var(--bj-font-body);
}

.profit-chart {
  width: 100%;
  background: var(--bj-panel-bg);
  border-radius: var(--bj-radius-md);
}

.no-data {
  text-align: center;
  color: var(--bj-text-muted);
  font-size: var(--bj-font-size-sm);
  padding: 20px;
  font-family: var(--bj-font-body);
}

/* ── Operation bars ────────────────────────────── */
.op-bars {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.op-bar {
  display: flex;
  align-items: center;
  gap: 10px;
}

.op-label {
  width: 40px;
  font-size: var(--bj-font-size-xs);
  color: var(--bj-text-secondary);
  text-align: right;
  font-family: var(--bj-font-body);
}

.op-track {
  flex: 1;
  height: 12px;
  background: var(--bj-bg-input);
  border-radius: var(--bj-radius-full);
  overflow: hidden;
}

.op-fill {
  height: 100%;
  background: linear-gradient(90deg, var(--bj-accent-primary), var(--bj-accent-gold));
  border-radius: var(--bj-radius-full);
  transition: width 0.5s ease;
}

.op-pct {
  width: 36px;
  font-size: var(--bj-font-size-xs);
  font-weight: var(--bj-font-weight-semibold);
  font-family: var(--bj-font-mono);
  color: var(--bj-text-secondary);
}

/* ── Streaks ───────────────────────────────────── */
.streak-section {
  display: flex;
  gap: 16px;
  margin-top: 16px;
  padding-top: 12px;
  border-top: 1px solid var(--bj-border-light);
}

.streak-item {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  font-size: var(--bj-font-size-xs);
  color: var(--bj-text-secondary);
  font-family: var(--bj-font-body);
}

.streak-item strong {
  font-size: var(--bj-font-size-lg);
  font-family: var(--bj-font-mono);
}

.val--good { color: var(--bj-success); }
.val--bad  { color: var(--bj-danger); }

/* ── Transition ────────────────────────────────── */
.modal-enter-active { transition: all 0.25s ease; }
.modal-leave-active { transition: all 0.15s ease; }
.modal-enter-from,
.modal-leave-to { opacity: 0; }
.modal-enter-from .detail-modal { transform: scale(0.9); }
</style>
