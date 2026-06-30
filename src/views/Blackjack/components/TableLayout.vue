<script setup>
/**
 * Main table layout — composes all game areas.
 * Layout: stats sidebar | [dealer area | table center | player area] | action panel
 */
import DealerArea from './DealerArea.vue'
import PlayerArea from './PlayerArea.vue'
import ActionPanel from './ActionPanel.vue'
import BettingPanel from './BettingPanel.vue'
import StatsSidebar from './StatsSidebar.vue'
import StatsDetailModal from './StatsDetailModal.vue'
import GameOverModal from './GameOverModal.vue'
import SettlementModal from './SettlementModal.vue'
import ChipStack from './ChipStack.vue'
import { GamePhase } from '../utils/constants.js'

defineProps({
  // Game state
  phase: { type: String, required: true },
  playerChips: { type: Number, required: true },
  currentBet: { type: Number, required: true },
  dealerHand: { type: Array, required: true },
  playerHands: { type: Array, required: true },
  activeHandIndex: { type: Number, required: true },
  availableActions: { type: Array, required: true },

  // Settlement
  showSettlement: { type: Boolean, default: false },
  roundResults: { type: Array, default: () => [] },
  payoutTotal: { type: Number, default: 0 },

  // Game over
  isGameOver: { type: Boolean, default: false },
  gameOverShown: { type: Boolean, default: false },

  // Stats
  stats: { type: Object, required: true },
  winRate: { type: Number, default: 0 },

  // Animations
  resultEffect: { type: String, default: null },
  toastMessage: { type: String, default: '' },
  showToast: { type: Boolean, default: false },
})

const emit = defineEmits([
  'confirmBet',
  'updateBet',
  'hit',
  'stand',
  'double',
  'split',
  'surrender',
  'nextRound',
  'restart',
  'openStatsDetail',
  'closeStatsDetail',
])

const showStatsDetail = defineModel('showStatsDetail', { default: false })

function handleBetUpdate(amount) {
  emit('updateBet', amount)
}
</script>

<template>
  <div class="table-layout">
    <!-- Stats sidebar -->
    <StatsSidebar
      :stats="stats"
      :winRate="winRate"
      :playerChips="playerChips"
      @openDetail="$emit('openStatsDetail')"
    />

    <!-- Main table area -->
    <div class="table-main">
      <!-- Top bar -->
      <header class="table-topbar">
        <ChipStack :amount="playerChips" label="筹码" size="md" />
        <div v-if="phase === GamePhase.BETTING" class="phase-label">下注阶段</div>
        <div v-else-if="phase === GamePhase.DEALING" class="phase-label">发牌中...</div>
        <div v-else-if="phase === GamePhase.PLAYER_TURN" class="phase-label">你的回合</div>
        <div v-else-if="phase === GamePhase.DEALER_TURN" class="phase-label">庄家回合</div>
        <div v-else-if="phase === GamePhase.GAME_OVER" class="phase-label phase-label--over">
          游戏结束
        </div>
      </header>

      <!-- Table surface -->
      <div class="table-surface">
        <!-- Result effect overlay -->
        <Transition name="effect">
          <div
            v-if="resultEffect"
            class="result-overlay"
            :class="`result-overlay--${resultEffect}`"
          >
            <span class="result-text">
              {{
                {
                  win: '🎉 赢了!',
                  lose: '😞 输了',
                  push: '🤝 平局',
                  blackjack: '🌟 Blackjack!',
                  bust: '💥 爆牌!',
                }[resultEffect]
              }}
            </span>
          </div>
        </Transition>

        <!-- Dealer -->
        <DealerArea
          :cards="dealerHand"
          :phase="phase"
          :showTotal="phase === 'DEALER_TURN' || phase === 'SETTLEMENT'"
        />

        <!-- Center divider -->
        <div class="table-divider">
          <span v-if="phase === GamePhase.BETTING" class="divider-text">请下注</span>
        </div>

        <!-- Player -->
        <PlayerArea :hands="playerHands" :activeHandIndex="activeHandIndex" :phase="phase" />
      </div>

      <!-- Action area -->
      <div class="table-actions">
        <BettingPanel
          v-if="phase === GamePhase.BETTING"
          :currentBet="currentBet"
          :playerChips="playerChips"
          @confirmBet="$emit('confirmBet')"
          @updateBet="handleBetUpdate"
        />
        <ActionPanel
          v-else-if="phase === GamePhase.PLAYER_TURN"
          :availableActions="availableActions"
          :activeHandIndex="activeHandIndex"
          :totalHands="playerHands.length"
          @hit="$emit('hit')"
          @stand="$emit('stand')"
          @double="$emit('double')"
          @split="$emit('split')"
          @surrender="$emit('surrender')"
        />
        <div v-else class="table-status">
          <span class="status-icon">
            {{ phase === GamePhase.DEALING ? '🃏' : phase === GamePhase.DEALER_TURN ? '🎩' : '⏳' }}
          </span>
          <span class="status-text">
            {{
              phase === GamePhase.DEALING
                ? '发牌中...'
                : phase === GamePhase.DEALER_TURN
                ? '庄家回合中...'
                : '结算中...'
            }}
          </span>
        </div>
      </div>
    </div>

    <!-- Toast -->
    <Transition name="toast">
      <div v-if="showToast" class="toast">{{ toastMessage }}</div>
    </Transition>

    <!-- Settlement modal -->
    <SettlementModal
      :show="showSettlement"
      :results="roundResults"
      :dealerCards="dealerHand.map((c) => ({ ...c, faceUp: true }))"
      :playerChips="playerChips"
      :payoutTotal="payoutTotal"
      :isGameOver="isGameOver"
      @next="$emit('nextRound')"
    />

    <!-- Game over modal -->
    <GameOverModal
      :show="isGameOver && gameOverShown"
      :stats="stats"
      :winRate="winRate"
      @restart="$emit('restart')"
    />

    <!-- Stats detail modal -->
    <StatsDetailModal :show="showStatsDetail" :stats="stats" @close="$emit('closeStatsDetail')" />
  </div>
</template>

<style scoped>
.table-layout {
  display: flex;
  width: 100%;
  height: 100%;
  background: var(--bj-bg-primary);
  color: var(--bj-text-primary);
  position: relative;
  overflow: hidden;
}

.table-main {
  flex: 1;
  display: flex;
  flex-direction: column;
  min-width: 722px;
}

/* ── Top bar ───────────────────────────────────── */
.table-topbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 20px;
  border-bottom: 1px solid var(--bj-border-light);
  flex-shrink: 0;
}

.phase-label {
  font-size: var(--bj-font-size-sm);
  font-weight: var(--bj-font-weight-semibold);
  color: var(--bj-text-secondary);
  background: var(--bj-phase-badge-bg);
  padding: 4px 14px;
  border-radius: var(--bj-radius-full);
}

.phase-label--over {
  color: var(--bj-danger);
  background: var(--bj-danger-bg);
}

/* ── Table surface ─────────────────────────────── */
.table-surface {
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: center;
  position: relative;
  background: radial-gradient(ellipse at center, var(--bj-bg-surface-glow) 0%, transparent 70%),
    radial-gradient(ellipse at center, rgba(0, 0, 0, 0.3) 0%, transparent 100%);
  background-color: var(--bj-bg-surface);
  border-bottom: 1px solid var(--bj-border-light);
  min-height: 0;
  overflow: hidden;
}

/* ── Result overlay ────────────────────────────── */
.result-overlay {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 10;
  pointer-events: none;
}

.result-overlay--blackjack {
  background: var(--bj-warning-bg);
}
.result-overlay--bust {
  background: var(--bj-danger-bg);
}

.result-text {
  font-size: var(--bj-font-size-3xl);
  font-weight: var(--bj-font-weight-extrabold);
  text-shadow: 0 2px 20px rgba(0, 0, 0, 0.5);
  animation: resultPop 0.4s ease-out;
}

@keyframes resultPop {
  from {
    transform: scale(0.5);
    opacity: 0;
  }
  to {
    transform: scale(1);
    opacity: 1;
  }
}

.effect-enter-active {
  transition: all 0.3s ease;
}
.effect-leave-active {
  transition: all 0.5s ease;
}
.effect-enter-from,
.effect-leave-to {
  opacity: 0;
}

/* ── Divider ───────────────────────────────────── */
.table-divider {
  text-align: center;
  padding: 8px 0;
}

.divider-text {
  font-size: var(--bj-font-size-sm);
  color: var(--bj-text-muted);
  letter-spacing: var(--bj-letter-spacing-wider);
  text-transform: uppercase;
}

/* ── Actions ───────────────────────────────────── */
.table-actions {
  padding: 12px 20px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

/* ── Status placeholder ────────────────────────── */
.table-status {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  padding: 16px 0;
}

.status-icon {
  font-size: 2rem;
  animation: statusPulse 1.5s ease-in-out infinite;
}

.status-text {
  font-size: var(--bj-font-size-md);
  color: var(--bj-text-muted);
  letter-spacing: var(--bj-letter-spacing-wide);
}

@keyframes statusPulse {
  0%,
  100% {
    opacity: 0.4;
    transform: scale(1);
  }
  50% {
    opacity: 1;
    transform: scale(1.1);
  }
}

/* ── Toast ─────────────────────────────────────── */
.toast {
  position: fixed;
  bottom: 30px;
  left: 50%;
  transform: translateX(-50%);
  z-index: 500;
  padding: 10px 24px;
  border-radius: var(--bj-radius-full);
  background: var(--bj-toast-bg);
  color: var(--bj-toast-text);
  font-weight: var(--bj-font-weight-semibold);
  font-size: var(--bj-font-size-sm);
  box-shadow: var(--bj-toast-shadow);
  font-family: var(--bj-font-body);
}

.toast-enter-active {
  transition: all 0.25s ease;
}
.toast-leave-active {
  transition: all 0.15s ease;
}
.toast-enter-from,
.toast-leave-to {
  opacity: 0;
  transform: translateX(-50%) translateY(10px);
}
</style>
