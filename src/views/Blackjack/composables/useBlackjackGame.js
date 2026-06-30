/**
 * Central game orchestrator composable for Blackjack.
 *
 * Coordinates: useDeck, useStats, useAudio, useAnimations.
 * Exposes reactive state and game actions to Vue components.
 */
import { ref, computed } from 'vue'
import { useDeck } from './useDeck.js'
import { useStats, loadGame, saveGame, clearSave } from './useStats.js'
import { useAudio } from './useAudio.js'
import { useAnimations } from './useAnimations.js'
import {
  bestTotal,
  isBlackjack,
  isBust,
  canDouble,
  canSplit,
  canSurrender,
} from '../utils/cardUtils.js'
import { determineOutcome, isDealerThreatening, dealerAction } from '../utils/rulesEngine.js'
import {
  GamePhase,
  HandStatus,
  HandResult,
  INITIAL_CHIPS,
  CARD_DEAL_DELAY,
} from '../utils/constants.js'

// ── Helpers ──────────────────────────────────────────────────────────

function createHand(cards, bet, isDoubled = false) {
  return {
    cards: [...cards],
    bet,
    isDoubled,
    status: HandStatus.PLAYING,
  }
}

function updateHandStatus(hand) {
  if (isBlackjack(hand.cards)) {
    hand.status = HandStatus.BLACKJACK
  } else if (isBust(hand.cards)) {
    hand.status = HandStatus.BUST
  }
}

// ── Composable ───────────────────────────────────────────────────────

export function useBlackjackGame() {
  const deck = useDeck()
  const { stats, winRate, totalRounds, recordOperation, recordRoundResult, resetStats, loadStats } =
    useStats()
  const audio = useAudio()
  const anim = useAnimations()

  // ── Core reactive state ──────────────────────────────────────────
  const phase = ref(GamePhase.BETTING)
  const playerChips = ref(INITIAL_CHIPS)
  const currentBet = ref(0)
  const dealerHand = ref([])        // { suit, rank, faceUp }
  const playerHands = ref([])       // array of hand objects
  const activeHandIndex = ref(0)    // which hand the player is acting on
  const roundResults = ref([])      // results after settlement

  // Derived
  const activeHand = computed(() => playerHands.value[activeHandIndex.value])
  const dealerUpcard = computed(() => dealerHand.value[0] || null)
  const dealerTotal = computed(() => bestTotal(dealerHand.value))

  // Settlement modal state
  const showSettlement = ref(false)
  const payoutTotal = ref(0)

  // Game over
  const isGameOver = ref(false)
  const gameOverShown = ref(false)

  // ── Available actions for current hand ──────────────────────────
  const availableActions = computed(() => {
    if (phase.value !== GamePhase.PLAYER_TURN) return []
    const hand = activeHand.value
    if (!hand || hand.status !== HandStatus.PLAYING) return []

    const actions = ['hit', 'stand']

    if (canDouble(hand) && playerChips.value >= hand.bet) {
      actions.push('double')
    }

    if (canSplit(hand, playerHands.value.length) && playerChips.value >= hand.bet) {
      actions.push('split')
    }

    if (canSurrender(hand) && playerHands.value.length === 1) {
      actions.push('surrender')
    }

    return actions
  })

  // ── Utility: small delay ────────────────────────────────────────
  function delay(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms))
  }

  // ── Persistence: snapshot current state to localStorage ─────────
  function saveCurrentState() {
    saveGame({
      playerChips: playerChips.value,
      stats: stats.value,
      phase: phase.value,
      currentBet: currentBet.value,
      dealerHand: dealerHand.value,
      playerHands: playerHands.value,
      activeHandIndex: activeHandIndex.value,
      shoe: deck.shoe.value,
      dealtCount: deck.dealtCount.value,
      isGameOver: isGameOver.value,
      gameOverShown: gameOverShown.value,
      showSettlement: showSettlement.value,
      roundResults: roundResults.value,
      payoutTotal: payoutTotal.value,
    })
  }

  // ── Initialization ─────────────────────────────────────────────
  function initGame() {
    const saved = loadGame()
    if (saved) {
      // Restore full game state
      playerChips.value = saved.playerChips ?? INITIAL_CHIPS
      loadStats(saved.stats)
      phase.value = saved.phase ?? GamePhase.BETTING
      currentBet.value = saved.currentBet ?? 0
      dealerHand.value = saved.dealerHand ?? []
      playerHands.value = saved.playerHands ?? []
      activeHandIndex.value = saved.activeHandIndex ?? 0
      isGameOver.value = saved.isGameOver ?? false
      gameOverShown.value = saved.gameOverShown ?? false

      // Restore shoe to preserve card order
      if (saved.shoe?.length > 0) {
        deck.shoe.value = saved.shoe
        deck.dealtCount.value = saved.dealtCount ?? 0
      } else {
        deck.initShoe()
      }

      // Restore settlement / game-over modal state
      if (
        saved.phase === GamePhase.SETTLEMENT ||
        saved.phase === GamePhase.GAME_OVER
      ) {
        showSettlement.value = saved.showSettlement ?? false
        roundResults.value = saved.roundResults ?? []
        payoutTotal.value = saved.payoutTotal ?? 0
      }
    } else {
      playerChips.value = INITIAL_CHIPS
      resetStats()
      deck.initShoe()
      resetRound()
      phase.value = GamePhase.BETTING
      isGameOver.value = false
      gameOverShown.value = false
    }
  }

  function resetRound() {
    dealerHand.value = []
    playerHands.value = []
    activeHandIndex.value = 0
    currentBet.value = 0
    roundResults.value = []
    payoutTotal.value = 0
    showSettlement.value = false
  }

  // ── Betting ────────────────────────────────────────────────────
  function increaseBet(amount = 10) {
    if (phase.value !== GamePhase.BETTING) return
    const newBet = currentBet.value + amount
    if (newBet <= playerChips.value) {
      currentBet.value = newBet
      saveCurrentState()
    }
  }

  function decreaseBet(amount = 10) {
    if (phase.value !== GamePhase.BETTING) return
    currentBet.value = Math.max(0, currentBet.value - amount)
    saveCurrentState()
  }

  function setBet(amount) {
    if (phase.value !== GamePhase.BETTING) return
    currentBet.value = Math.min(amount, playerChips.value)
    saveCurrentState()
  }

  async function confirmBet() {
    if (phase.value !== GamePhase.BETTING || currentBet.value <= 0) return
    if (currentBet.value > playerChips.value) return

    // Deduct bet from chips
    playerChips.value -= currentBet.value

    // Check reshuffle
    if (deck.needsReshuffle()) {
      deck.initShoe()
      anim.showToastMessage('♻️ 牌靴重新洗牌')
    }

    // Deal phase
    phase.value = GamePhase.DEALING
    await dealInitialCards()
  }

  // ── Dealing ────────────────────────────────────────────────────
  async function dealInitialCards() {
    // Capture bet BEFORE resetRound() zeros it
    const bet = currentBet.value
    resetRound()

    // Deal: Player, Dealer(down), Player, Dealer(up)
    const p1 = deck.dealCard()
    const d1 = { ...deck.dealCard(), faceUp: false } // hole card face down
    const p2 = deck.dealCard()
    const d2 = { ...deck.dealCard(), faceUp: true }  // upcard face up

    dealerHand.value = [d2, d1] // upcard first (index 0), hole card second

    const playerCards = [p1, p2]
    const hand = createHand(playerCards, bet)
    updateHandStatus(hand)
    playerHands.value = [hand]

    // Animation delay
    anim.triggerDeal('all', 0)
    audio.play('deal')
    await delay(CARD_DEAL_DELAY * 4) // 4 cards
    anim.finishDeal()

    // Check for immediate outcomes
    await checkInitialOutcome()
  }

  async function checkInitialOutcome() {
    const hand = playerHands.value[0]
    const isPlayerBJ = hand.status === HandStatus.BLACKJACK
    const upcard = dealerUpcard.value

    if (isPlayerBJ) {
      if (isDealerThreatening(upcard)) {
        // Peek at dealer hole card for BJ
        await delay(800)
        const dealerCards = dealerHand.value.map((c) => ({ rank: c.rank, suit: c.suit }))
        const dealerBJ = isBlackjack(dealerCards)

        // Reveal hole card
        dealerHand.value[1].faceUp = true
        anim.triggerFlip()
        audio.play('flip')
        await delay(600)
        anim.finishFlip()

        if (dealerBJ) {
          // Both have BJ → push
          const result = determineOutcome(hand, dealerCards)
          roundResults.value = [result]
          payoutTotal.value = result.payoutMultiplier * hand.bet
          playerChips.value += hand.bet // return original bet
          audio.play('push')
          anim.triggerResultEffect('push')
        } else {
          // Player BJ, dealer no BJ → win
          const result = determineOutcome(hand, dealerCards)
          roundResults.value = [result]
          payoutTotal.value = result.payoutMultiplier * hand.bet
          playerChips.value += hand.bet + payoutTotal.value // return bet + winnings
          audio.play('blackjack')
          anim.triggerResultEffect('blackjack')
        }
        await delay(1000)
        showSettlement.value = true
        phase.value = GamePhase.SETTLEMENT
        endRound()
      } else {
        // Dealer upcard is 2-9, player BJ wins immediately
        // Don't reveal hole card yet
        const dealerCards = dealerHand.value.map((c) => ({ rank: c.rank, suit: c.suit }))
        const result = determineOutcome(hand, dealerCards)
        roundResults.value = [result]
        payoutTotal.value = result.payoutMultiplier * hand.bet
        playerChips.value += hand.bet + payoutTotal.value
        audio.play('blackjack')
        anim.triggerResultEffect('blackjack')
        await delay(1000)
        showSettlement.value = true
        phase.value = GamePhase.SETTLEMENT
        endRound()
      }
    } else {
      // No player BJ, start player turn
      phase.value = GamePhase.PLAYER_TURN
      activeHandIndex.value = 0
      saveCurrentState()
    }
  }

  // ── Player actions ─────────────────────────────────────────────
  function hit() {
    if (phase.value !== GamePhase.PLAYER_TURN) return
    if (!availableActions.value.includes('hit')) return

    const hand = activeHand.value
    const card = deck.dealCard()
    hand.cards.push(card)

    recordOperation('hit')
    audio.play('deal')
    updateHandStatus(hand)

    if (hand.status === HandStatus.BUST) {
      audio.play('bust')
      anim.triggerResultEffect('bust')
      moveToNextHandOrDealer()
    }
    // If hand is 21 (not BJ from 2 cards, just regular 21), auto-stand
    if (bestTotal(hand.cards) === 21 && hand.status === HandStatus.PLAYING) {
      hand.status = HandStatus.STATE
      moveToNextHandOrDealer()
    }
    saveCurrentState()
  }

  function stand() {
    if (phase.value !== GamePhase.PLAYER_TURN) return
    if (!availableActions.value.includes('stand')) return

    const hand = activeHand.value
    hand.status = HandStatus.STATE
    recordOperation('stand')
    moveToNextHandOrDealer()
    saveCurrentState()
  }

  function doubleDown() {
    if (phase.value !== GamePhase.PLAYER_TURN) return
    if (!availableActions.value.includes('double')) return

    const hand = activeHand.value
    // Deduct additional bet
    playerChips.value -= hand.bet
    hand.bet *= 2
    hand.isDoubled = true

    // Deal exactly one card
    const card = deck.dealCard()
    hand.cards.push(card)
    recordOperation('double')
    audio.play('deal')
    updateHandStatus(hand)

    // Force stand after double (even if bust)
    if (hand.status !== HandStatus.BUST) {
      hand.status = HandStatus.STATE
    }
    moveToNextHandOrDealer()
    saveCurrentState()
  }

  function split() {
    if (phase.value !== GamePhase.PLAYER_TURN) return
    if (!availableActions.value.includes('split')) return

    const hand = activeHand.value
    const bet = hand.bet

    // Deduct additional bet for the new hand
    playerChips.value -= bet

    // Split the pair
    const card1 = hand.cards[0]
    const card2 = hand.cards[1]

    // Deal new cards for each split hand
    const newCard1 = deck.dealCard()
    const newCard2 = deck.dealCard()

    const hand1 = createHand([card1, newCard1], bet)
    const hand2 = createHand([card2, newCard2], bet)

    updateHandStatus(hand1)
    updateHandStatus(hand2)

    // Replace current hand with the two new hands (stay on first split hand)
    playerHands.value.splice(activeHandIndex.value, 1, hand1, hand2)

    // Special: split Aces — only one card each, auto-stand
    if (card1.rank === 'A') {
      hand1.status = HandStatus.STATE
      hand2.status = HandStatus.STATE
      moveToNextHandOrDealer()
    }

    recordOperation('split')
    audio.play('deal')
    saveCurrentState()
  }

  function surrender() {
    if (phase.value !== GamePhase.PLAYER_TURN) return
    if (!availableActions.value.includes('surrender')) return

    const hand = activeHand.value
    hand.status = HandStatus.SURRENDERED
    // Return half the bet
    playerChips.value += Math.floor(hand.bet / 2)
    recordOperation('surrender')
    audio.play('lose')

    // Skip directly to settlement (no dealer play for surrendered hands)
    phase.value = GamePhase.SETTLEMENT
    const dealerCards = dealerHand.value.map((c) => ({ rank: c.rank, suit: c.suit }))
    const result = determineOutcome(hand, dealerCards)
    roundResults.value = [result]
    payoutTotal.value = -Math.floor(hand.bet / 2)
    showSettlement.value = true
    endRound()
  }

  function moveToNextHandOrDealer() {
    // Find next hand with status PLAYING
    for (let i = activeHandIndex.value + 1; i < playerHands.value.length; i++) {
      if (playerHands.value[i].status === HandStatus.PLAYING) {
        activeHandIndex.value = i
        saveCurrentState()
        return
      }
    }

    // Also check current hand (in case it's still PLAYING — shouldn't happen but safety)
    if (playerHands.value[activeHandIndex.value]?.status === HandStatus.PLAYING) {
      return
    }

    // All hands done — start dealer turn
    startDealerTurn()
  }

  // ── Dealer turn ─────────────────────────────────────────────────
  async function startDealerTurn() {
    phase.value = GamePhase.DEALER_TURN

    // Reveal hole card
    // First check if there's a hole card and if all player hands are bust/surrendered
    const allDone = playerHands.value.every(
      (h) => h.status === HandStatus.BUST || h.status === HandStatus.SURRENDERED,
    )

    if (allDone) {
      // All player hands busted or surrendered — reveal hole card but don't play dealer
      dealerHand.value[1].faceUp = true
      await delay(600)
      phase.value = GamePhase.SETTLEMENT
      settleAllHands()
      return
    }

    // Reveal hole card
    dealerHand.value[1].faceUp = true
    anim.triggerFlip()
    audio.play('flip')
    await delay(600)
    anim.finishFlip()
    saveCurrentState()

    // Dealer auto-play
    await playDealer()
  }

  async function playDealer() {
    // Build plain card array for the engine
    const getCards = () => dealerHand.value.map((c) => ({ rank: c.rank, suit: c.suit }))

    while (dealerAction(getCards()) === 'hit') {
      await delay(600)
      const card = deck.dealCard()
      dealerHand.value.push({ ...card, faceUp: true })
      audio.play('deal')
    }

    await delay(800)
    // Check if dealer busted
    if (isBust(getCards())) {
      audio.play('bust')
      anim.triggerResultEffect('bust')
    }

    phase.value = GamePhase.SETTLEMENT
    saveCurrentState()
    settleAllHands()
  }

  // ── Settlement ──────────────────────────────────────────────────
  function settleAllHands() {
    const dealerCards = dealerHand.value.map((c) => ({ rank: c.rank, suit: c.suit }))
    roundResults.value = []
    let totalPayout = 0

    for (const hand of playerHands.value) {
      // For busted hands, the bet was already lost (deducted at start)
      const result = determineOutcome(hand, dealerCards)

      // Calculate actual chip change
      // The base bet was already deducted from playerChips at confirmBet
      // For win/BJ: return base bet + payout
      // For lose/bust: already deducted, nothing more
      // For push: return base bet
      // For surrender: half already returned, nothing more
      if (hand.status === HandStatus.BUST) {
        // Bet already deducted, nothing returned
        totalPayout -= hand.bet // this is already accounted for
        // Actually the bet was deducted at confirmBet. Bust means we keep the deduction.
        // No additional action needed.
        roundResults.value.push({
          ...result,
          handBet: hand.bet,
          netChange: -hand.bet,
          isDoubled: hand.isDoubled,
          cards: hand.cards,
        })
      } else if (hand.status === HandStatus.SURRENDERED) {
        // Half bet already returned in surrender(), so net is -bet/2
        roundResults.value.push({
          ...result,
          handBet: hand.bet,
          netChange: -Math.floor(hand.bet / 2),
          isDoubled: false,
          cards: hand.cards,
        })
      } else {
        const winnings = result.payoutMultiplier * hand.bet
        totalPayout += winnings
        // Return the bet + winnings (bet was already deducted)
        playerChips.value += hand.bet + winnings
        roundResults.value.push({
          ...result,
          handBet: hand.bet,
          netChange: winnings,
          isDoubled: hand.isDoubled,
          cards: hand.cards,
        })
      }
    }

    payoutTotal.value = roundResults.value.reduce((sum, r) => sum + r.netChange, 0)

    // Sound & effects
    const hasWin = roundResults.value.some((r) =>
      [HandResult.WIN, HandResult.BLACKJACK].includes(r.result),
    )
    const hasLose = roundResults.value.some((r) =>
      [HandResult.LOSE, HandResult.BUST].includes(r.result),
    )

    if (roundResults.value.some((r) => r.result === HandResult.BLACKJACK)) {
      audio.play('blackjack')
    } else if (hasWin && !hasLose) {
      audio.play('win')
    } else if (hasLose && !hasWin) {
      audio.play('lose')
    } else {
      audio.play('push')
    }

    showSettlement.value = true
    endRound()
  }

  // ── End round ───────────────────────────────────────────────────
  function endRound() {
    // Record stats for each hand
    for (const result of roundResults.value) {
      recordRoundResult(result.result, playerChips.value)
    }

    // Check game over
    if (playerChips.value <= 0) {
      isGameOver.value = true
      phase.value = GamePhase.GAME_OVER
      audio.play('bankrupt')
    } else {
      phase.value = GamePhase.SETTLEMENT
    }

    // Save to localStorage (after phase change so correct phase is stored)
    saveCurrentState()
  }

  function nextRound() {
    showSettlement.value = false
    resetRound()

    if (isGameOver.value && !gameOverShown.value) {
      gameOverShown.value = true
      phase.value = GamePhase.GAME_OVER
      saveCurrentState()
      return
    }

    if (isGameOver.value) {
      // Restart
      restartGame()
      return
    }

    // Check reshuffle for next round
    if (deck.needsReshuffle()) {
      deck.initShoe()
    }

    phase.value = GamePhase.BETTING
    currentBet.value = 0
    anim.resetAll()
    saveCurrentState()
  }

  function restartGame() {
    playerChips.value = INITIAL_CHIPS
    resetStats()
    clearSave()
    deck.initShoe()
    resetRound()
    anim.resetAll()
    isGameOver.value = false
    gameOverShown.value = false
    phase.value = GamePhase.BETTING
  }

  // ── Public API ──────────────────────────────────────────────────
  return {
    // State
    phase,
    playerChips,
    currentBet,
    dealerHand,
    playerHands,
    activeHandIndex,
    activeHand,
    dealerUpcard,
    dealerTotal,
    roundResults,
    showSettlement,
    payoutTotal,
    isGameOver,
    gameOverShown,
    availableActions,

    // Stats (from useStats)
    stats,
    winRate,
    totalRounds,

    // Audio
    audio,

    // Animations
    anim,

    // Actions
    initGame,
    increaseBet,
    decreaseBet,
    setBet,
    confirmBet,
    hit,
    stand,
    doubleDown,
    split,
    surrender,
    nextRound,
    restartGame,
  }
}
