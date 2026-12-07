<script setup lang="ts">
import { computed, nextTick, ref } from 'vue'
import { withBase } from 'vitepress'
import { captures } from './showcaseCaptures'

const props = defineProps<{ locale: 'en' | 'zh' }>()
const zh = computed(() => props.locale === 'zh')
const scenes = [
  { id: 'tls', en: 'Read plaintext', zh: '实时看明文' },
  { id: 'packets', en: 'Analyze packets', zh: '分析抓包' },
  { id: 'keys', en: 'Export session keys', zh: '导出密钥' },
] as const
type Scene = typeof scenes[number]['id']
const packetCases = [
  { id: 'http2', label: 'Git · HTTP/2' },
  { id: 'http3', label: 'curl · HTTP/3' },
] as const

const scene = ref<Scene>('tls')
const packet = ref<typeof packetCases[number]['id']>('http2')
const capture = computed(() => captures[scene.value === 'packets' ? packet.value : scene.value])
const caption = computed(() => capture.value[props.locale])
const tabs = ref<HTMLElement>()
const replay = ref<HTMLButtonElement>()
const back = ref<HTMLButtonElement>()
const video = ref<HTMLVideoElement>()
const showPlayer = ref(false)

const focusStyle = computed(() => {
  const { width, height, region } = capture.value
  return {
    left: `${100 * region.x / width}%`,
    top: `${100 * region.y / height}%`,
    width: `${100 * region.width / width}%`,
    height: `${100 * region.height / height}%`,
  }
})
const zoomStyle = computed(() => {
  const { width, region } = capture.value
  return {
    width: `${100 * width / region.width}%`,
    left: `${-100 * region.x / region.width}%`,
    top: `${-100 * region.y / region.height}%`,
  }
})

function selectScene(id: Scene) {
  video.value?.pause()
  showPlayer.value = false
  scene.value = id
}

function navigateTabs(event: KeyboardEvent, index: number) {
  const count = scenes.length
  const positions: Record<string, number> = {
    ArrowRight: (index + 1) % count,
    ArrowLeft: (index + count - 1) % count,
    Home: 0,
    End: count - 1,
  }
  const position = positions[event.key]
  if (position === undefined) return
  event.preventDefault()
  selectScene(scenes[position].id)
  tabs.value?.querySelectorAll('button')[position]?.focus()
}

async function openPlayer() {
  showPlayer.value = true
  await nextTick()
  back.value?.focus({ preventScroll: true })
  // Browsers that require a second gesture still offer native playback controls.
  video.value?.play().catch(() => {})
}

async function closePlayer() {
  video.value?.pause()
  showPlayer.value = false
  await nextTick()
  replay.value?.focus({ preventScroll: true })
}
</script>

<template>
  <section id="showcase" class="capture-showcase" aria-labelledby="showcase-title">
    <header class="showcase-header">
      <h2 id="showcase-title">{{ zh ? '看一次真实捕获' : 'See a real capture' }}</h2>
    </header>
    <div ref="tabs" class="scene-tabs" role="tablist" :aria-label="zh ? '演示场景' : 'Capture scenarios'">
      <button v-for="(item, index) in scenes" :id="`capture-tab-${item.id}`" :key="item.id" type="button"
        role="tab" aria-controls="capture-showcase" :aria-selected="scene === item.id"
        :tabindex="scene === item.id ? 0 : -1" @click="selectScene(item.id)" @keydown="navigateTabs($event, index)">
        {{ item[locale] }}
      </button>
    </div>
    <div id="capture-showcase" role="tabpanel" :aria-labelledby="`capture-tab-${scene}`">
      <div v-if="scene === 'packets'" class="case-picker" role="group" :aria-label="zh ? '抓包案例' : 'Packet captures'">
        <button v-for="item in packetCases" :key="item.id" type="button" :aria-pressed="packet === item.id" @click="packet = item.id">
          {{ item.label }}
        </button>
      </div>
      <div v-if="showPlayer && capture.recording" class="player" @keydown.esc="closePlayer">
        <div class="player-bar">
          <a :href="withBase(capture.recording.original)" target="_blank" rel="noopener noreferrer">
            {{ zh ? '查看完整录屏' : 'View full recording' }} <span aria-hidden="true">↗</span>
          </a>
          <button ref="back" class="back" type="button" @click="closePlayer">{{ zh ? '返回截图' : 'Back to screenshot' }}</button>
        </div>
        <video ref="video" controls playsinline :src="withBase(capture.recording.clip)" :poster="withBase(capture.image)"
          :width="capture.width" :height="capture.height" :aria-label="caption.title">
          <a :href="withBase(capture.recording.original)">{{ zh ? '查看完整录屏' : 'View full recording' }}</a>
        </video>
      </div>
      <div v-else class="workbench">
        <a class="source-pane" :href="withBase(capture.image)" target="_blank" rel="noopener noreferrer"
          :aria-label="`${zh ? '查看原图' : 'View full image'} · ${caption.title}`">
          <figure>
            <div class="source-frame">
              <img class="source-shot" :src="withBase(capture.image)" :width="capture.width" :height="capture.height"
                :alt="caption.source" loading="lazy" decoding="async">
              <span class="focus-box" :style="focusStyle" aria-hidden="true"></span>
            </div>
            <figcaption class="source-label">
              <span>{{ caption.source }}</span>
              <span class="original-link">{{ zh ? '查看原图' : 'View full image' }} <span aria-hidden="true">↗</span></span>
            </figcaption>
          </figure>
        </a>
        <div class="detail-pane" aria-live="polite">
          <div class="detail-tag"><span aria-hidden="true"></span>{{ zh ? '框内局部放大' : 'Highlighted detail' }}</div>
          <h3>{{ caption.title }}</h3>
          <div class="detail-mat" :style="{ maxWidth: `${capture.region.width * 1.25}px` }">
            <div class="detail-viewport" :style="{ aspectRatio: `${capture.region.width} / ${capture.region.height}` }">
              <img class="detail-shot" :src="withBase(capture.image)" :style="zoomStyle" :alt="caption.detailAlt" loading="lazy" decoding="async">
            </div>
          </div>
          <p class="explanation">{{ caption.description }}</p>
          <button v-if="capture.recording" ref="replay" type="button" class="replay" @click="openPlayer">
            <span aria-hidden="true">▷</span> {{ zh ? '回放录屏片段' : 'Replay clip' }}
          </button>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped src="./CaptureShowcase.css"></style>
