/**
 * Composable for managing Blackjack sound effects.
 *
 * Uses HTML5 Audio. Sound file paths are configurable.
 * Falls back silently if audio files are missing.
 */
import { ref } from 'vue'

// Placeholder sound URLs — replace with actual audio files
const DEFAULT_SOUNDS = {
  deal: null,        // '/audio/deal.mp3'
  chip: null,        // '/audio/chip.mp3'
  flip: null,        // '/audio/flip.mp3'
  win: null,         // '/audio/win.mp3'
  lose: null,        // '/audio/lose.mp3'
  push: null,        // '/audio/push.mp3'
  blackjack: null,   // '/audio/blackjack.mp3'
  bust: null,        // '/audio/bust.mp3'
  bankrupt: null,    // '/audio/bankrupt.mp3'
  bet: null,         // '/audio/bet.mp3'
}

export function useAudio() {
  const muted = ref(false)
  const loaded = ref({})

  /**
   * Preload a sound into an Audio element.
   * @param {string} key - Sound identifier
   * @param {string} url - Audio file URL
   */
  function preload(key, url) {
    try {
      const audio = new Audio(url)
      audio.preload = 'auto'
      loaded.value[key] = audio
    } catch {
      // silent degrade
    }
  }

  /**
   * Play a sound by key if not muted and the file is available.
   * @param {string} key - Sound identifier
   */
  function play(key) {
    if (muted.value) return
    const audio = loaded.value[key]
    if (audio) {
      audio.currentTime = 0
      audio.play().catch(() => {
        // Autoplay may be blocked; silent degrade
      })
    }
  }

  /**
   * Toggle mute on/off.
   */
  function toggleMute() {
    muted.value = !muted.value
  }

  // Initialize with default sound set
  Object.entries(DEFAULT_SOUNDS).forEach(([key, url]) => {
    if (url) preload(key, url)
  })

  return {
    muted,
    play,
    toggleMute,
    preload,
  }
}
