import { describe, it, expect } from 'vitest'
import {
  rankValues,
  possibleTotals,
  bestTotal,
  isSoft,
  isBlackjack,
  isBust,
  isPair,
  canDouble,
  canSplit,
  canSurrender,
} from '../utils/cardUtils.js'

describe('rankValues', () => {
  it('returns [1, 11] for Ace', () => {
    expect(rankValues('A')).toEqual([1, 11])
  })

  it('returns [10] for face cards', () => {
    expect(rankValues('J')).toEqual([10])
    expect(rankValues('Q')).toEqual([10])
    expect(rankValues('K')).toEqual([10])
  })

  it('returns numeric value for number cards', () => {
    expect(rankValues('5')).toEqual([5])
    expect(rankValues('10')).toEqual([10])
  })
})

describe('possibleTotals', () => {
  it('sums a simple hand', () => {
    const cards = [{ rank: '5' }, { rank: '8' }]
    expect(possibleTotals(cards)).toEqual([13])
  })

  it('handles Ace both ways', () => {
    const cards = [{ rank: 'A' }, { rank: '7' }]
    expect(possibleTotals(cards)).toEqual([8, 18])
  })

  it('handles multiple Aces', () => {
    const cards = [{ rank: 'A' }, { rank: 'A' }]
    expect(possibleTotals(cards)).toEqual([2, 12, 22])
  })
})

describe('bestTotal', () => {
  it('returns highest valid total', () => {
    const cards = [{ rank: 'A' }, { rank: '7' }]
    expect(bestTotal(cards)).toBe(18) // soft 18
  })

  it('returns lowest bust total if no valid', () => {
    const cards = [{ rank: '10' }, { rank: '7' }, { rank: '6' }]
    expect(bestTotal(cards)).toBe(23)
  })

  it('returns 0 for empty hand', () => {
    expect(bestTotal([])).toBe(0)
  })
})

describe('isSoft', () => {
  it('detects soft hand (A+6)', () => {
    const cards = [{ rank: 'A' }, { rank: '6' }]
    expect(isSoft(cards)).toBe(true)
  })

  it('does not classify hard hand as soft', () => {
    const cards = [{ rank: '10' }, { rank: '7' }]
    expect(isSoft(cards)).toBe(false)
  })

  it('A+5+10 is not soft (Ace must be 1)', () => {
    const cards = [{ rank: 'A' }, { rank: '5' }, { rank: '10' }]
    expect(isSoft(cards)).toBe(false)
  })
})

describe('isBlackjack', () => {
  it('detects natural blackjack', () => {
    const cards = [{ rank: 'A' }, { rank: 'K' }]
    expect(isBlackjack(cards)).toBe(true)
  })

  it('rejects 3-card 21', () => {
    const cards = [{ rank: '7' }, { rank: '7' }, { rank: '7' }]
    expect(isBlackjack(cards)).toBe(false)
  })

  it('rejects non-21', () => {
    const cards = [{ rank: 'A' }, { rank: '5' }]
    expect(isBlackjack(cards)).toBe(false)
  })
})

describe('isBust', () => {
  it('returns true for bust hand', () => {
    expect(isBust([{ rank: '10' }, { rank: '7' }, { rank: '6' }])).toBe(true)
  })

  it('returns false for valid hand', () => {
    expect(isBust([{ rank: '10' }, { rank: '7' }])).toBe(false)
  })
})

describe('isPair', () => {
  it('detects identical rank pair', () => {
    expect(isPair([{ rank: '8' }, { rank: '8' }])).toBe(true)
  })

  it('detects 10-value pair (J + K)', () => {
    expect(isPair([{ rank: 'J' }, { rank: 'K' }])).toBe(true)
  })

  it('rejects non-pair', () => {
    expect(isPair([{ rank: 'A' }, { rank: '5' }])).toBe(false)
  })

  it('rejects single card', () => {
    expect(isPair([{ rank: '8' }])).toBe(false)
  })
})

describe('canDouble', () => {
  it('allows double on first two cards', () => {
    const hand = { cards: [{ rank: '5' }, { rank: '6' }], status: 'PLAYING', isDoubled: false }
    expect(canDouble(hand)).toBe(true)
  })

  it('rejects double after hit', () => {
    const hand = { cards: [{ rank: '5' }, { rank: '6' }, { rank: '3' }], status: 'PLAYING', isDoubled: false }
    expect(canDouble(hand)).toBe(false)
  })
})

describe('canSplit', () => {
  it('allows split on pair with room for more hands', () => {
    const hand = { cards: [{ rank: '8' }, { rank: '8' }], status: 'PLAYING' }
    expect(canSplit(hand, 1)).toBe(true)
  })

  it('rejects split when max splits reached', () => {
    const hand = { cards: [{ rank: '8' }, { rank: '8' }], status: 'PLAYING' }
    expect(canSplit(hand, 4)).toBe(false) // MAX_SPLITS = 3, so 4 hands is max
  })
})

describe('canSurrender', () => {
  it('allows surrender on first two cards', () => {
    const hand = { cards: [{ rank: '10' }, { rank: '6' }], status: 'PLAYING', isDoubled: false }
    expect(canSurrender(hand)).toBe(true)
  })

  it('rejects surrender after hit', () => {
    const hand = { cards: [{ rank: '10' }, { rank: '6' }, { rank: '2' }], status: 'PLAYING', isDoubled: false }
    expect(canSurrender(hand)).toBe(false)
  })
})
