import { ref, computed, watch, onUnmounted } from 'vue'
import { pickEmojis } from '../utils/emojis.js'
import { loadBestScores, saveBestScore } from '../utils/storage.js'

/**
 * Difficulty configuration.
 * Maps difficulty key → { cols, pairs } for grid layout and emoji count.
 */
const DIFFICULTY_CONFIG = {
  easy: { cols: 4, pairs: 8 },
  hard: { cols: 6, pairs: 18 },
  hell: { cols: 8, pairs: 32 },
}

/**
 * Mismatch delay before cards flip back (ms).
 *
 * This delay starts when the second card is clicked and must be ≥ 300 ms
 * (the CSS flip-in animation duration).  Otherwise the flip-out animation
 * would interrupt the flip-in mid-flight and the player never sees the
 * second card's emoji.
 *
 * Easy:      500 ms —  300 ms flip-in + 200 ms extra viewing time  (PRD §5.4)
 * Hard/Hell: 300 ms —  300 ms flip-in +   0 ms extra ("立即翻回")
 */
const MISMATCH_DELAY = {
  easy: 500,
  hard: 300,
  hell: 300,
}

/**
 * Core game engine composable.
 *
 * @param {import('vue').Ref<string>} difficultyRef — reactive ref: 'easy' | 'hard' | 'hell'
 */
export function useGameEngine(difficultyRef) {
  // ── Reactive state ──────────────────────────────────────────────
  const cards = ref([])
  const steps = ref(0)
  const matchedPairs = ref(0)
  const combo = ref(0)
  const maxCombo = ref(0)
  const timerSeconds = ref(0)
  const gameWon = ref(false)
  const isLocked = ref(false)
  const isNewRecord = ref(false)
  const bestScores = ref(loadBestScores())

  // Internal non-reactive state
  let _timerHandle = null
  let _timerStarted = false
  let _flippedCards = [] // array of { index, emoji } for the two currently flipped cards

  // ── Derived ─────────────────────────────────────────────────────
  const config = computed(() => DIFFICULTY_CONFIG[difficultyRef.value])
  const totalPairs = computed(() => config.value.pairs)
  const gridCols = computed(() => config.value.cols)
  const mismatchDelay = computed(() => MISMATCH_DELAY[difficultyRef.value])

  const timerDisplay = computed(() => formatTimeDisplay(timerSeconds.value))

  /**
   * Format decimal seconds → "M:SS.s" or "SS.s" display.
   * e.g. 92.3 → "1:32.3", 12.5 → "12.5s"
   */
  function formatTimeDisplay(total) {
    const m = Math.floor(total / 60)
    const s = (total % 60).toFixed(1)
    if (m > 0) {
      return `${m}:${String(Math.floor(total % 60)).padStart(2, '0')}.${s.split('.')[1]}`
    }
    return `${s}s`
  }

  // ── Timer ───────────────────────────────────────────────────────
  function startTimer() {
    if (_timerStarted) return
    _timerStarted = true
    _timerHandle = setInterval(() => {
      timerSeconds.value = Math.round((timerSeconds.value + 0.1) * 10) / 10
    }, 100)
  }

  function stopTimer() {
    if (_timerHandle) {
      clearInterval(_timerHandle)
      _timerHandle = null
    }
  }

  // ── Game logic ──────────────────────────────────────────────────
  function initGame() {
    stopTimer()
    _timerStarted = false
    _flippedCards = []

    const emojis = pickEmojis(config.value.pairs)
    cards.value = emojis.map((emoji, index) => ({
      id: index,
      emoji,
      flipped: false,
      matched: false,
    }))

    steps.value = 0
    matchedPairs.value = 0
    combo.value = 0
    maxCombo.value = 0
    timerSeconds.value = 0
    gameWon.value = false
    isLocked.value = false
    isNewRecord.value = false
    bestScores.value = loadBestScores()
  }

  function flipCard(index) {
    // Guard: locked, already flipped, already matched
    if (isLocked.value) return

    const card = cards.value[index]
    if (!card || card.flipped || card.matched) return

    // First click starts the timer
    if (!_timerStarted) {
      startTimer()
    }

    // Flip the card
    card.flipped = true
    _flippedCards.push({ index, emoji: card.emoji })

    // Wait until two cards are flipped
    if (_flippedCards.length === 2) {
      steps.value++
      checkMatch()
    }
  }

  function checkMatch() {
    const [first, second] = _flippedCards

    if (first.emoji === second.emoji) {
      // ── Match! ──────────────────────────────────────────────
      const c1 = cards.value[first.index]
      const c2 = cards.value[second.index]
      c1.matched = true
      c1.flipped = false // matched cards are "face up" via CSS
      c2.matched = true
      c2.flipped = false

      matchedPairs.value++
      combo.value++
      if (combo.value > maxCombo.value) {
        maxCombo.value = combo.value
      }

      _flippedCards = []

      // Check win
      if (matchedPairs.value === totalPairs.value) {
        // Small delay so the last match animation plays
        setTimeout(() => handleVictory(), 400)
      }
    } else {
      // ── Mismatch ────────────────────────────────────────────
      combo.value = 0
      isLocked.value = true

      const delay = mismatchDelay.value
      setTimeout(() => {
        const c1 = cards.value[first.index]
        const c2 = cards.value[second.index]
        if (c1 && !c1.matched) c1.flipped = false
        if (c2 && !c2.matched) c2.flipped = false
        _flippedCards = []

        // Unlock only after the flip-back animation finishes (300 ms CSS).
        // Otherwise a fast click could interrupt the transition.
        setTimeout(() => {
          isLocked.value = false
        }, 300)
      }, delay)
    }
  }

  function handleVictory() {
    stopTimer()
    gameWon.value = true

    // Compare with stored best
    isNewRecord.value = saveBestScore(
      difficultyRef.value,
      steps.value,
      timerSeconds.value,
    )
    bestScores.value = loadBestScores()
  }

  function resetGame() {
    initGame()
  }

  // ── Lifecycle ───────────────────────────────────────────────────
  // Re-init when difficulty changes
  watch(
    difficultyRef,
    () => {
      initGame()
    },
    { immediate: true },
  )

  onUnmounted(() => {
    stopTimer()
  })

  // ── Public API ──────────────────────────────────────────────────
  return {
    // State
    cards,
    steps,
    matchedPairs,
    combo,
    maxCombo,
    timerSeconds,
    timerDisplay,
    gameWon,
    isLocked,
    isNewRecord,
    bestScores,
    totalPairs,
    gridCols,

    // Actions
    flipCard,
    resetGame,
    initGame,
  }
}
