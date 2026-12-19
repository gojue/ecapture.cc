<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{ locale: 'en' | 'zh' }>()
const videos = {
  zh: { url: 'https://player.mux.com/dHE9dbmwip5gDDBoby7DRi00tw00WrkoijpdRsYsMQ011c', duration: '10:00' },
  en: { url: 'https://player.mux.com/02vnfrrpJRxnPt4QHn4wKwIHPLZ00xYsHdd6ESRCBmaiA', duration: '10:00' },
}
const video = computed(() => videos[props.locale])
const title = computed(() => props.locale === 'zh' ? 'Android HTTPS 抓包演示' : 'Android HTTPS demo')
</script>

<template>
  <section id="demo" class="home-demo" aria-labelledby="demo-title">
    <header>
      <h2 id="demo-title">{{ title }}</h2>
      <span>{{ video.duration }}</span>
    </header>
    <iframe
      :src="video.url"
      :title="title"
      loading="lazy"
      allow="accelerometer; gyroscope; autoplay; encrypted-media; picture-in-picture;"
      allowfullscreen
    ></iframe>
  </section>
</template>

<style scoped>
.home-demo {
  padding-bottom: 44px;
  scroll-margin-top: 100px;
}
header {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: baseline;
  gap: 8px 16px;
  margin-bottom: 20px;
}
h2 {
  margin: 0;
  color: var(--ec-ink);
  font-size: clamp(24px, 3vw, 34px);
  font-weight: 700;
  line-height: 1.25;
  letter-spacing: -.035em;
}
header span { color: var(--ec-muted); font: 13px var(--vt-font-family-mono); }
iframe {
  display: block;
  width: 100%;
  aspect-ratio: 16 / 9;
  border: 0;
  border-radius: 8px;
  background: var(--ec-surface);
}
@media (max-width: 760px) {
  .home-demo { padding-bottom: 32px; }
  header { margin-bottom: 16px; }
}
</style>
