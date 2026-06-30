<script setup>
defineProps({
  visible: { type: Boolean, required: true },
  timerDisplay: { type: String, required: true },
  steps: { type: Number, required: true },
  maxCombo: { type: Number, default: 0 },
  isNewRecord: { type: Boolean, default: false },
  /** Current best for this difficulty (null if no record yet) */
  currentBest: { type: Object, default: null },
})

const emit = defineEmits(['replay', 'home'])
</script>

<template>
  <Teleport to="body">
    <Transition name="modal">
      <div v-if="visible" class="modal-overlay" @click.self="emit('home')">
        <!-- PRD §5.4: backdrop fade-in 200ms, modal pop-in 300ms -->
        <div class="modal-content">
          <!-- Title (PRD §5.5) -->
          <div class="modal-emoji">🎉</div>
          <h2>恭喜通关！</h2>

          <!-- Stats (PRD §5.5) -->
          <div class="result-stats">
            <p>⏱️ 用时 <strong>{{ timerDisplay }}</strong></p>
            <p>👣 步数 <strong>{{ steps }}</strong></p>
            <p>🔥 最高连击 <strong>{{ maxCombo }}</strong></p>
          </div>

          <!-- Record status (PRD §5.5) -->
          <p v-if="isNewRecord" class="new-record-msg">✨ 新纪录！</p>
          <p v-else-if="currentBest" class="current-best-msg">
            当前最佳步数: {{ currentBest.steps }}
          </p>
          <p v-else class="no-record-msg">首次通关！</p>

          <!-- Action buttons (PRD §5.5) -->
          <div class="modal-actions">
            <button class="btn-replay" @click="emit('replay')">🔄 再来一局</button>
            <button class="btn-home" @click="emit('home')">🏠 返回首页</button>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
/* ── Overlay / backdrop (PRD §5.4: 200ms fade-in) ──────────── */
.modal-overlay {
  position: fixed;
  inset: 0;
  z-index: 1000;
  background: rgba(0, 0, 0, 0.35);
  backdrop-filter: blur(6px);
  -webkit-backdrop-filter: blur(6px);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
}

/* ── Content (PRD §5.4: 300ms pop-in) ──────────────────────── */
.modal-content {
  background: #fff;
  border-radius: 24px;
  padding: 32px 28px 24px;
  text-align: center;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.2);
  max-width: 380px;
  width: 100%;
}

.modal-emoji {
  font-size: 3.5rem;
  margin-bottom: 4px;
}

.modal-content h2 {
  font-size: 1.5rem;
  color: #333;
  margin: 0 0 16px;
}

/* ── Stats ─────────────────────────────────────────────────── */
.result-stats {
  background: #f5f3ff;
  border-radius: 14px;
  padding: 12px 16px;
  margin-bottom: 12px;
}

.result-stats p {
  font-size: 0.95rem;
  color: #666;
  margin: 4px 0;
}

.result-stats strong {
  color: #5e35b1;
  font-size: 1.15rem;
}

/* ── Record messages ───────────────────────────────────────── */
.new-record-msg {
  color: #4caf50;
  font-weight: 700;
  font-size: 1rem;
  margin-bottom: 12px;
  animation: pulse 1s ease infinite;
}

.current-best-msg,
.no-record-msg {
  font-size: 0.9rem;
  color: #999;
  margin-bottom: 12px;
}

@keyframes pulse {
  0%, 100% { opacity: 1; }
  50%      { opacity: 0.5; }
}

/* ── Buttons ───────────────────────────────────────────────── */
.modal-actions {
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin-top: 8px;
}

.btn-replay {
  padding: 12px 36px;
  border: none;
  border-radius: 50px;
  background: linear-gradient(135deg, #43a047, #66bb6a);
  color: #fff;
  font-size: 1rem;
  font-weight: 700;
  cursor: pointer;
  box-shadow: 0 4px 16px rgba(67, 160, 71, 0.35);
  transition: all 0.3s ease;
}

.btn-replay:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 24px rgba(67, 160, 71, 0.45);
}
.btn-replay:active { transform: scale(0.97); }

.btn-home {
  padding: 10px 24px;
  border: 2px solid #e0e0e0;
  border-radius: 50px;
  background: #fff;
  color: #666;
  font-size: 0.9rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
}

.btn-home:hover {
  border-color: #7c4dff;
  color: #5e35b1;
  background: rgba(124, 77, 255, 0.04);
}
.btn-home:active { transform: scale(0.97); }

/* ── Transition ────────────────────────────────────────────── */
.modal-enter-active {
  transition: opacity 0.2s ease;
}
.modal-enter-active .modal-content {
  animation: modalPopIn 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
}
.modal-leave-active {
  transition: opacity 0.2s ease;
}
.modal-enter-from,
.modal-leave-to {
  opacity: 0;
}

@keyframes modalPopIn {
  from {
    opacity: 0;
    transform: scale(0.7) translateY(30px);
  }
  to {
    opacity: 1;
    transform: scale(1) translateY(0);
  }
}

/* ── Responsive ────────────────────────────────────────────── */
@media (max-width: 400px) {
  .modal-content {
    padding: 24px 20px 20px;
  }
}
</style>
