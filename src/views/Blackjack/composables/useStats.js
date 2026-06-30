/**
 * Composable for game statistics tracking and localStorage persistence.
 */
import { ref, computed } from 'vue'
import { INITIAL_CHIPS, STORAGE_KEY, STORAGE_VERSION } from '../utils/constants.js'

/**
 * Load saved game state from localStorage.
 * @returns {object | null}
 */
export function loadGame() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    const data = JSON.parse(raw)
    if (data.version !== STORAGE_VERSION) return null
    return data
  } catch {
    return null
  }
}

/**
 * Save game state to localStorage.
 * @param {object} state
 */
export function saveGame(state) {
  try {
    const data = {
      version: STORAGE_VERSION,
      playerChips: state.playerChips,
      stats: state.stats,
      savedAt: new Date().toISOString(),
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
  } catch {
    // silent degrade
  }
}

/**
 * Clear saved game data.
 */
export function clearSave() {
  try {
    localStorage.removeItem(STORAGE_KEY)
  } catch {
    // silent degrade
  }
}

export function useStats() {
  // ── Stats state ─────────────────────────────────────────────────
  const stats = ref(createFreshStats())

  function createFreshStats() {
    return {
      totalRounds: 0,
      wins: 0,
      losses: 0,
      pushes: 0,
      blackjacks: 0,
      surrenders: 0,
      currentWinStreak: 0,
      currentLossStreak: 0,
      maxWinStreak: 0,
      maxLossStreak: 0,
      maxProfit: 0,
      totalProfit: 0,
      operationCounts: { hit: 0, stand: 0, double: 0, split: 0, surrender: 0 },
      profitHistory: [], // { round: number, chips: number }[]
    }
  }

  // ── Derived ─────────────────────────────────────────────────────
  const winRate = computed(() => {
    const { wins, losses } = stats.value
    // Win rate excludes pushes
    const decisive = wins + losses
    if (decisive === 0) return 0
    return Math.round((wins / decisive) * 100)
  })

  const totalRounds = computed(() => stats.value.totalRounds)

  // ── Stat recording methods ───────────────────────────────────────
  function recordOperation(op) {
    if (stats.value.operationCounts[op] !== undefined) {
      stats.value.operationCounts[op]++
    }
  }

  function recordRoundResult(result, currentChips) {
    const s = stats.value
    s.totalRounds++

    switch (result) {
      case 'BLACKJACK':
      case 'WIN':
        s.wins++
        s.currentWinStreak++
        s.currentLossStreak = 0
        if (s.currentWinStreak > s.maxWinStreak) {
          s.maxWinStreak = s.currentWinStreak
        }
        break
      case 'LOSE':
      case 'BUST':
        s.losses++
        s.currentLossStreak++
        s.currentWinStreak = 0
        if (s.currentLossStreak > s.maxLossStreak) {
          s.maxLossStreak = s.currentLossStreak
        }
        break
      case 'PUSH':
        // No change to streaks
        s.pushes++
        break
      case 'SURRENDER':
        s.surrenders++
        s.losses++ // surrender counts as loss for stats
        s.currentLossStreak++
        s.currentWinStreak = 0
        if (s.currentLossStreak > s.maxLossStreak) {
          s.maxLossStreak = s.currentLossStreak
        }
        break
    }

    // Track BJ count
    if (result === 'BLACKJACK') {
      s.blackjacks++
    }

    // Track profit
    s.totalProfit = currentChips - INITIAL_CHIPS
    if (currentChips > s.maxProfit + INITIAL_CHIPS) {
      s.maxProfit = currentChips - INITIAL_CHIPS
    }

    // Add to profit history
    s.profitHistory.push({
      round: s.totalRounds,
      chips: currentChips,
    })
  }

  function resetStats() {
    stats.value = createFreshStats()
  }

  // ── Persistence ──────────────────────────────────────────────────
  function loadStats(savedStats) {
    if (savedStats) {
      stats.value = { ...createFreshStats(), ...savedStats }
    }
  }

  return {
    stats,
    winRate,
    totalRounds,
    recordOperation,
    recordRoundResult,
    resetStats,
    loadStats,
  }
}
