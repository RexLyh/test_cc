/**
 * Composable for managing the Blackjack shoe (6 decks, shuffle, deal, penetration).
 */
import { ref } from 'vue'
import { SUITS, RANKS, DECK_COUNT, TOTAL_CARDS, SHUFFLE_THRESHOLD } from '../utils/constants.js'

/**
 * Create a fresh 6-deck shoe.
 * @returns {{ suit: string, rank: string }[]}
 */
function createShoe() {
  const cards = []
  for (let d = 0; d < DECK_COUNT; d++) {
    for (const suit of SUITS) {
      for (const rank of RANKS) {
        cards.push({ suit, rank })
      }
    }
  }
  return cards
}

/**
 * Fisher-Yates shuffle (in-place).
 * @param {any[]} arr
 */
function shuffleArray(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[arr[i], arr[j]] = [arr[j], arr[i]]
  }
}

export function useDeck() {
  const shoe = ref([])
  const dealtCount = ref(0)

  /**
   * Initialize a fresh, shuffled shoe.
   */
  function initShoe() {
    shoe.value = createShoe()
    shuffleArray(shoe.value)
    dealtCount.value = 0
  }

  /**
   * Deal one card from the shoe. Returns null if shoe is empty.
   * @returns {{ suit: string, rank: string } | null}
   */
  function dealCard() {
    if (shoe.value.length === 0) return null
    const card = shoe.value.pop()
    dealtCount.value++
    return card
  }

  /**
   * Check if shoe needs reshuffling based on penetration threshold.
   * @returns {boolean}
   */
  function needsReshuffle() {
    return dealtCount.value >= SHUFFLE_THRESHOLD
  }

  /**
   * Get the number of cards remaining in the shoe.
   * @returns {number}
   */
  function cardsRemaining() {
    return shoe.value.length
  }

  /**
   * Get penetration percentage (0-100).
   * @returns {number}
   */
  function penetration() {
    return Math.round((dealtCount.value / TOTAL_CARDS) * 100)
  }

  return {
    shoe,
    dealtCount,
    initShoe,
    dealCard,
    needsReshuffle,
    cardsRemaining,
    penetration,
  }
}
