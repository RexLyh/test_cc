/**
 * Shared theme state — used by BlackjackView and ThemeSwitcher.
 * Persists to localStorage so the choice survives page reloads.
 */
import { ref, watch } from 'vue'

const STORAGE_KEY = 'blackjack_theme'
const DEFAULT_THEME = 'monte-carlo'

const VALID_THEMES = ['monte-carlo', 'diamond-heist', 'smoke-mirrors', 'neon-strip']

// Singleton — shared across all components that import this
const activeTheme = ref(DEFAULT_THEME)

function loadTheme() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved && VALID_THEMES.includes(saved)) {
      activeTheme.value = saved
    }
  } catch {
    // localStorage unavailable — keep default
  }
}

function persistTheme(theme) {
  try {
    localStorage.setItem(STORAGE_KEY, theme)
  } catch {
    // silently ignore
  }
}

// Sync data-theme attribute to <html> so Teleport-to-body modals inherit CSS variables
function syncDOM(theme) {
  document.documentElement.setAttribute('data-theme', theme)
}

// Initialize on first import
loadTheme()
syncDOM(activeTheme.value)

// Auto-persist + sync DOM on change
watch(activeTheme, (val) => {
  persistTheme(val)
  syncDOM(val)
})

export function useTheme() {
  function setTheme(themeId) {
    if (VALID_THEMES.includes(themeId)) {
      activeTheme.value = themeId
    }
  }

  return {
    activeTheme,
    setTheme,
    themes: [
      { id: 'monte-carlo', label: '蒙特卡洛', icon: '🎩', desc: 'Art Deco 奢华' },
      { id: 'diamond-heist', label: '钻石劫案', icon: '💎', desc: '冷峻工业风' },
      { id: 'smoke-mirrors', label: '烟与镜', icon: '🥃', desc: '禁酒令年代' },
      { id: 'neon-strip', label: '霓虹大道', icon: '⚡', desc: '复古维加斯' },
    ],
  }
}
