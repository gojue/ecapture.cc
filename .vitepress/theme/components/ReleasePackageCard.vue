<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, useId } from 'vue'
import { browserDownloadPlatform, minimumLinuxKernel, type ReleasePackage } from '../../downloads'
import DownloadAssets from './DownloadAssets.vue'

const props = defineProps<{
  edition: ReleasePackage['edition']
  packages: ReleasePackage[]
  zh: boolean
  latest?: boolean
}>()

const titles = {
  collector: ['Download eCapture', '下载 eCapture'],
  desktop: ['eCaptureQ Desktop', 'eCaptureQ 桌面版'],
  web: ['eCaptureQ Web', 'eCaptureQ Web 版'],
}
const descriptions = {
  collector: ['Choose a package for the device running the collector.', '为运行采集器的设备选择安装包。'],
  desktop: ['Choose a package for the computer running the desktop app.', '为使用桌面应用的电脑选择安装包。'],
  web: ['Choose a package for the host running the web server.', '为部署 Web 服务的主机选择安装包。'],
}

const instanceId = useId()
const catalogAnchor = { collector: 'downloads', desktop: 'desktop-packages', web: 'web-packages' }
const headingId = computed(() => props.latest ? catalogAnchor[props.edition] : instanceId + '-title')
const platforms = computed(() => [...new Set(props.packages.map(pkg => pkg.platform))])
const chosenPlatform = ref<ReleasePackage['platform']>()
const platform = computed({
  get: () => platforms.value.find(os => os === chosenPlatform.value) ?? platforms.value[0],
  set: (value: ReleasePackage['platform']) => { chosenPlatform.value = value },
})
const platformPackages = computed(() => props.packages.filter(pkg => pkg.platform === platform.value))
const architectures = computed(() => [...new Set(platformPackages.value.map(pkg => pkg.arch))])
const chosenArch = ref<ReleasePackage['arch']>()
const arch = computed({
  get: () => architectures.value.find(cpu => cpu === chosenArch.value) ?? architectures.value[0],
  set: (value: ReleasePackage['arch']) => { chosenArch.value = value },
})
const kernel = computed(() => props.edition === 'collector' && platform.value === 'Linux' ? minimumLinuxKernel(arch.value) : undefined)
const matches = computed(() => platformPackages.value.filter(pkg => pkg.arch === arch.value).map(pkg => pkg.asset))
const expanded = ref(false)

function platformAnchor(os: ReleasePackage['platform']) {
  if (props.latest && props.edition === 'collector') return os.toLowerCase() + '-packages'
}

// Existing links can address a collector platform before the release API responds.
function restorePlatform() {
  const anchor = location.hash.slice(1)
  const target = platforms.value.find(os => platformAnchor(os) === anchor)
  if (!target) return
  platform.value = target
  document.getElementById(anchor)?.scrollIntoView({ block: 'start' })
}
onMounted(() => {
  chosenPlatform.value = browserDownloadPlatform(navigator)
  if (props.latest && props.edition === 'collector') {
    restorePlatform()
    window.addEventListener('hashchange', restorePlatform)
  }
})
onUnmounted(() => window.removeEventListener('hashchange', restorePlatform))
</script>

<template>
  <section class="package-card" :aria-labelledby="headingId">
    <component :is="latest ? 'h3' : 'h4'" :id="headingId" :data-ec-outline="latest ? '' : undefined" tabindex="-1" class="card-title">
      {{ titles[edition][zh ? 1 : 0] }}
    </component>
    <template v-if="packages.length">
      <p class="card-description">{{ descriptions[edition][zh ? 1 : 0] }}</p>
      <div class="platform-options" role="radiogroup" :aria-label="zh ? '操作系统' : 'Operating system'">
        <label v-for="os in platforms" :id="platformAnchor(os)" :key="os" class="platform-option">
          <input v-model="platform" type="radio" :name="instanceId + '-platform'" :value="os">
          <span>{{ os }}</span>
        </label>
      </div>
      <label class="architecture-field">
        <span>{{ zh ? '架构' : 'Architecture' }}</span>
        <select v-model="arch">
          <option v-for="value in architectures" :key="value" :value="value">{{ value }}</option>
        </select>
      </label>
      <p v-if="kernel" class="kernel-note">{{ zh ? '最低内核' : 'Minimum kernel' }} {{ kernel }}</p>
      <button type="button" class="ec-button primary package-action" :aria-expanded="expanded" :aria-controls="instanceId + '-files'" @click="expanded = !expanded">
        {{ expanded ? (zh ? '收起下载包' : 'Hide packages') : (zh ? '查看下载包' : 'View packages') }}
      </button>
      <div :id="instanceId + '-files'" v-show="expanded" class="package-files">
        <DownloadAssets :assets="matches" />
      </div>
    </template>
    <p v-else class="card-description">
      {{ zh ? '此版本未发布对应的安装包。' : 'This release has no packages for this edition.' }}
    </p>
  </section>
</template>

<style scoped>
.package-card {
  min-width: 0;
  padding: clamp(18px, 4vw, 32px);
  border: 1px solid var(--ec-border);
  border-radius: 8px;
  background: var(--ec-surface-raised);
}
.package-card .card-title {
  margin: 0;
  padding: 0;
  color: var(--ec-ink);
  font-size: clamp(21px, 3vw, 30px);
  line-height: 1.25;
  font-weight: 700;
  letter-spacing: -.025em;
}
.package-card .card-description,
.package-card .kernel-note {
  margin: 8px 0 0;
  color: var(--ec-text);
  font-size: 15px;
  line-height: 1.6;
}
.platform-options {
  display: flex;
  gap: 3px;
  margin: 22px 0 18px;
  padding: 3px;
  border-radius: 6px;
  background: var(--ec-surface);
}
.platform-option {
  position: relative;
  flex: 1 1 0;
  min-width: 0;
  scroll-margin-top: calc(var(--vt-nav-height) + 24px);
  cursor: pointer;
}
.platform-option input {
  position: absolute;
  width: 1px;
  height: 1px;
  opacity: 0;
}
.platform-option span {
  display: grid;
  place-items: center;
  min-height: 42px;
  border-radius: 4px;
  color: var(--ec-text);
  font-size: 15px;
  font-weight: 600;
}
.platform-option:hover span { color: var(--ec-ink); }
.platform-option input:checked + span { background: var(--ec-yellow); color: #202326; }
.platform-option input:focus-visible + span { outline: 2px solid var(--ec-accent); outline-offset: 2px; }
.architecture-field { display: flex; align-items: center; gap: 16px; color: var(--ec-ink); font-size: 15px; font-weight: 600; }
.architecture-field select {
  flex: 1;
  min-width: 0;
  min-height: 44px;
  padding: 8px 12px;
  border: 1px solid var(--ec-wire);
  border-radius: 5px;
  appearance: auto;
  background: var(--ec-surface-raised);
  color: var(--ec-ink);
  font: inherit;
  font-weight: 400;
  cursor: pointer;
}
.package-card .kernel-note { margin-top: 10px; color: var(--ec-muted); font-size: 14px; }
.package-action { width: 100%; margin-top: 22px; }
.package-files :deep(.download-assets) { margin-bottom: 0; }
</style>
