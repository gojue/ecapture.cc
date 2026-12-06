<script setup lang="ts">
import { computed, onMounted } from 'vue'
import { classifyReleaseAssets, type DownloadAsset, type ReleasePackage } from '../../downloads'
import type { ReleaseProduct } from '../../githubReleases'
import DownloadAssets from './DownloadAssets.vue'
import ReleasePackageCard from './ReleasePackageCard.vue'

const props = defineProps<{ product: ReleaseProduct; assets: DownloadAsset[]; zh: boolean; latest?: boolean }>()
const catalog = computed(() => classifyReleaseAssets(props.product, props.assets))
const editions = computed<ReleasePackage['edition'][]>(() => props.product === 'ecaptureQ' ? ['desktop', 'web'] : ['collector'])
const attachments = computed(() => [
  { id: 'checksums', title: props.zh ? '校验文件' : 'Checksums', assets: catalog.value.checksums },
  { id: 'other-assets', title: props.zh ? '其他发布附件' : 'Other release assets', assets: catalog.value.other },
].filter(group => group.assets.length))

onMounted(() => {
  if (props.latest && props.product === 'ecaptureQ' && location.hash === '#downloads') {
    document.getElementById('downloads')?.scrollIntoView({ block: 'start' })
  }
})
</script>

<template>
  <div :id="latest && product === 'ecaptureQ' ? 'downloads' : undefined" class="package-picker">
    <div class="edition-options">
      <ReleasePackageCard
        v-for="edition in editions"
        :key="edition"
        :edition="edition"
        :packages="catalog.packages.filter(pkg => pkg.edition === edition)"
        :zh="zh"
        :latest="latest"
      />
    </div>
    <section v-for="group in attachments" :key="group.id" class="attachments">
      <h4 :id="latest ? group.id : undefined" :data-ec-outline="latest ? '' : undefined" tabindex="-1">{{ group.title }}</h4>
      <DownloadAssets :assets="group.assets" />
    </section>
  </div>
</template>

<style scoped>
.package-picker { display: grid; gap: 16px; margin: 18px 0 26px; scroll-margin-top: calc(var(--vt-nav-height) + 24px); }
.edition-options { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 320px), 1fr)); align-items: start; gap: 16px; }
.attachments h4 { margin: 8px 0 0; }
.attachments :deep(.download-assets) { margin: 4px 0 0; }
</style>
