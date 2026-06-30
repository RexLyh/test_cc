<script setup>
import { RouterView } from 'vue-router'
</script>

<template>
  <div class="app-layout">
    <!-- ===== Main Content ===== -->
    <main class="main-content">
      <RouterView />
    </main>
  </div>
</template>

<style scoped>
/* ===== Layout ===== */
.app-layout {
  display: flex;
  min-height: 100vh;
}

/* ===== Sidebar ===== */
.sidebar {
  position: sticky;
  top: 0;
  z-index: 100;
  width: 200px;
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  padding: 20px 12px;
  background: rgba(255, 255, 255, 0.85);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  box-shadow: 1px 0 8px rgba(0, 0, 0, 0.06);
  flex-shrink: 0;
}

.sidebar-brand {
  font-size: 1.1rem;
  font-weight: 700;
  color: #5e35b1;
  text-decoration: none;
  letter-spacing: 1px;
  padding: 4px 8px 20px;
  text-align: center;
}

/* ===== Nav Links ===== */
.sidebar-nav {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.sidebar-nav a {
  display: block;
  padding: 10px 14px;
  border-radius: 10px;
  font-size: 0.9rem;
  font-weight: 500;
  color: #666;
  text-decoration: none;
  transition: all 0.2s;
}

.sidebar-nav a:hover {
  color: #5e35b1;
  background: rgba(124, 77, 255, 0.08);
}

.sidebar-nav a.router-link-exact-active {
  color: #5e35b1;
  background: rgba(124, 77, 255, 0.12);
  font-weight: 600;
}

/* ===== Main Content ===== */
.main-content {
  flex: 1;
  min-width: 0;
}

/* ===== Responsive: collapse sidebar on small screens ===== */
@media (max-width: 640px) {
  .app-layout {
    flex-direction: column;
  }

  .sidebar {
    position: sticky;
    top: 0;
    width: 100%;
    min-height: auto;
    flex-direction: row;
    align-items: center;
    justify-content: space-between;
    padding: 0 16px;
    height: 52px;
  }

  .sidebar-brand {
    font-size: 0.95rem;
    padding: 0;
  }

  .sidebar-nav {
    flex-direction: row;
    gap: 2px;
  }

  .sidebar-nav a {
    padding: 6px 10px;
    font-size: 0.82rem;
    border-radius: 6px;
  }
}
</style>
