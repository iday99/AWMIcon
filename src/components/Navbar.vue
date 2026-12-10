<script setup lang="ts">
import { ref } from 'vue'
import { useRoute } from 'vue-router'
import { FileImage, Hexagon, Languages } from 'lucide-vue-next'
import { toggleLocale, t } from '../i18n'

const route = useRoute()
const isMenuOpen = ref(false)

function toggleMenu() {
  isMenuOpen.value = !isMenuOpen.value
}
</script>

<template>
  <header class="navbar">
    <div class="navbar-container">
      <div class="navbar-brand">
        <router-link to="/" class="brand-link">
          <span class="brand-icon">
            <Hexagon :size="28" class="brand-icon-svg" />
          </span>
          <span class="brand-text">AIWMIcon</span>
        </router-link>
      </div>

      <nav class="navbar-menu" :class="{ 'is-open': isMenuOpen }">
        <router-link to="/" class="nav-item" :class="{ active: route.path === '/' }">
          <FileImage :size="16" class="nav-icon" />
          <span class="nav-name">{{ t('nav.pngToIco') }}</span>
        </router-link>
        <router-link to="/aiwenming" class="nav-item" :class="{ active: route.path === '/aiwenming' }">
          <span class="nav-name">{{ t('nav.about') }}</span>
        </router-link>
        <button class="lang-toggle" @click="toggleLocale" :title="t('nav.switchTo')" :aria-label="t('nav.menuToggle')">
          <Languages :size="16" class="nav-icon" />
          <span class="nav-name">{{ t('nav.langLabel') }}</span>
        </button>
      </nav>

      <button class="menu-toggle" @click="toggleMenu" :aria-label="t('nav.menuToggle')">
        <span class="menu-icon" :class="{ open: isMenuOpen }"></span>
      </button>
    </div>
  </header>
</template>

<style scoped>
.navbar {
  position: sticky;
  top: 0;
  z-index: 100;
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(10px);
  border-bottom: 1px solid #e2e8f0;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
}

.navbar-container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 24px;
  height: 64px;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.navbar-brand {
  flex-shrink: 0;
}

.brand-link {
  display: flex;
  align-items: center;
  gap: 10px;
  text-decoration: none;
  color: #1e293b;
}

.brand-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  background: linear-gradient(135deg, #3b82f6 0%, #6366f1 100%);
  border-radius: 10px;
  color: white;
}

.brand-text {
  font-size: 20px;
  font-weight: 700;
  letter-spacing: -0.5px;
}

.navbar-menu {
  display: flex;
  align-items: center;
  gap: 8px;
}

.nav-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 16px;
  border-radius: 8px;
  text-decoration: none;
  color: #64748b;
  font-size: 14px;
  font-weight: 500;
  transition: all 0.2s ease;
}

.nav-item:hover {
  background: #f1f5f9;
  color: #1e293b;
}

.nav-item.active {
  background: #eff6ff;
  color: #3b82f6;
}

.lang-toggle {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 14px;
  border-radius: 8px;
  border: 1px solid #e2e8f0;
  background: white;
  color: #475569;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
}

.lang-toggle:hover {
  border-color: #3b82f6;
  color: #3b82f6;
  background: #eff6ff;
}

.nav-icon {
  font-size: 16px;
}

.menu-toggle {
  display: none;
  width: 40px;
  height: 40px;
  border: none;
  background: transparent;
  cursor: pointer;
  padding: 8px;
}

.menu-icon {
  display: block;
  width: 24px;
  height: 2px;
  background: #1e293b;
  position: relative;
  transition: all 0.3s ease;
}

.menu-icon::before,
.menu-icon::after {
  content: '';
  position: absolute;
  width: 24px;
  height: 2px;
  background: #1e293b;
  left: 0;
  transition: all 0.3s ease;
}

.menu-icon::before {
  top: -8px;
}

.menu-icon::after {
  top: 8px;
}

.menu-icon.open {
  background: transparent;
}

.menu-icon.open::before {
  top: 0;
  transform: rotate(45deg);
}

.menu-icon.open::after {
  top: 0;
  transform: rotate(-45deg);
}

@media (max-width: 768px) {
  .menu-toggle {
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .navbar-menu {
    position: absolute;
    top: 64px;
    left: 0;
    right: 0;
    background: white;
    flex-direction: column;
    padding: 16px;
    gap: 4px;
    border-bottom: 1px solid #e2e8f0;
    box-shadow: 0 4px 6px rgba(0, 0, 0, 0.05);
    display: none;
  }

  .navbar-menu.is-open {
    display: flex;
  }

  .nav-item {
    width: 100%;
    padding: 12px 16px;
  }
}
</style>
