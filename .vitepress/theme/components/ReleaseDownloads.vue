<script setup lang="ts">
import { computed, ref, nextTick, onMounted, onUnmounted } from 'vue'
import { useData } from 'vitepress'
import { marked } from 'marked'
import { sanitizeUrl } from '@braintree/sanitize-url'
import { loadReleases, type Release, type ReleaseProduct } from '../../githubReleases'
import { isChinesePath } from './localePath'
import ReleasePackagePicker from './ReleasePackagePicker.vue'

const props = withDefaults(defineProps<{ product?: ReleaseProduct }>(), { product: 'ecapture' })
const releasePage = computed(() => `https://github.com/gojue/${props.product}/releases`)
const { page } = useData()
const zh = computed(() => isChinesePath('/' + page.value.relativePath))
const releases = ref<Release[]>([])
const loading = ref(true)
const releaseId = (tag: string) => 'release-' + tag.replace(/[^a-zA-Z0-9_-]/g, '-')
const date = (value: string) => new Date(value).toLocaleDateString(zh.value ? 'zh-CN' : 'en-US')
const escapeHtml = (text: string) => text.replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]!))
const renderer = new marked.Renderer()
// Marked can group the opening details tag and the entire summary in one HTML token.
// Escape remote HTML, then restore only the native disclosure markup.
renderer.html = ({ text }) => escapeHtml(text).replace(/&lt;(\/?(?:details|summary)|details open)&gt;/gi, '<$1>')
renderer.link = function ({ href, tokens }) {
  const safe = sanitizeUrl(href)
  const text = this.parser.parseInline(tokens)
  return /^https?:\/\//.test(safe) ? `<a href="${escapeHtml(safe)}" rel="noopener noreferrer">${text}</a>` : text
}
const versions = computed(() => releases.value.map(release => ({
  ...release,
  url: `${releasePage.value}/tag/${encodeURIComponent(release.tag_name)}`,
  notes: marked.parse(release.body, { renderer, async: false }),
})))
let controller: AbortController | undefined
async function reloadReleases() {
  controller?.abort()
  const request = new AbortController()
  controller = request
  loading.value = true
  const data = await loadReleases(zh.value, request.signal, props.product)
  if (request.signal.aborted) return
  releases.value = data
  loading.value = false
  await nextTick()
  // A stale release hash can disappear when CDN and GitHub snapshots differ.
  const hash = window.location.hash
  if (/^#(?:latest|release-notes|downloads|history|release-[a-zA-Z0-9_-]+|desktop-packages|web-packages|linux-packages|android-packages|checksums|other-assets)$/.test(hash) && !document.getElementById(hash.slice(1))) {
    history.replaceState(history.state, '', location.pathname + location.search)
    window.scrollTo(0, 0)
  }
}
onMounted(reloadReleases)
onUnmounted(() => controller?.abort())
</script>

<template>
  <div class="releases-container" :aria-busy="loading">
    <p v-if="loading" role="status">{{ zh ? '加载版本数据中…' : 'Loading releases…' }}</p>
    <div v-else-if="!versions.length" class="release-fallback" role="status">
      <p>{{ zh ? '暂时无法加载版本信息。请重试，或从 GitHub 发行页下载。' : 'Release information is temporarily unavailable. Retry or download from GitHub Releases.' }}</p>
      <button class="ec-button" type="button" @click="reloadReleases">{{ zh ? '重试加载' : 'Retry' }}</button>
      <a class="ec-button primary" :href="releasePage">{{ zh ? '前往 GitHub 发行页' : 'GitHub Releases' }} ↗</a>
    </div>
    <template v-else v-for="(release, index) in versions" :key="release.id">
      <h2 v-if="index === 1" id="history" data-ec-outline tabindex="-1">{{ zh ? '历史版本' : 'Previous versions' }}</h2>
      <component :is="index === 0 ? 'section' : 'details'" :class="{ 'previous-release': index > 0 }">
        <div v-if="index === 0" class="latest-heading">
          <h2 id="latest" data-ec-outline tabindex="-1">{{ zh ? '最新版本' : 'Latest version' }} · {{ release.tag_name }}</h2>
          <div class="release-meta">
            <time :datetime="release.published_at">{{ date(release.published_at) }}</time>
            <a :href="release.url">{{ zh ? '官方发布页' : 'Official release' }} ↗</a>
          </div>
        </div>
        <template v-else>
          <summary>
            <h3 :id="releaseId(release.tag_name)" data-ec-outline tabindex="-1">{{ release.tag_name }}</h3>
            <time :datetime="release.published_at">{{ date(release.published_at) }}</time>
          </summary>
          <a class="release-meta" :href="release.url">{{ zh ? '官方发布页' : 'Official release' }} ↗</a>
        </template>
        <ReleasePackagePicker :assets="release.assets" :product="product" :zh="zh" :latest="index === 0" />
        <details v-if="release.notes" class="release-notes">
          <summary>
            <h3 v-if="index === 0" id="release-notes" data-ec-outline tabindex="-1">{{ zh ? '版本变更（原文）' : 'Release notes' }}</h3>
            <span v-else>{{ zh ? '版本变更（原文）' : 'Release notes' }}</span>
          </summary>
          <div class="markdown-body" v-html="release.notes"></div>
        </details>
      </component>
    </template>
  </div>
</template>

<style scoped>
.latest-heading, .release-meta { display:flex; align-items:baseline; flex-wrap:wrap; gap:4px 16px; }
.latest-heading { justify-content:space-between; }
.latest-heading h2 { margin:0; padding:0; border:0; font-size:18px; }
.release-meta { color:var(--ec-muted); font-size:13px; }
.previous-release > summary > h3, .release-notes > summary > h3 { display:inline; margin:0; border:0; font-size:inherit; }
.previous-release > summary > h3 { margin-right:16px; font-size:18px; }
.previous-release > summary > time { color:var(--ec-muted); font-size:13px; }
.markdown-body { overflow-wrap:anywhere; }
.markdown-body :deep(h1), .markdown-body :deep(h2) { margin:24px 0 16px; padding:0; border:0; font-size:20px; line-height:1.5; }
</style>
