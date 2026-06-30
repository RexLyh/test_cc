import { describe, it, expect } from 'vitest'
import { dealerAction, determineOutcome, isDealerThreatening } from '../utils/rulesEngine.js'
import { HandResult } from '../utils/constants.js'

describe('dealerAction', () => {
  it('hits on 16 or less', () => {
    expect(dealerAction([{ rank: '10' }, { rank: '6' }])).toBe('hit')
  })

  it('hits on soft 17', () => {
    // A + 6 = soft 17, but PRD says dealer STANDS on soft 17
    // That means dealer stands on any 17, including soft 17
    // bestTotal is 17, so dealer should stand
    expect(dealerAction([{ rank: 'A' }, { rank: '6' }])).toBe('stand')
  })

  it('stands on hard 17', () => {
    expect(dealerAction([{ rank: '10' }, { rank: '7' }])).toBe('stand')
  })

  it('stands on 18+', () => {
    expect(dealerAction([{ rank: '10' }, { rank: '8' }])).toBe('stand')
  })
})

describe('determineOutcome', () => {
  it('player BJ beats dealer non-BJ', () => {
    const hand = {
      cards: [{ rank: 'A' }, { rank: 'K' }],
      status: 'BLACKJACK',
    }
    const dealerCards = [{ rank: '10' }, { rank: '7' }]
    const result = determineOutcome(hand, dealerCards)
    expect(result.result).toBe(HandResult.BLACKJACK)
    expect(result.payoutMultiplier).toBe(1.5)
  })

  it('player BJ pushes with dealer BJ', () => {
    const hand = {
      cards: [{ rank: 'A' }, { rank: 'K' }],
      status: 'BLACKJACK',
    }
    const dealerCards = [{ rank: 'A' }, { rank: 'J' }]
    const result = determineOutcome(hand, dealerCards)
    expect(result.result).toBe(HandResult.PUSH)
    expect(result.payoutMultiplier).toBe(0)
  })

  it('player wins with higher total vs dealer stand', () => {
    const hand = {
      cards: [{ rank: '10' }, { rank: '8' }],
      status: 'STOOD',
    }
    const dealerCards = [{ rank: '10' }, { rank: '7' }]
    const result = determineOutcome(hand, dealerCards)
    expect(result.result).toBe(HandResult.WIN)
    expect(result.payoutMultiplier).toBe(1)
  })

  it('player loses with lower total', () => {
    const hand = {
      cards: [{ rank: '10' }, { rank: '7' }],
      status: 'STOOD',
    }
    const dealerCards = [{ rank: '10' }, { rank: '8' }]
    const result = determineOutcome(hand, dealerCards)
    expect(result.result).toBe(HandResult.LOSE)
    expect(result.payoutMultiplier).toBe(-1)
  })

  it('push when totals equal', () => {
    const hand = {
      cards: [{ rank: '10' }, { rank: '8' }],
      status: 'STOOD',
    }
    const dealerCards = [{ rank: '10' }, { rank: '8' }]
    const result = determineOutcome(hand, dealerCards)
    expect(result.result).toBe(HandResult.PUSH)
    expect(result.payoutMultiplier).toBe(0)
  })

  it('player bust always loses', () => {
    const hand = {
      cards: [{ rank: '10' }, { rank: '7' }, { rank: '6' }],
      status: 'BUST',
    }
    const dealerCards = [{ rank: '10' }, { rank: '7' }, { rank: '6' }] // dealer also busts
    const result = determineOutcome(hand, dealerCards)
    expect(result.result).toBe(HandResult.BUST)
    expect(result.payoutMultiplier).toBe(-1)
  })

  it('dealer bust gives player win', () => {
    const hand = {
      cards: [{ rank: '10' }, { rank: '7' }],
      status: 'STOOD',
    }
    const dealerCards = [{ rank: '10' }, { rank: '7' }, { rank: '6' }]
    const result = determineOutcome(hand, dealerCards)
    expect(result.result).toBe(HandResult.WIN)
    expect(result.payoutMultiplier).toBe(1)
  })

  it('surrender loses half', () => {
    const hand = {
      cards: [{ rank: '10' }, { rank: '6' }],
      status: 'SURRENDERED',
    }
    const dealerCards = [{ rank: '10' }, { rank: '7' }]
    const result = determineOutcome(hand, dealerCards)
    expect(result.result).toBe(HandResult.SURRENDER)
    expect(result.payoutMultiplier).toBe(-0.5)
  })
})

describe('isDealerThreatening', () => {
  it('Ace is threatening', () => {
    expect(isDealerThreatening({ rank: 'A' })).toBe(true)
  })

  it('10-value is threatening', () => {
    expect(isDealerThreatening({ rank: '10' })).toBe(true)
    expect(isDealerThreatening({ rank: 'J' })).toBe(true)
    expect(isDealerThreatening({ rank: 'K' })).toBe(true)
  })

  it('2-9 is not threatening', () => {
    expect(isDealerThreatening({ rank: '6' })).toBe(false)
    expect(isDealerThreatening({ rank: '9' })).toBe(false)
  })
})
