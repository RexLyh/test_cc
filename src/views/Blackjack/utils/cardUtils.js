/**
 * Pure functions for card hand calculation.
 */

/**
 * Get the numeric value of a card rank.
 * @param {string} rank - Card rank ('A', '2', ... 'K')
 * @returns {number[]} Possible values (Ace returns [1, 11])
 */
export function rankValues(rank) {
  if (rank === 'A') return [1, 11]
  if (['J', 'Q', 'K'].includes(rank)) return [10]
  return [parseInt(rank, 10)]
}

/**
 * Calculate all possible hand totals.
 * Returns an array of unique possible scores (e.g. [10, 20] for A+9).
 * @param {{ rank: string }[]} cards
 * @returns {number[]}
 */
export function possibleTotals(cards) {
  let totals = [0]
  for (const card of cards) {
    const values = rankValues(card.rank)
    const next = []
    for (const t of totals) {
      for (const v of values) {
        next.push(t + v)
      }
    }
    totals = [...new Set(next)]
  }
  return totals.sort((a, b) => a - b)
}

/**
 * Get the best (highest ≤ 21) total for a hand. Returns the lowest total if all bust.
 * @param {{ rank: string }[]} cards
 * @returns {number}
 */
export function bestTotal(cards) {
  if (!cards || cards.length === 0) return 0
  const totals = possibleTotals(cards)
  const valid = totals.filter((t) => t <= 21)
  return valid.length > 0 ? Math.max(...valid) : Math.min(...totals)
}

/**
 * Whether a hand is a "soft" hand (contains an Ace counted as 11).
 * @param {{ rank: string }[]} cards
 * @returns {boolean}
 */
export function isSoft(cards) {
  if (!cards || cards.length === 0) return false
  // A hand is soft if treating one Ace as 11 still keeps total ≤ 21
  const totals = possibleTotals(cards)
  const validTotals = totals.filter((t) => t <= 21)
  if (validTotals.length === 0) return false
  // Check if any valid total uses Ace as 11 (i.e., total ≥ 12 and contains Ace)
  const hasAce = cards.some((c) => c.rank === 'A')
  const best = Math.max(...validTotals)
  // A hand is soft if the best valid total uses Ace as 11.
  // That means (best - 10) must also be a valid total (Ace could be 1 instead).
  return hasAce && best >= 12 && validTotals.includes(best - 10)
}

/**
 * Whether the hand is a natural Blackjack (exactly 2 cards, A + 10-value).
 * @param {{ rank: string }[]} cards
 * @returns {boolean}
 */
export function isBlackjack(cards) {
  return (
    cards &&
    cards.length === 2 &&
    bestTotal(cards) === 21 &&
    cards.some((c) => c.rank === 'A') &&
    cards.some((c) => ['10', 'J', 'Q', 'K'].includes(c.rank))
  )
}

/**
 * Whether the hand is bust (best total > 21).
 * @param {{ rank: string }[]} cards
 * @returns {boolean}
 */
export function isBust(cards) {
  return bestTotal(cards) > 21
}

/**
 * Whether the cards form a pair (same rank value, 10/J/Q/K count as same).
 * @param {{ rank: string }[]} cards
 * @returns {boolean}
 */
export function isPair(cards) {
  if (!cards || cards.length !== 2) return false
  const a = cards[0].rank
  const b = cards[1].rank
  if (a === b) return true
  // 10-value cards count as pair
  const tenRanks = ['10', 'J', 'Q', 'K']
  return tenRanks.includes(a) && tenRanks.includes(b)
}

/**
 * Whether doubling down is allowed (only on first two cards, before any action).
 * @param {object} hand - Hand object with cards and status
 * @returns {boolean}
 */
export function canDouble(hand) {
  return hand.cards.length === 2 && hand.status === 'PLAYING' && !hand.isDoubled
}

/**
 * Whether splitting is allowed.
 * @param {object} hand - Hand object with cards and status
 * @param {number} currentHandCount - Total number of hands (including this one)
 * @returns {boolean}
 */
export function canSplit(hand, currentHandCount) {
  return (
    hand.cards.length === 2 &&
    hand.status === 'PLAYING' &&
    isPair(hand.cards) &&
    currentHandCount <= MAX_SPLITS // from constants, imported at call site
  )
}

/**
 * Whether surrender is allowed (only on first two cards, before any action).
 * @param {object} hand - Hand object with cards and status
 * @returns {boolean}
 */
export function canSurrender(hand) {
  return hand.cards.length === 2 && hand.status === 'PLAYING' && !hand.isDoubled
}

// Need MAX_SPLITS reference
import { MAX_SPLITS } from './constants.js'
