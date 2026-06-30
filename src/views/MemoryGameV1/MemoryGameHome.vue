<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { loadBestScores } from './utils/storage.js'

const router = useRouter()
const bestScores = ref(loadBestScores())

/**
 * Difficulty cards config (PRD §5.1).
 */
const DIFFICULTIES = [
  {
    key: 'easy',
    label: '简单',
    subtitle: '4×4',
    emoji: '😊',
    desc: '记忆新手村',
    color: '#43a047',
  },
  {
    key: 'hard',
    label: '困难',
    subtitle: '6×6',
    emoji: '🤔',
    desc: '进击的记忆者',
    color: '#fb8c00',
  },
  {
    key: 'hell',
    label: '地狱',
    subtitle: '8×8',
    emoji: '🔥',
    desc: '传说级大脑',
    color: '#e53935',
  },
]

function goPlay(difficulty) {
  router.push({ name: 'memory-play', params: { difficulty } })
}

/**
 * Format best score display (PRD §5.1: 🏆 最佳步数: XX or —)
 */
function bestDisplay(difficulty) {
  const best = bestScores.value[difficulty]
  if (!best) return '—'
  return `🏆 最佳步数: ${best.steps}  ·  ${best.time}s`
}
</script>

<template>
  <div class="home-page">
    <!-- Decorative background blobs -->
    <div class="bg-blob bg-blob-1"></div>
    <div class="bg-blob bg-blob-2"></div>

    <div class="home-content">
      <!-- Title (PRD §4: 游戏标题 / Logo) -->
      <div class="hero">
        <h1 class="title">🧠 记忆翻牌匹配</h1>
        <p class="subtitle">锻炼你的记忆力</p>
      </div>

      <!-- Difficulty cards (PRD §5.1: vertical on mobile, horizontal on PC) -->
      <div class="difficulty-cards">
        <button
          v-for="d in DIFFICULTIES"
          :key="d.key"
          class="diff-card"
          :style="{ '--accent': d.color }"
          @click="goPlay(d.key)"
        >
          <span class="diff-emoji">{{ d.emoji }}</span>
          <div class="diff-info">
            <span class="diff-label">{{ d.label }}</span>
            <span class="diff-subtitle">{{ d.subtitle }}</span>
          </div>
          <span class="diff-desc">{{ d.desc }}</span>
          <span class="diff-best">{{ bestDisplay(d.key) }}</span>
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped>
/* ── Page layout ──────────────────────────────────────────────
   Uses 100dvh (dynamic viewport height) so the page never overflows
   even with mobile browser chrome. overflow: hidden prevents
   scrollbars in all cases.                                      */
.home-page {
  height: 100dvh;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  overflow: hidden;
  background: linear-gradient(135deg, #f5f3ff 0%, #e8eaf6 50%, #fce4ec 100%);
  /* padding shrinks on short viewports so content always fits */
  padding: clamp(8px, 3vh, 32px) clamp(12px, 4vw, 32px);
}

/* Decorative background blobs */
.bg-blob {
  position: absolute;
  border-radius: 50%;
  filter: blur(80px);
  opacity: 0.3;
  pointer-events: none;
}

.bg-blob-1 {
  width: min(300px, 40vmin);
  height: min(300px, 40vmin);
  background: #7c4dff;
  top: -10%;
  right: -10%;
}

.bg-blob-2 {
  width: min(250px, 35vmin);
  height: min(250px, 35vmin);
  background: #e040fb;
  bottom: -8%;
  left: -10%;
}

.home-content {
  position: relative;
  z-index: 1;
  width: 100%;
  max-width: 500px;
  /* prevent content from pushing past viewport */
  max-height: 100%;
  display: flex;
  flex-direction: column;
  justify-content: center;
}

/* ── Hero ───────────────────────────────────────────────────── */
.hero {
  text-align: center;
  margin-bottom: clamp(12px, 3vh, 32px);
  flex-shrink: 0;
}

.title {
  font-size: clamp(1.5rem, 5vw, 2.4rem);
  font-weight: 800;
  background: linear-gradient(135deg, #7c4dff, #e040fb);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  letter-spacing: 2px;
  margin: 0 0 4px;
}

.subtitle {
  font-size: clamp(0.78rem, 2vw, 0.9rem);
  color: #999;
  margin: 0;
}

/* ── Difficulty cards (PRD §5.1: frosted glass) ─────────────── */
.difficulty-cards {
  display: flex;
  flex-direction: column;
  gap: clamp(8px, 1.8vh, 14px);
}

.diff-card {
  display: flex;
  align-items: center;
  gap: 12px;
  width: 100%;
  padding: clamp(12px, 2.5vh, 18px) 18px;
  border: 1px solid rgba(255, 255, 255, 0.4);
  border-radius: 16px;
  background: rgba(255, 255, 255, 0.7);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.06);
  cursor: pointer;
  transition: all 0.3s ease;
  text-align: left;
  font-family: inherit;
  flex-shrink: 1;
}

.diff-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
  border-color: var(--accent);
}

.diff-card:active {
  transform: translateY(0) scale(0.98);
}

.diff-emoji {
  font-size: clamp(1.8rem, 5vw, 2.4rem);
  flex-shrink: 0;
  width: 44px;
  text-align: center;
}

.diff-info {
  display: flex;
  flex-direction: column;
  gap: 1px;
  flex-shrink: 0;
  min-width: 50px;
}

.diff-label {
  font-size: clamp(0.95rem, 2.5vw, 1.15rem);
  font-weight: 700;
  color: #333;
}

.diff-subtitle {
  font-size: clamp(0.72rem, 1.8vw, 0.82rem);
  color: #999;
  font-weight: 500;
}

.diff-desc {
  flex: 1;
  font-size: clamp(0.72rem, 1.8vw, 0.82rem);
  color: #aaa;
  /* hide desc on very narrow / short screens */
}

.diff-best {
  flex-shrink: 0;
  font-size: clamp(0.72rem, 1.8vw, 0.82rem);
  color: #888;
  font-weight: 500;
  text-align: right;
  max-width: 140px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

/* ── Very short viewports (< 500px height) ───────────────────
   Collapse cards further so all 3 + hero fit without scrolling. */
@media (max-height: 500px) {
  .home-page {
    padding: 6px 12px;
  }

  .hero {
    margin-bottom: 6px;
  }

  .title {
    font-size: 1.25rem;
  }

  .subtitle {
    display: none;
  }

  .difficulty-cards {
    gap: 5px;
  }

  .diff-card {
    padding: 8px 14px;
    gap: 10px;
    border-radius: 12px;
  }

  .diff-emoji {
    font-size: 1.5rem;
    width: 36px;
  }

  .diff-desc {
    display: none;
  }
}

/* ── Wider screens (PRD §5.1: horizontal layout) ────────────── */
@media (min-width: 600px) {
  .difficulty-cards {
    flex-direction: row;
    flex-wrap: wrap;
    justify-content: center;
  }

  .diff-card {
    flex-direction: column;
    text-align: center;
    flex: 1 1 130px;
    max-width: 180px;
    padding: clamp(16px, 3vh, 24px) 14px;
    gap: 8px;
  }

  .diff-info {
    align-items: center;
  }

  .diff-best {
    text-align: center;
    max-width: none;
    font-size: clamp(0.68rem, 1.5vw, 0.82rem);
  }
}
</style>
