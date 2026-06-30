<script setup>
import { computed } from 'vue'
import { useMemoryGame } from '@/composables/useMemoryGame'
import GameHeader from '@/components/memory-game/GameHeader.vue'
import StatsBar from '@/components/memory-game/StatsBar.vue'
import GameBoard from '@/components/memory-game/GameBoard.vue'
import LeaderboardPanel from '@/components/memory-game/LeaderboardPanel.vue'
import VictoryModal from '@/components/memory-game/VictoryModal.vue'

const {
  cards,
  matchedPairs,
  steps,
  totalPairs,
  timerSeconds,
  leaderboard,
  playerName,
  isNewBest,
  rankPosition,
  gameWon,
  flipCard,
  resetGame,
  formatTime,
  saveRecord,
  skipAndClose,
} = useMemoryGame()

const timerDisplay = computed(() => formatTime(timerSeconds.value))
</script>

<template>
  <div class="game-page">
    <!-- ===== Game Area (left) ===== -->
    <div class="game-area">
      <GameHeader />
      <StatsBar
        :matched-pairs="matchedPairs"
        :total-pairs="totalPairs"
        :steps="steps"
        :timer-display="timerDisplay"
      />
      <GameBoard :cards="cards" @flip="flipCard" />
      <button class="restart-btn" @click="resetGame">🔄 重新开始</button>
    </div>

    <!-- ===== Leaderboard Panel (right) ===== -->
    <LeaderboardPanel :leaderboard="leaderboard" />

    <!-- ===== Victory Modal ===== -->
    <VictoryModal
      :visible="gameWon"
      :timer-display="timerDisplay"
      :steps="steps"
      :is-new-best="isNewBest"
      :rank-position="rankPosition"
      :player-name="playerName"
      @update:player-name="playerName = $event"
      @save="saveRecord"
      @skip="skipAndClose"
    />
  </div>
</template>

<style scoped>
.game-page {
  width: 100%;
  max-width: 780px;
  margin: 0 auto;
  display: flex;
  flex-direction: row;
  flex-wrap: wrap;
  justify-content: center;
  align-items: flex-start;
  gap: 24px;
}

.game-area {
  flex: 1 1 320px;
  max-width: 480px;
  min-width: 280px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 18px;
}

/* Restart Button */
.restart-btn {
  padding: 10px 28px;
  border: none;
  border-radius: 50px;
  background: linear-gradient(135deg, #7c4dff, #651fff);
  color: #fff;
  font-size: 0.95rem;
  font-weight: 600;
  cursor: pointer;
  box-shadow: 0 4px 16px rgba(124, 77, 255, 0.3);
  transition: all 0.3s ease;
  letter-spacing: 1px;
}

.restart-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 24px rgba(124, 77, 255, 0.4);
}

.restart-btn:active {
  transform: translateY(0) scale(0.97);
}

@media (max-width: 750px) {
  .game-page {
    flex-direction: column;
    align-items: center;
    gap: 20px;
  }

  .game-area {
    max-width: 100%;
  }
}
</style>
