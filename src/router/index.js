import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '../views/HomeView.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'home',
      component: HomeView,
    },
    {
      path: '/about',
      name: 'about',
      // route level code-splitting
      // this generates a separate chunk (About.[hash].js) for this route
      // which is lazy-loaded when the route is visited.
      component: () => import('../views/AboutView.vue'),
    },
    {
      path: '/memory-game',
      name: 'memory-game',
      component: () => import('../views/MemoryGameView.vue'),
    },
    {
      path: '/memory-game-v1',
      name: 'memory-home',
      component: () => import('../views/MemoryGameV1/MemoryGameHome.vue'),
    },
    {
      path: '/memory-game-v1/play/:difficulty',
      name: 'memory-play',
      component: () => import('../views/MemoryGameV1/MemoryGamePlay.vue'),
    },
    {
      path: '/blackjack',
      name: 'blackjack',
      component: () => import('../views/Blackjack/BlackjackView.vue'),
    },
  ],
})

export default router
