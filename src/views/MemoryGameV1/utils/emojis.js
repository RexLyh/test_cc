/**
 * Emoji library for Memory Game — 40 emojis across 4 categories.
 * Category counts: 10 fruits, 10 vehicles, 10 animals, 10 nature/misc.
 */

export const EMOJI_POOL = [
  // Fruits
  '🍎', '🍊', '🍋', '🍇', '🍉', '🍓', '🍑', '🍒', '🍍', '🥝',
  // Vehicles
  '🚀', '✈️', '🛸', '🚁', '🚂', '🚲', '🛴', '🏎️', '⛵', '🛶',
  // Animals
  '🐱', '🐶', '🐭', '🐹', '🐰', '🦊', '🐻', '🐼', '🐨', '🐯',
  // Nature / Misc
  '🌈', '⭐', '🌙', '☀️', '❄️', '🌊', '🌋', '🎯', '💎', '🎈',
]

/**
 * Fisher-Yates shuffle — pure function, returns a new array.
 */
export function shuffle(array) {
  const arr = [...array]
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[arr[i], arr[j]] = [arr[j], arr[i]]
  }
  return arr
}

/**
 * Pick `count` emojis from the pool, shuffled.
 * @param {number} count — number of unique emojis to pick (pairs = count)
 * @returns {string[]} shuffled array of `count * 2` emojis (each appears twice)
 */
export function pickEmojis(count) {
  const selected = shuffle(EMOJI_POOL).slice(0, count)
  // duplicate and shuffle again for random card placement
  return shuffle([...selected, ...selected])
}
