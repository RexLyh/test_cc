<script setup>
/**
 * Settlement modal — shown after each round, displaying results per hand.
 */
import CardComponent from './CardComponent.vue'
import ChipStack from './ChipStack.vue'
import { computed } from 'vue'
import { bestTotal } from '../utils/cardUtils.js'
import { HandResult } from '../utils/constants.js'

const props = defineProps({
  show: { type: Boolean, default: false },
  results: { type: Array, default: () => [] },
  dealerCards: { type: Array, default: () => [] },
  playerChips: { type: Number, default: 0 },
  payoutTotal: { type: Number, default: 0 },
  isGameOver: { type: Boolean, default: false },
})

defineEmits(['next'])

const dealerTotal = computed(() => bestTotal(props.dealerCards))

const RESULT_EMOJI = {
  [HandResult.BLACKJACK]: '🌟',
  [HandResult.WIN]: '🎉',
  [HandResult.PUSH]: '🤝',
  [HandResult.LOSE]: '😞',
  [HandResult.BUST]: '💥',
  [HandResult.SURRENDER]: '🏳️',
}

const RESULT_LABEL = {
  [HandResult.BLACKJACK]: 'Blackjack!',
  [HandResult.WIN]: '赢!',
  [HandResult.PUSH]: '平局',
  [HandResult.LOSE]: '输',
  [HandResult.BUST]: '爆牌',
  [HandResult.SURRENDER]: '投降',
}

const netClass = computed(() => (props.payoutTotal >= 0 ? 'net-positive' : 'net-negative'))
</script>

<template>
  <Teleport to="body">
    <Transition name="modal">
      <div v-if="show" class="modal-overlay" @click.self="$emit('next')">
        <div class="modal-card">
          <h2 v-if="isGameOver" class="modal-title modal-title--over">💸 筹码耗尽!</h2>
          <h2 v-else class="modal-title">本局结算</h2>

          <!-- Dealer reveal -->
          <div class="dealer-reveal">
            <span class="reveal-label">庄家手牌 ({{ dealerTotal }})</span>
            <div class="reveal-cards">
              <CardComponent
                v-for="(card, i) in dealerCards"
                :key="i"
                :card="card"
                :faceUp="true"
                :stacked="i > 0"
                small
              />
            </div>
          </div>

          <!-- Player hand(s) reveal -->
          <div
            v-for="(result, i) in results"
            :key="'player-' + i"
            class="player-reveal"
          >
            <span class="reveal-label">
              <template v-if="results.length > 1">你的手牌 {{ i + 1 }}</template>
              <template v-else>你的手牌</template>
              ({{ bestTotal(result.cards) }})
            </span>
            <div class="reveal-cards">
              <CardComponent
                v-for="(card, j) in result.cards"
                :key="j"
                :card="card"
                :faceUp="true"
                :stacked="j > 0"
                small
              />
            </div>
          </div>

          <!-- Per-hand results -->
          <div class="results-list">
            <div
              v-for="(result, i) in results"
              :key="i"
              class="result-item"
              :class="{
                'result--win': result.result === HandResult.WIN || result.result === HandResult.BLACKJACK,
                'result--lose': result.result === HandResult.LOSE || result.result === HandResult.BUST,
              }"
            >
              <span class="result-emoji">{{ RESULT_EMOJI[result.result] }}</span>
              <div class="result-info">
                <span v-if="results.length > 1" class="result-hand-num">手牌 {{ i + 1 }}</span>
                <span class="result-label">{{ RESULT_LABEL[result.result] }}</span>
                <span class="result-desc">{{ result.description }}</span>
              </div>
              <ChipStack
                :amount="result.netChange"
                :label="result.netChange >= 0 ? '赢得' : '损失'"
                size="sm"
              />
            </div>
          </div>

          <!-- Net total -->
          <div class="net-total" :class="netClass">
            <span>本局 {{ payoutTotal >= 0 ? '赢得' : '损失' }}</span>
            <span class="net-amount">{{ payoutTotal >= 0 ? '+' : '' }}{{ payoutTotal }}</span>
          </div>

          <div class="chips-remaining">
            剩余筹码：<strong>{{ playerChips }}</strong>
          </div>

          <button class="next-btn" @click="$emit('next')">
            {{ isGameOver ? '查看总结' : '下一局 ▶' }}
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
  backdrop-filter: blur(4px);
}

.modal-card {
  background: var(--bj-bg-modal);
  border-radius: var(--bj-radius-xl);
  padding: 28px 32px;
  max-width: 480px;
  width: 90%;
  color: var(--bj-text-primary);
  box-shadow: var(--bj-shadow-lg);
  border: 1px solid var(--bj-border-light);
}

.modal-title {
  text-align: center;
  margin: 0 0 20px;
  font-family: var(--bj-font-display);
  font-size: var(--bj-font-size-xl);
  color: var(--bj-accent-gold);
}

.modal-title--over {
  color: var(--bj-danger);
}

/* ── Dealer reveal ─────────────────────────────── */
.dealer-reveal {
  text-align: center;
  margin-bottom: 12px;
}

.reveal-label {
  display: block;
  font-size: var(--bj-font-size-sm);
  color: var(--bj-text-secondary);
  margin-bottom: 8px;
  font-family: var(--bj-font-body);
}

.reveal-cards {
  display: flex;
  justify-content: center;
}

/* ── Player reveal ─────────────────────────────── */
.player-reveal {
  text-align: center;
  margin-bottom: 10px;
  padding-top: 12px;
  border-top: 1px solid var(--bj-border-light);
}

/* ── Results ───────────────────────────────────── */
.results-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin-bottom: 16px;
}

.result-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 14px;
  border-radius: var(--bj-radius-md);
  background: var(--bj-panel-bg);
}

.result--win {
  background: var(--bj-success-bg);
  border-left: 3px solid var(--bj-success);
}

.result--lose {
  background: var(--bj-danger-bg);
  border-left: 3px solid var(--bj-danger);
}

.result-emoji { font-size: 1.5rem; }

.result-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.result-hand-num {
  font-size: var(--bj-font-size-xs);
  color: var(--bj-text-muted);
}

.result-label {
  font-weight: var(--bj-font-weight-bold);
  font-size: var(--bj-font-size-md);
}

.result-desc {
  font-size: var(--bj-font-size-xs);
  color: var(--bj-text-secondary);
}

/* ── Net total ─────────────────────────────────── */
.net-total {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 10px 14px;
  border-radius: var(--bj-radius-md);
  font-size: var(--bj-font-size-lg);
  font-weight: var(--bj-font-weight-semibold);
  margin-bottom: 10px;
  font-family: var(--bj-font-body);
}

.net-positive {
  background: var(--bj-success-bg);
  color: var(--bj-success);
}

.net-negative {
  background: var(--bj-danger-bg);
  color: var(--bj-danger);
}

.net-amount {
  font-size: var(--bj-font-size-xl);
  font-weight: var(--bj-font-weight-extrabold);
}

.chips-remaining {
  text-align: center;
  color: var(--bj-text-secondary);
  margin-bottom: 16px;
  font-family: var(--bj-font-body);
}

.chips-remaining strong {
  color: var(--bj-accent-gold);
  font-size: var(--bj-font-size-lg);
}

/* ── Next button ───────────────────────────────── */
.next-btn {
  width: 100%;
  padding: 12px;
  border-radius: var(--bj-radius-md);
  border: none;
  background: var(--bj-btn-primary-bg);
  color: var(--bj-btn-primary-text);
  font-size: var(--bj-font-size-md);
  font-weight: var(--bj-font-weight-bold);
  font-family: var(--bj-font-body);
  cursor: pointer;
  transition: all var(--bj-transition-fast);
}

.next-btn:hover {
  transform: translateY(-2px);
  box-shadow: var(--bj-btn-primary-hover-glow);
}

/* ── Transition ────────────────────────────────── */
.modal-enter-active { transition: all 0.3s ease; }
.modal-leave-active { transition: all 0.2s ease; }
.modal-enter-from,
.modal-leave-to { opacity: 0; }
.modal-enter-from .modal-card { transform: scale(0.9); }
</style>
