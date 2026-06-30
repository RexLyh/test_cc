<script setup>
/**
 * Theme switcher — floating palette in the top-right corner.
 * Uses shared useTheme composable — no prop drilling needed.
 */
import { ref } from 'vue'
import { useTheme } from '../composables/useTheme.js'

const { activeTheme, setTheme, themes } = useTheme()
const isOpen = ref(false)

function applyTheme(themeId) {
  setTheme(themeId)
  isOpen.value = false
}

function togglePanel() {
  isOpen.value = !isOpen.value
}

function onTriggerKeydown(e) {
  if (e.key === 'Escape') {
    isOpen.value = false
  }
}
</script>

<template>
  <div class="theme-switcher" :class="{ 'theme-switcher--open': isOpen }">
    <!-- Trigger button -->
    <button
      class="theme-trigger"
      :title="`风格: ${themes.find((t) => t.id === activeTheme)?.label}`"
      @click.stop="togglePanel"
      @keydown="onTriggerKeydown"
      aria-label="切换视觉风格"
      aria-expanded="isOpen"
      aria-haspopup="listbox"
    >
      <span class="trigger-icon">
        {{ themes.find((t) => t.id === activeTheme)?.icon || '🎨' }}
      </span>
      <span class="trigger-label">风格</span>
      <span class="trigger-chevron" :class="{ 'trigger-chevron--open': isOpen }">▾</span>
    </button>

    <!-- Dropdown panel -->
    <Transition name="theme-drop">
      <div v-if="isOpen" class="theme-dropdown" role="listbox">
        <div class="dropdown-header">选择视觉风格</div>
        <div class="theme-options">
          <button
            v-for="theme in themes"
            :key="theme.id"
            class="theme-option"
            :class="{ 'theme-option--active': activeTheme === theme.id }"
            role="option"
            :aria-selected="activeTheme === theme.id"
            @click="applyTheme(theme.id)"
          >
            <span class="option-icon">{{ theme.icon }}</span>
            <div class="option-info">
              <span class="option-label">{{ theme.label }}</span>
              <span class="option-desc">{{ theme.desc }}</span>
            </div>
            <span v-if="activeTheme === theme.id" class="option-check">✓</span>
          </button>
        </div>
      </div>
    </Transition>
  </div>
</template>

<style scoped>
/* ── Container ─────────────────────────────────── */
.theme-switcher {
  position: absolute;
  top: 26px;
  right: 120px;
  z-index: 100;
}

/* ── Trigger ───────────────────────────────────── */
.theme-trigger {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 6px 12px;
  border-radius: var(--bj-radius-full);
  border: 1px solid var(--bj-border-light);
  background: var(--bj-panel-bg);
  color: var(--bj-text-secondary);
  cursor: pointer;
  font-family: var(--bj-font-body);
  font-size: var(--bj-font-size-sm);
  font-weight: var(--bj-font-weight-medium);
  transition: all var(--bj-transition-fast);
  white-space: nowrap;
  backdrop-filter: blur(8px);
}

.theme-trigger:hover {
  background: var(--bj-btn-secondary-bg);
  border-color: var(--bj-border-active);
  color: var(--bj-text-primary);
}

.theme-switcher--open .theme-trigger {
  background: var(--bj-btn-secondary-bg);
  border-color: var(--bj-border-active);
  color: var(--bj-text-primary);
}

.trigger-icon {
  font-size: 1rem;
  line-height: 1;
}

.trigger-label {
  font-weight: var(--bj-font-weight-semibold);
}

.trigger-chevron {
  font-size: 0.65rem;
  transition: transform var(--bj-transition-fast);
  opacity: 0.5;
}

.trigger-chevron--open {
  transform: rotate(180deg);
}

/* ── Dropdown ──────────────────────────────────── */
.theme-dropdown {
  position: absolute;
  top: calc(100% + 8px);
  right: 0;
  min-width: 240px;
  background: var(--bj-bg-modal);
  border: 1px solid var(--bj-border);
  border-radius: var(--bj-radius-lg);
  padding: 12px;
  box-shadow: var(--bj-shadow-lg);
  backdrop-filter: blur(16px);
}

.dropdown-header {
  font-family: var(--bj-font-body);
  font-size: var(--bj-font-size-xs);
  font-weight: var(--bj-font-weight-semibold);
  color: var(--bj-text-muted);
  text-transform: uppercase;
  letter-spacing: var(--bj-letter-spacing-wider);
  padding: 0 8px 10px;
  border-bottom: 1px solid var(--bj-border-light);
  margin-bottom: 8px;
}

/* ── Options ───────────────────────────────────── */
.theme-options {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.theme-option {
  display: flex;
  align-items: center;
  gap: 10px;
  width: 100%;
  padding: 10px 10px;
  border-radius: var(--bj-radius-md);
  border: 1px solid transparent;
  background: transparent;
  color: var(--bj-text-primary);
  cursor: pointer;
  font-family: var(--bj-font-body);
  text-align: left;
  transition: all var(--bj-transition-fast);
}

.theme-option:hover {
  background: var(--bj-bg-hover);
  border-color: var(--bj-border);
}

.theme-option--active {
  background: var(--bj-btn-secondary-bg);
  border-color: var(--bj-border-active);
}

.option-icon {
  font-size: 1.3rem;
  flex-shrink: 0;
  width: 32px;
  text-align: center;
}

.option-info {
  display: flex;
  flex-direction: column;
  gap: 1px;
  flex: 1;
  min-width: 0;
}

.option-label {
  font-size: var(--bj-font-size-sm);
  font-weight: var(--bj-font-weight-semibold);
}

.option-desc {
  font-size: var(--bj-font-size-xs);
  color: var(--bj-text-muted);
}

.option-check {
  color: var(--bj-accent-primary);
  font-weight: var(--bj-font-weight-bold);
  font-size: var(--bj-font-size-md);
  flex-shrink: 0;
}

/* ── Dropdown transition ───────────────────────── */
.theme-drop-enter-active {
  transition: all 0.2s ease;
}
.theme-drop-leave-active {
  transition: all 0.15s ease;
}
.theme-drop-enter-from {
  opacity: 0;
  transform: translateY(-8px) scale(0.96);
}
.theme-drop-leave-to {
  opacity: 0;
  transform: translateY(-4px) scale(0.98);
}
</style>
