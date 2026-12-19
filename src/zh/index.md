---
page: true
title: eCapture 旁观者 - 基于 eBPF 的内核级 TLS 明文捕获
titleTemplate: false
description: 无需自定义 CA 证书。支持 Linux x86_64、ARM64、LoongArch64 和 Android x86_64、ARM64。
---

<script setup>
import { onMounted, onUnmounted } from 'vue';
import Home from '@theme/components/HomeZh.vue'
import CaptureShowcase from '@theme/components/CaptureShowcase.vue'
import ProjectOverview from '@theme/components/ProjectOverview.vue'
import EcaptureQIntro from '@theme/components/EcaptureQIntro.vue'
import HomeDemo from '@theme/components/HomeDemo.vue'
import { fetchReleaseTag } from './../../.vitepress/githubReleases'

let releaseRequest
onMounted(() => {
  releaseRequest = new AbortController()
  fetchReleaseTag(releaseRequest.signal)
})
onUnmounted(() => releaseRequest?.abort())
</script>

<Home />
<ProjectOverview locale="zh" />
<div class="ec-home-sections">
  <EcaptureQIntro locale="zh" />
  <HomeDemo locale="zh" />
  <CaptureShowcase locale="zh" />
</div>
