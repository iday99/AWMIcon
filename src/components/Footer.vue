<script setup lang="ts">
import { t } from '../i18n'

const currentYear = new Date().getFullYear()
const PRODUCT_URL = 'https://www.aiwenming.com'
</script>

<template>
  <footer class="footer">
    <div class="footer-container">
      <div class="footer-main">
        <div class="footer-brand">
          <div class="brand-info">
            <span class="brand-icon">
              <svg viewBox="0 0 24 24" fill="currentColor" width="24" height="24">
                <path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-2 10h-4v4h-2v-4H7v-2h4V7h2v4h4v2z"/>
              </svg>
            </span>
            <span class="brand-name">AIWMIcon</span>
          </div>
          <p class="brand-desc">{{ t('footer.brandDesc') }}</p>
          <a :href="PRODUCT_URL" class="official-site" target="_blank">{{ t('footer.visitSite') }}{{ PRODUCT_URL }}</a>
        </div>

        <div class="footer-links">
          <div class="link-group">
            <h4 class="link-title">{{ t('footer.quickLinks') }}</h4>
            <router-link to="/" class="footer-link">{{ t('footer.pngToIco') }}</router-link>
            <router-link to="/aiwenming" class="footer-link">{{ t('nav.about') }}</router-link>
            <a :href="PRODUCT_URL" class="footer-link" target="_blank">{{ t('footer.officialSite') }}</a>
          </div>

          <div class="link-group">
            <h4 class="link-title">{{ t('footer.toolList') }}</h4>
            <span class="footer-link disabled">{{ t('footer.pngToIco') }}</span>
            <span class="footer-link disabled">{{ t('footer.imageCompress') }}</span>
            <span class="footer-link disabled">{{ t('footer.imageResize') }}</span>
            <span class="footer-link disabled">{{ t('footer.formatConvert') }}</span>
          </div>
        </div>
      </div>

      <div class="footer-bottom">
        <div class="copyright">
          © {{ currentYear }} AIWMIcon. All rights reserved.
        </div>
        <div class="tech-stack">
          <span class="tech-badge">Vue 3</span>
          <span class="tech-badge">TypeScript</span>
          <span class="tech-badge">Vite</span>
        </div>
      </div>
    </div>
  </footer>
</template>

<style scoped>
.footer {
  background: #1e293b;
  color: #94a3b8;
  margin-top: auto;
}

.footer-container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 48px 24px 24px;
}

.footer-main {
  display: grid;
  grid-template-columns: 1.5fr 1fr;
  gap: 48px;
  padding-bottom: 32px;
  border-bottom: 1px solid #334155;
}

.footer-brand {
  max-width: 320px;
}

.brand-info {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 12px;
}

.brand-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  background: linear-gradient(135deg, #3b82f6 0%, #6366f1 100%);
  border-radius: 8px;
  color: white;
}

.brand-name {
  font-size: 18px;
  font-weight: 700;
  color: white;
}

.brand-desc {
  font-size: 14px;
  line-height: 1.6;
  margin: 0 0 12px 0;
}

.official-site {
  font-size: 13px;
  color: #3b82f6;
  text-decoration: none;
}

.official-site:hover {
  text-decoration: underline;
}

.footer-links {
  display: flex;
  gap: 48px;
}

.link-group {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.link-title {
  font-size: 14px;
  font-weight: 600;
  color: white;
  margin: 0 0 4px 0;
}

.footer-link {
  font-size: 14px;
  color: #94a3b8;
  text-decoration: none;
  transition: color 0.2s ease;
}

.footer-link:hover:not(.disabled) {
  color: white;
}

.footer-link.disabled {
  opacity: 0.5;
  cursor: default;
}

.footer-bottom {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-top: 24px;
}

.copyright {
  font-size: 13px;
}

.tech-stack {
  display: flex;
  gap: 8px;
}

.tech-badge {
  font-size: 11px;
  font-weight: 500;
  color: #64748b;
  background: #334155;
  padding: 4px 8px;
  border-radius: 4px;
}

@media (max-width: 768px) {
  .footer-main {
    grid-template-columns: 1fr;
    gap: 32px;
  }

  .footer-links {
    flex-direction: column;
    gap: 24px;
  }

  .footer-bottom {
    flex-direction: column;
    gap: 16px;
    text-align: center;
  }
}
</style>
