/**
 * Blackjack game constants
 */

// Card suits
export const SUITS = ['♠', '♥', '♦', '♣']

// Card ranks
export const RANKS = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K']

// Shoe configuration
export const DECK_COUNT = 6
export const TOTAL_CARDS = DECK_COUNT * 52
export const SHUFFLE_THRESHOLD = Math.floor(TOTAL_CARDS * 0.75) // 75% penetration

// Chips
export const INITIAL_CHIPS = 1000

// Blackjack payout ratio (3:2)
export const BJ_PAYOUT = 1.5

// Split rules
export const MAX_SPLITS = 3 // max 3 splits → up to 4 hands

// localStorage keys
export const STORAGE_KEY = 'blackjack_save'
export const STORAGE_VERSION = 2

// Game phases
export const GamePhase = Object.freeze({
  BETTING: 'BETTING',
  DEALING: 'DEALING',
  PLAYER_TURN: 'PLAYER_TURN',
  DEALER_TURN: 'DEALER_TURN',
  SETTLEMENT: 'SETTLEMENT',
  GAME_OVER: 'GAME_OVER',
})

// Hand statuses
export const HandStatus = Object.freeze({
  PLAYING: 'PLAYING',
  STOOD: 'STOOD',
  BUST: 'BUST',
  BLACKJACK: 'BLACKJACK',
  SURRENDERED: 'SURRENDERED',
})

// Hand result (relative to the player)
export const HandResult = Object.freeze({
  WIN: 'WIN',
  LOSE: 'LOSE',
  PUSH: 'PUSH',
  BLACKJACK: 'BLACKJACK',
  SURRENDER: 'SURRENDER',
  BUST: 'BUST',
})

// UI constants
export const CARD_DEAL_DELAY = 400 // ms per card during deal animation
export const SETTLEMENT_DELAY = 1500 // ms before settlement modal appears
