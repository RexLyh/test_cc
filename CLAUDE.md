# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Build / Test / Lint Commands

```sh
pnpm dev            # Vite dev server with HMR
pnpm build          # Production build (output to dist/)
pnpm preview        # Preview production build locally
pnpm test:unit      # Run Vitest unit tests once
pnpm test:unit --watch   # Run tests in watch mode
pnpm lint           # Run both oxlint + ESLint (auto-fix)
pnpm format         # Prettier format src/
```

- Test files live in `src/**/__tests__/*.spec.js`. Vitest uses jsdom as the test environment.
- `eslint.config.js` is ESLint flat config format. It merges `@eslint/js` recommended, `eslint-plugin-vue` essential rules, and `@vitest/eslint-plugin` for test files. Oxlint runs as an ESLint plugin via `eslint-plugin-oxlint`, drawing additional rules from `.oxlintrc.json`.

## Architecture

```
src/
├── main.js              # App entry: createApp, install router, mount #app
├── App.vue              # Root layout with <RouterLink> nav + <RouterView>
├── router/
│   └── index.js         # Vue Router config (createWebHistory)
├── views/               # Route-level page components
│   ├── HomeView.vue     #   /      — eagerly loaded
│   └── AboutView.vue    #   /about — lazy-loaded (code-split chunk)
├── components/          # Shared/reusable components
│   └── __tests__/       # Unit tests for components
└── assets/              # Static assets (CSS, SVG)
```

**Key patterns:**
- All `.vue` components use `<script setup>` (Composition API).
- `@` import alias resolves to `src/` — configured in both `vite.config.js` and `jsconfig.json`.
- `vitest.config.js` merges `vite.config.js` to inherit aliases and plugins.
- Prettier config: no semicolons, single quotes, 100-char print width.
- The Node engine requirement is `^22.18.0 || >=24.12.0`; the current Node (v22.14.0) triggers an engine warning but works fine.
