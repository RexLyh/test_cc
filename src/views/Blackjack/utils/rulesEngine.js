/**
 * Rules engine — determines game outcomes and dealer AI.
 */
import { bestTotal, isBlackjack, isBust } from './cardUtils.js'
import { HandResult } from './constants.js'

/**
 * Determine dealer's action at a given hand.
 * Dealer hits on hard 16 or less, AND on soft 17 (per PRD: dealer STANDS on soft 17).
 * So: hit while total < 17, OR total == 17 but it's a soft 17 → wait, per PRD dealer
 * STANDS on soft 17. Let's re-read:
 *
 * PRD §2.3: "软17停牌 ✅ 庄家软17（A+6）必须停牌"
 *           "要牌下限: 庄家点数 ≤ 16 时必须继续要牌"
 *
 * So dealer hits on ≤ 16 (any), stands on ≥ 17 (any, including soft 17).
 * Simple rule: hit while bestTotal(cards) < 17.
 *
 * @param {{ rank: string }[]} cards
 * @returns {'hit' | 'stand'}
 */
export function dealerAction(cards) {
  const total = bestTotal(cards)
  if (total < 17) return 'hit'
  return 'stand'
}

/**
 * Determine the result of a single player hand vs dealer hand.
 *
 * @param {{ cards: {rank: string}[], status: string }} hand - Player hand
 * @param {{ rank: string }[]} dealerCards - Dealer's cards
 * @returns {{ result: string, payoutMultiplier: number, description: string }}
 */
export function determineOutcome(hand, dealerCards) {
  const dealerTotal = bestTotal(dealerCards)
  const dealerBust = isBust(dealerCards)
  const dealerBJ = isBlackjack(dealerCards)
  const playerBJ = hand.status === 'BLACKJACK'
  const playerBust = hand.status === 'BUST'
  const playerTotal = bestTotal(hand.cards)
  const isSurrendered = hand.status === 'SURRENDERED'

  // Surrender
  if (isSurrendered) {
    return {
      result: HandResult.SURRENDER,
      payoutMultiplier: -0.5,
      description: '投降 — 损失一半赌注',
    }
  }

  // Player bust — always loses (even if dealer also busts)
  if (playerBust) {
    return {
      result: HandResult.BUST,
      payoutMultiplier: -1,
      description: `爆牌 (${playerTotal}) — 失去赌注`,
    }
  }

  // Player Blackjack
  if (playerBJ) {
    if (dealerBJ) {
      return {
        result: HandResult.PUSH,
        payoutMultiplier: 0,
        description: '双方 Blackjack — 平局，退回赌注',
      }
    }
    return {
      result: HandResult.BLACKJACK,
      payoutMultiplier: 1.5,
      description: 'Blackjack! 赢 1.5 倍',
    }
  }

  // Dealer Blackjack (player doesn't have one)
  if (dealerBJ) {
    return {
      result: HandResult.LOSE,
      payoutMultiplier: -1,
      description: '庄家 Blackjack — 失去赌注',
    }
  }

  // Dealer bust — player wins
  if (dealerBust) {
    return {
      result: HandResult.WIN,
      payoutMultiplier: 1,
      description: `庄家爆牌 (${dealerTotal}) — 赢得赌注`,
    }
  }

  // Both stand, compare totals
  if (playerTotal > dealerTotal) {
    return {
      result: HandResult.WIN,
      payoutMultiplier: 1,
      description: `${playerTotal} vs ${dealerTotal} — 赢得赌注`,
    }
  } else if (playerTotal < dealerTotal) {
    return {
      result: HandResult.LOSE,
      payoutMultiplier: -1,
      description: `${playerTotal} vs ${dealerTotal} — 失去赌注`,
    }
  } else {
    return {
      result: HandResult.PUSH,
      payoutMultiplier: 0,
      description: `${playerTotal} 平局 — 退回赌注`,
    }
  }
}

/**
 * Determine if the dealer has a "threatening" upcard (Ace or 10-value)
 * that would warrant checking for dealer BJ before starting player turn.
 *
 * @param {{ rank: string }} upcard
 * @returns {boolean}
 */
export function isDealerThreatening(upcard) {
  return ['A', '10', 'J', 'Q', 'K'].includes(upcard.rank)
}
