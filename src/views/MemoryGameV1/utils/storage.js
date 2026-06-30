/**
 * LocalStorage helpers for persisting best scores per difficulty.
 *
 * Storage key:  'memoryGameBestScores'
 * Schema:       { easy: { steps: number, time: number } | null,
 *                 hard: { steps: number, time: number } | null,
 *                 hell: { steps: number, time: number } | null }
 */

const STORAGE_KEY = 'memoryGameBestScores'

const EMPTY_SCORES = { easy: null, hard: null, hell: null }

/**
 * Load best scores from localStorage.
 * @returns {{ easy, hard, hell }}
 */
export function loadBestScores() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return { ...EMPTY_SCORES }
    const parsed = JSON.parse(raw)
    return {
      easy: parsed.easy || null,
      hard: parsed.hard || null,
      hell: parsed.hell || null,
    }
  } catch {
    return { ...EMPTY_SCORES }
  }
}

/**
 * Save a best score for a given difficulty IF it beats the existing record.
 *
 * Update rule (PRD §5.6):
 *   Save when (steps < bestSteps) OR (steps === bestSteps && time < bestTime).
 *
 * @param {'easy'|'hard'|'hell'} difficulty
 * @param {number} steps
 * @param {number} time — decimal seconds (e.g. 12.5)
 * @returns {boolean} true if a new record was set
 */
export function saveBestScore(difficulty, steps, time) {
  const scores = loadBestScores()
  const current = scores[difficulty]

  const isBetter =
    !current ||
    steps < current.steps ||
    (steps === current.steps && time < current.time)

  if (isBetter) {
    scores[difficulty] = { steps, time }
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(scores))
    } catch {
      // localStorage full or unavailable — silent degrade
    }
  }

  return isBetter
}
