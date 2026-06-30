import { describe, it, expect, beforeEach } from 'vitest'
import { useDeck } from '../composables/useDeck.js'
import { TOTAL_CARDS } from '../utils/constants.js'

describe('useDeck', () => {
  let deck

  beforeEach(() => {
    deck = useDeck()
    deck.initShoe()
  })

  it('creates a shoe with correct number of cards', () => {
    expect(deck.cardsRemaining()).toBe(TOTAL_CARDS) // 312
  })

  it('dealCard removes a card from the shoe', () => {
    const before = deck.cardsRemaining()
    const card = deck.dealCard()
    expect(card).toBeTruthy()
    expect(card.suit).toBeDefined()
    expect(card.rank).toBeDefined()
    expect(deck.cardsRemaining()).toBe(before - 1)
  })

  it('dealtCount increments after dealing', () => {
    expect(deck.dealtCount.value).toBe(0)
    deck.dealCard()
    expect(deck.dealtCount.value).toBe(1)
  })

  it('needsReshuffle returns true after 75% penetration', () => {
    // Deal 234 cards (75% of 312)
    for (let i = 0; i < 234; i++) {
      deck.dealCard()
    }
    expect(deck.needsReshuffle()).toBe(true)
  })

  it('needsReshuffle returns false before threshold', () => {
    expect(deck.needsReshuffle()).toBe(false)
  })

  it('penetration calculates correctly', () => {
    expect(deck.penetration()).toBe(0)
    for (let i = 0; i < 31; i++) {
      deck.dealCard() // ~10%
    }
    expect(deck.penetration()).toBe(10)
  })

  it('initShoe reshuffles and resets count', () => {
    for (let i = 0; i < 100; i++) {
      deck.dealCard()
    }
    deck.initShoe()
    expect(deck.cardsRemaining()).toBe(TOTAL_CARDS)
    expect(deck.dealtCount.value).toBe(0)
    expect(deck.penetration()).toBe(0)
  })
})
