/**
 * Composable for managing animation state.
 *
 * Provides reactive flags that components can use to trigger CSS animations.
 * Animation orchestration is handled by the main game composable.
 */
import { ref } from 'vue'

export function useAnimations() {
  // ── Deal animation ──────────────────────────────────────────────
  const dealingCard = ref(null) // { target: 'player' | 'dealer', index: number }
  const isDealing = ref(false)

  // ── Card flip ───────────────────────────────────────────────────
  const flippingCard = ref(null) // index into dealer's hand (the hole card)

  // ── Chip animation ──────────────────────────────────────────────
  const chipAnimation = ref(null)
  // { type: 'bet' | 'win' | 'lose', amount: number, active: boolean }

  // ── Result effects ──────────────────────────────────────────────
  const resultEffect = ref(null) // 'win' | 'lose' | 'push' | 'blackjack' | 'bust' | null

  // ── Message toast ───────────────────────────────────────────────
  const toastMessage = ref('')
  const showToast = ref(false)

  function triggerDeal(target, index) {
    dealingCard.value = { target, index }
    isDealing.value = true
  }

  function finishDeal() {
    dealingCard.value = null
    isDealing.value = false
  }

  function triggerFlip() {
    flippingCard.value = true
  }

  function finishFlip() {
    flippingCard.value = null
  }

  function triggerChipAnimation(type, amount) {
    chipAnimation.value = { type, amount, active: true }
  }

  function finishChipAnimation() {
    chipAnimation.value = null
  }

  function triggerResultEffect(effect) {
    resultEffect.value = effect
    setTimeout(() => {
      resultEffect.value = null
    }, 2500)
  }

  function showToastMessage(msg, duration = 3000) {
    toastMessage.value = msg
    showToast.value = true
    setTimeout(() => {
      showToast.value = false
      toastMessage.value = ''
    }, duration)
  }

  function resetAll() {
    dealingCard.value = null
    isDealing.value = false
    flippingCard.value = null
    chipAnimation.value = null
    resultEffect.value = null
    toastMessage.value = ''
    showToast.value = false
  }

  return {
    dealingCard,
    isDealing,
    flippingCard,
    chipAnimation,
    resultEffect,
    toastMessage,
    showToast,
    triggerDeal,
    finishDeal,
    triggerFlip,
    finishFlip,
    triggerChipAnimation,
    finishChipAnimation,
    triggerResultEffect,
    showToastMessage,
    resetAll,
  }
}
