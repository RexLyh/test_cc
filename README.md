# test_cc_1

A Vue 3 interactive game collection featuring **Blackjack** and **MemoryGame**.

## Tech Stack

- **Framework**: Vue 3 (Composition API, `<script setup>`)
- **Build**: Vite 8
- **Router**: Vue Router 5
- **Testing**: Vitest + jsdom
- **Linting**: ESLint + Oxlint
- **Formatting**: Prettier

## Projects

### 🃏 Blackjack (21点)
A full-featured casino-style blackjack game with:
- Chip-based betting system
- Dealer & player hand areas
- Hit / Stand / Double / Split actions
- Settlement & game-over modals
- Stats tracking with sidebar
- Theme switcher

### 🧠 MemoryGame (记忆翻牌)
A card-matching memory game with two versions:
- **Basic**: Simple flip-and-match gameplay
- **V1 Enhanced**: Enhanced version with combos, leaderboard, and victory animations

## Getting Started

```bash
pnpm install      # Install dependencies
pnpm dev          # Start dev server
pnpm build        # Production build
pnpm test:unit    # Run unit tests
pnpm lint         # Lint & auto-fix
```

## Project Structure

```
src/
├── App.vue                    # Root layout
├── main.js                    # App entry point
├── router/index.js            # Vue Router config
├── views/
│   ├── Blackjack/             # Blackjack game (view + components)
│   ├── MemoryGameView.vue     # Memory game v1
│   └── MemoryGameV1/          # Memory game enhanced version
└── components/                # Shared components & tests
```
