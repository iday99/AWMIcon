<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { t, dict, locale } from '../i18n'

interface OwnershipPayload {
  product: string
  productUrl: string
  author: string
  organization?: string
  repo?: string
  license?: string
  version: string
  commit: string
  branch?: string
  buildTime: string
  buildId: string
  environment: string
}

interface OwnershipData {
  payload: OwnershipPayload
  signature: string
  algorithm: string
  publicKeyFingerprint?: string
}

const ownership = ref<OwnershipData | null>(null)
const loading = ref(true)
const error = ref('')

onMounted(async () => {
  // file:// 直开时 fetch 本地 JSON 会被 CORS 拦截，
  // 优先读构建时内联的全局数据（script 标签不受此限制）
  const inline = (window as unknown as { __OWNERSHIP_DATA__?: OwnershipData }).__OWNERSHIP_DATA__
  if (inline) {
    ownership.value = inline
    loading.value = false
    return
  }
  try {
    const response = await fetch('./ownership.json')
    if (!response.ok) {
      throw new Error('Ownership file not found')
    }
    ownership.value = await response.json()
  } catch (e) {
    error.value = t('about.error')
  } finally {
    loading.value = false
  }
})

function formatDate(isoString: string): string {
  try {
    return new Date(isoString).toLocaleString(locale.value === 'zh' ? 'zh-CN' : 'en-US', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    })
  } catch {
    return isoString
  }
}

function truncateCommit(commit: string): string {
  if (commit.length > 8) return commit.slice(0, 8)
  return commit
}

function truncateSignature(sig: string): string {
  if (sig.length <= 32) return sig
  return `${sig.slice(0, 16)}...${sig.slice(-16)}`
}

// GEO 友好的问答与关键事实统一来自 i18n 字典（dict.faqs / dict.facts），
// 与运行时重写的 FAQPage JSON-LD 始终保持一致。
</script>

<template>
  <div class="ownership-page">
    <div class="ownership-card">
      <div class="card-header">
        <div class="brand">
          <span class="brand-icon">
            <svg viewBox="0 0 24 24" fill="currentColor" width="32" height="32">
              <path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-2 10h-4v4h-2v-4H7v-2h4V7h2v4h4v2z"/>
            </svg>
          </span>
          <h1 class="product-name">{{ ownership?.payload?.product || 'AIWMIcon' }}</h1>
        </div>
        <a v-if="ownership?.payload?.productUrl" :href="ownership.payload.productUrl" class="product-url" target="_blank">
          {{ ownership.payload.productUrl }}
        </a>
      </div>

      <!-- GEO 友好内容：结论先行 + 关键事实 + 问答，便于生成式引擎抓取引用 -->
      <section class="intro-section about" aria-labelledby="about-title">
        <h2 id="about-title" class="section-title">{{ t('about.title') }}</h2>
        <p class="lead-answer">{{ t('about.lead') }}</p>
        <ul class="fact-list">
          <li v-for="(fact, i) in dict.facts" :key="i">{{ fact }}</li>
        </ul>
      </section>

      <section class="intro-section faq" aria-labelledby="faq-title">
        <h2 id="faq-title" class="section-title">{{ t('about.faqTitle') }}</h2>
        <div v-for="(faq, i) in dict.faqs" :key="i" class="faq-item">
          <h3 class="faq-q">{{ faq.q }}</h3>
          <p class="faq-a">{{ faq.a }}</p>
        </div>
      </section>

      <div v-if="loading" class="loading">{{ t('about.loading') }}</div>
      <div v-else-if="error" class="error">{{ error }}</div>

      <template v-else-if="ownership">
        <section class="info-section">
          <h2 class="section-title">{{ t('about.buildInfo') }}</h2>
          <div class="info-grid">
            <div class="info-item">
              <span class="info-label">{{ t('about.version') }}</span>
              <span class="info-value">{{ ownership.payload.version }}</span>
            </div>
            <div class="info-item">
              <span class="info-label">{{ t('about.commit') }}</span>
              <span class="info-value">{{ truncateCommit(ownership.payload.commit) }}</span>
            </div>
            <div class="info-item">
              <span class="info-label">{{ t('about.branch') }}</span>
              <span class="info-value">{{ ownership.payload.branch || '-' }}</span>
            </div>
            <div class="info-item">
              <span class="info-label">{{ t('about.buildId') }}</span>
              <span class="info-value">{{ ownership.payload.buildId }}</span>
            </div>
            <div class="info-item">
              <span class="info-label">{{ t('about.buildTime') }}</span>
              <span class="info-value">{{ formatDate(ownership.payload.buildTime) }}</span>
            </div>
            <div class="info-item">
              <span class="info-label">{{ t('about.environment') }}</span>
              <span class="info-value">{{ ownership.payload.environment }}</span>
            </div>
          </div>
        </section>

        <section class="info-section">
          <h2 class="section-title">{{ t('about.appInfo') }}</h2>
          <div class="info-grid">
            <div class="info-item">
              <span class="info-label">{{ t('about.author') }}</span>
              <span class="info-value">{{ ownership.payload.author }}</span>
            </div>
            <div class="info-item" v-if="ownership.payload.organization">
              <span class="info-label">{{ t('about.organization') }}</span>
              <span class="info-value">{{ ownership.payload.organization }}</span>
            </div>
            <div class="info-item" v-if="ownership.payload.repo">
              <span class="info-label">{{ t('about.repo') }}</span>
              <a :href="ownership.payload.repo" class="info-link" target="_blank">{{ ownership.payload.repo }}</a>
            </div>
            <div class="info-item" v-if="ownership.payload.license">
              <span class="info-label">{{ t('about.license') }}</span>
              <span class="info-value">{{ ownership.payload.license }}</span>
            </div>
          </div>
        </section>

        <section class="info-section">
          <h2 class="section-title">{{ t('about.signature') }}</h2>
          <div class="info-grid">
            <div class="info-item">
              <span class="info-label">{{ t('about.algorithm') }}</span>
              <span class="info-value">{{ ownership.algorithm }}</span>
            </div>
            <div class="info-item" v-if="ownership.publicKeyFingerprint">
              <span class="info-label">{{ t('about.publicKey') }}</span>
              <span class="info-value fingerprint">{{ ownership.publicKeyFingerprint }}</span>
            </div>
            <div class="info-item full-width">
              <span class="info-label">{{ t('about.signValue') }}</span>
              <code class="signature">{{ truncateSignature(ownership.signature) }}</code>
            </div>
          </div>
        </section>
      </template>

      <div class="footer">
        <a :href="ownership?.payload?.productUrl || 'https://www.aiwenming.com'" class="footer-link" target="_blank">
          {{ t('about.visitSite') }}
        </a>
        <span class="separator">|</span>
        <router-link to="/" class="footer-link">{{ t('about.backHome') }}</router-link>
      </div>
    </div>
  </div>
</template>

<style scoped>
.ownership-page {
  max-width: 700px;
  margin: 0 auto;
  padding: 40px 24px;
}

.ownership-card {
  background: white;
  border-radius: 16px;
  border: 1px solid #e2e8f0;
  padding: 32px;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.05);
}

.card-header {
  text-align: center;
  margin-bottom: 32px;
  padding-bottom: 24px;
  border-bottom: 1px solid #e2e8f0;
}

.brand {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  margin-bottom: 12px;
}

.brand-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 48px;
  height: 48px;
  background: linear-gradient(135deg, #3b82f6 0%, #6366f1 100%);
  border-radius: 12px;
  color: white;
}

.product-name {
  font-size: 24px;
  font-weight: 700;
  color: #1e293b;
  margin: 0;
}

.product-url {
  font-size: 14px;
  color: #3b82f6;
  text-decoration: none;
}

.product-url:hover {
  text-decoration: underline;
}

.loading,
.error {
  text-align: center;
  padding: 40px;
  color: #64748b;
  font-size: 14px;
}

.error {
  color: #ef4444;
}

.intro-section {
  margin-bottom: 28px;
}

.lead-answer {
  font-size: 15px;
  line-height: 1.75;
  color: #334155;
  margin: 0 0 16px 0;
  padding-left: 14px;
  border-left: 3px solid #3b82f6;
}

.fact-list {
  list-style: disc;
  margin: 0;
  padding-left: 22px;
  color: #475569;
  font-size: 14px;
  line-height: 1.9;
}

.faq-item {
  padding: 14px 0;
  border-bottom: 1px dashed #e2e8f0;
}

.faq-item:last-child {
  border-bottom: none;
}

.faq-q {
  font-size: 14px;
  font-weight: 600;
  color: #1e293b;
  margin: 0 0 6px 0;
}

.faq-a {
  font-size: 14px;
  line-height: 1.75;
  color: #475569;
  margin: 0;
}

.info-section {
  margin-bottom: 24px;
  padding-top: 24px;
  border-top: 1px solid #e2e8f0;
}

.info-section:last-of-type {
  margin-bottom: 32px;
}

.section-title {
  font-size: 14px;
  font-weight: 600;
  color: #475569;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  margin: 0 0 16px 0;
}

.info-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;
}

.info-item {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.info-item.full-width {
  grid-column: 1 / -1;
}

.info-label {
  font-size: 12px;
  font-weight: 500;
  color: #94a3b8;
  text-transform: uppercase;
  letter-spacing: 0.3px;
}

.info-value {
  font-size: 14px;
  color: #1e293b;
  font-family: 'SF Mono', Monaco, monospace;
}

.info-link {
  font-size: 14px;
  color: #3b82f6;
  text-decoration: none;
  word-break: break-all;
}

.info-link:hover {
  text-decoration: underline;
}

.fingerprint {
  font-size: 13px;
  letter-spacing: 1px;
}

.signature {
  display: block;
  font-size: 12px;
  color: #64748b;
  background: #f8fafc;
  padding: 12px;
  border-radius: 8px;
  word-break: break-all;
  line-height: 1.6;
}

.footer {
  text-align: center;
  padding-top: 24px;
  border-top: 1px solid #e2e8f0;
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 12px;
}

.footer-link {
  font-size: 14px;
  color: #3b82f6;
  text-decoration: none;
}

.footer-link:hover {
  text-decoration: underline;
}

.separator {
  color: #e2e8f0;
}

@media (max-width: 480px) {
  .info-grid {
    grid-template-columns: 1fr;
  }
}
</style>
