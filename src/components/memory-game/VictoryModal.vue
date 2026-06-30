<script setup>
defineProps({
  visible: { type: Boolean, required: true },
  timerDisplay: { type: String, required: true },
  steps: { type: Number, required: true },
  isNewBest: { type: Boolean, default: false },
  rankPosition: { type: Number, default: null },
  playerName: { type: String, default: '' },
})

const emit = defineEmits(['update:playerName', 'save', 'skip'])
</script>

<template>
  <template v-if="visible">
    <Teleport to="body">
      <div class="modal-overlay" @click.self="emit('skip')">
        <div class="modal-content">
          <div class="modal-emoji">🎉</div>
          <h2>恭喜通关！</h2>
          <div class="result-stats">
            <p>⏱ 用时 <strong>{{ timerDisplay }}</strong></p>
            <p>👆 点击 <strong>{{ steps }}</strong> 次</p>
          </div>

          <!-- New best message -->
          <p v-if="isNewBest" class="new-best-msg">
            🏆
            <template v-if="rankPosition === 1">新纪录！你是第一名！</template>
            <template v-else>新纪录！排名第 {{ rankPosition }} 名！</template>
          </p>

          <!-- Name input -->
          <div class="name-input-area">
            <label for="playerName">
              {{ isNewBest ? '留下你的名字记录这一刻！' : '要记录你的成绩吗？' }}
            </label>
            <div class="name-input-row">
              <input
                id="playerName"
                :value="playerName"
                type="text"
                placeholder="输入你的名字..."
                maxlength="20"
                @input="emit('update:playerName', $event.target.value)"
                @keyup.enter="emit('save')"
              />
              <button class="btn-save" @click="emit('save')">💾 保存</button>
            </div>
          </div>

          <button class="btn-skip" @click="emit('skip')">跳过 ›</button>
          <br />
          <button class="play-again-btn" @click="emit('save')">🔄 保存并再来一局</button>
        </div>
      </div>
    </Teleport>
  </template>
</template>

<style scoped>
.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.35);
  backdrop-filter: blur(6px);
  -webkit-backdrop-filter: blur(6px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  animation: fadeIn 0.3s ease;
  padding: 20px;
}

@keyframes fadeIn {
  from { opacity: 0; }
  to   { opacity: 1; }
}

.modal-content {
  background: #fff;
  border-radius: 24px;
  padding: 32px 28px 24px;
  text-align: center;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.2);
  animation: popIn 0.4s cubic-bezier(0.34, 1.56, 0.64, 1);
  max-width: 380px;
  width: 100%;
}

@keyframes popIn {
  from { opacity: 0; transform: scale(0.7) translateY(30px); }
  to   { opacity: 1; transform: scale(1) translateY(0); }
}

.modal-emoji {
  font-size: 3.5rem;
  margin-bottom: 4px;
  animation: bounce 0.6s ease infinite alternate;
}

@keyframes bounce {
  from { transform: translateY(0); }
  to   { transform: translateY(-10px); }
}

.modal-content h2 {
  font-size: 1.5rem;
  color: #333;
  margin-bottom: 12px;
}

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
  font-size: 1.2rem;
}

.new-best-msg {
  color: #ff6d00;
  font-weight: 700;
  font-size: 0.95rem;
  margin-bottom: 12px;
  animation: pulse 1s ease infinite;
}

@keyframes pulse {
  0%, 100% { opacity: 1; }
  50%      { opacity: 0.6; }
}

.name-input-area {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-bottom: 8px;
}

.name-input-area label {
  font-size: 0.85rem;
  color: #888;
}

.name-input-row {
  display: flex;
  gap: 8px;
}

.name-input-row input {
  flex: 1;
  padding: 10px 14px;
  border: 2px solid #e0e0e0;
  border-radius: 12px;
  font-size: 0.95rem;
  outline: none;
  transition: border-color 0.2s;
}

.name-input-row input:focus {
  border-color: #7c4dff;
}

.name-input-row input::placeholder {
  color: #ccc;
}

.btn-save {
  padding: 10px 18px;
  border: none;
  border-radius: 12px;
  background: linear-gradient(135deg, #7c4dff, #651fff);
  color: #fff;
  font-size: 0.9rem;
  font-weight: 600;
  cursor: pointer;
  white-space: nowrap;
  transition: all 0.2s;
}

.btn-save:hover { transform: translateY(-1px); box-shadow: 0 4px 12px rgba(124, 77, 255, 0.4); }
.btn-save:active { transform: scale(0.97); }

.btn-skip {
  background: none;
  border: none;
  color: #bbb;
  font-size: 0.85rem;
  cursor: pointer;
  padding: 4px 0;
  transition: color 0.2s;
}

.btn-skip:hover { color: #999; }

.play-again-btn {
  margin-top: 12px;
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

.play-again-btn:hover { transform: translateY(-2px); box-shadow: 0 6px 24px rgba(67, 160, 71, 0.45); }
.play-again-btn:active { transform: scale(0.97); }

@media (max-width: 400px) {
  .modal-content { padding: 24px 20px 20px; }
}
</style>
