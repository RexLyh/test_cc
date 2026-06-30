import { ref, computed, onMounted, onUnmounted } from 'vue'

const EMOJIS = ['🐶', '🐱', '🐼', '🦊', '🐸', '🐵', '🦄', '🐙']
const TOTAL_PAIRS = EMOJIS.length
const STORAGE_KEY_LB = 'memoryGameLeaderboard'
const STORAGE_KEY_NAME = 'memoryGameLastName'
const MAX_LB_ENTRIES = 10

// ---- Fisher-Yates shuffle ----
function shuffle(array) {
  const arr = [...array]
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[arr[i], arr[j]] = [arr[j], arr[i]]
  }
  return arr
}

// ---- localStorage helpers ----
function loadLeaderboard() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_LB)
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

function saveLeaderboard(data) {
  try {
    localStorage.setItem(STORAGE_KEY_LB, JSON.stringify(data))
  } catch {
    // silent degrade
  }
}

function loadLastName() {
  try {
    return localStorage.getItem(STORAGE_KEY_NAME) || ''
  } catch {
    return ''
  }
}

function saveLastName(name) {
  if (name) {
    try {
      localStorage.setItem(STORAGE_KEY_NAME, name)
    } catch {
      // silent degrade
    }
  }
}

export function useMemoryGame() {
  // ---- Game state ----
  const cards = ref([])
  const matchedPairs = ref(0)
  const steps = ref(0)
  const locked = ref(false)
  const gameWon = ref(false)
  const totalPairs = TOTAL_PAIRS

  // ---- Timer ----
  const timerSeconds = ref(0)
  let _timerHandle = null
  let _timerStarted = false

  // ---- Leaderboard ----
  const leaderboard = ref([])

  // ---- Victory modal ----
  const playerName = ref('')
  const isNewBest = ref(false)
  const rankPosition = ref(null)
  const pendingRecord = ref(null) // { time, clicks }

  // ---- Computed ----
  const flippedIndices = computed(() => {
    const indices = []
    cards.value.forEach((card, i) => {
      if (card.flipped && !card.matched) indices.push(i)
    })
    return indices
  })

  // ---- Timer helpers ----
  function startTimer() {
    _timerStarted = true
    _timerHandle = setInterval(() => {
      timerSeconds.value++
    }, 1000)
  }

  function stopTimer() {
    if (_timerHandle) {
      clearInterval(_timerHandle)
      _timerHandle = null
    }
  }

  function formatTime(seconds) {
    const m = Math.floor(seconds / 60)
    const s = seconds % 60
    return String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0')
  }

  // ---- Game logic ----
  function initGame() {
    stopTimer()

    const pairs = shuffle([...EMOJIS, ...EMOJIS])
    cards.value = pairs.map((emoji, index) => ({
      id: index,
      emoji,
      flipped: false,
      matched: false,
      justMatched: false,
    }))
    matchedPairs.value = 0
    steps.value = 0
    locked.value = false
    gameWon.value = false

    timerSeconds.value = 0
    _timerStarted = false

    playerName.value = ''
    isNewBest.value = false
    rankPosition.value = null
    pendingRecord.value = null

    leaderboard.value = loadLeaderboard()
  }

  function flipCard(index) {
    if (locked.value) return

    const card = cards.value[index]
    if (card.flipped || card.matched) return

    // start timer on first click
    if (!_timerStarted) {
      startTimer()
    }

    card.flipped = true
    steps.value++

    if (flippedIndices.value.length === 2) {
      checkMatch()
    }
  }

  function checkMatch() {
    const [i1, i2] = flippedIndices.value
    const c1 = cards.value[i1]
    const c2 = cards.value[i2]

    if (c1.emoji === c2.emoji) {
      c1.matched = true
      c1.flipped = false
      c1.justMatched = true
      c2.matched = true
      c2.flipped = false
      c2.justMatched = true

      matchedPairs.value++

      setTimeout(() => {
        c1.justMatched = false
        c2.justMatched = false
      }, 650)

      if (matchedPairs.value === TOTAL_PAIRS) {
        setTimeout(() => {
          handleVictory()
        }, 500)
      }
    } else {
      locked.value = true
      setTimeout(() => {
        c1.flipped = false
        c2.flipped = false
        locked.value = false
      }, 1000)
    }
  }

  function resetGame() {
    initGame()
  }

  // ---- Leaderboard logic ----
  function computeRank(candidate) {
    const lb = leaderboard.value.map((e) => ({ ...e }))
    lb.push({ ...candidate, _highlight: true })
    lb.sort((a, b) => {
      if (a.clicks !== b.clicks) return a.clicks - b.clicks
      return a.time - b.time
    })
    const idx = lb.findIndex((e) => e._highlight)
    const top = lb.slice(0, MAX_LB_ENTRIES)
    const inTop = top.some((e) => e._highlight)
    return inTop ? idx + 1 : -1
  }

  function addRecord(name, time, clicks) {
    const entry = { name: name || '匿名玩家', time, clicks }
    leaderboard.value.push(entry)
    leaderboard.value.sort((a, b) => {
      if (a.clicks !== b.clicks) return a.clicks - b.clicks
      return a.time - b.time
    })
    leaderboard.value = leaderboard.value.slice(0, MAX_LB_ENTRIES)
    const rank = leaderboard.value.findIndex(
      (e) => e.name === entry.name && e.time === entry.time && e.clicks === entry.clicks,
    )
    saveLeaderboard(leaderboard.value)
    return rank >= 0 ? rank + 1 : -1
  }

  function rankIcon(index) {
    const icons = ['🥇', '🥈', '🥉']
    return index < 3 ? icons[index] : '#' + (index + 1)
  }

  // ---- Victory flow ----
  function handleVictory() {
    stopTimer()

    const candidate = { name: '', time: timerSeconds.value, clicks: steps.value }
    pendingRecord.value = candidate

    rankPosition.value = computeRank(candidate)
    isNewBest.value = rankPosition.value > 0

    playerName.value = loadLastName()

    gameWon.value = true
  }

  function saveRecord() {
    const name = playerName.value.trim()
    if (pendingRecord.value) {
      addRecord(name, pendingRecord.value.time, pendingRecord.value.clicks)
    }
    saveLastName(name)

    leaderboard.value = loadLeaderboard()
    resetGame()
  }

  function skipAndClose() {
    leaderboard.value = loadLeaderboard()
    resetGame()
  }

  // ---- Lifecycle ----
  onMounted(() => {
    leaderboard.value = loadLeaderboard()
    initGame()
  })

  onUnmounted(() => {
    stopTimer()
  })

  return {
    // state
    cards,
    matchedPairs,
    steps,
    locked,
    gameWon,
    totalPairs,
    timerSeconds,
    leaderboard,
    playerName,
    isNewBest,
    rankPosition,
    // methods
    flipCard,
    resetGame,
    formatTime,
    rankIcon,
    saveRecord,
    skipAndClose,
  }
}
