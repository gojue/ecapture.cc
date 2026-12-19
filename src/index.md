---
page: true
title: eCapture 旁观者 - Kernel-level TLS plaintext capture with eBPF
titleTemplate: false
description: Capture TLS plaintext without a custom CA. Linux x86_64, ARM64 and LoongArch64; Android x86_64 and ARM64.
---

<script setup>
import { onMounted, onUnmounted } from 'vue';
import Home from '@theme/components/Home.vue'
import CaptureShowcase from '@theme/components/CaptureShowcase.vue'
import ProjectOverview from '@theme/components/ProjectOverview.vue'
import EcaptureQIntro from '@theme/components/EcaptureQIntro.vue'
import HomeDemo from '@theme/components/HomeDemo.vue'
import { fetchReleaseTag } from '../.vitepress/githubReleases'

let releaseRequest
onMounted(() => {
  releaseRequest = new AbortController()
  fetchReleaseTag(releaseRequest.signal)
})
onUnmounted(() => releaseRequest?.abort())
</script>

<Home />
<ProjectOverview locale="en" />
<div class="ec-home-sections">
  <EcaptureQIntro locale="en" />
  <HomeDemo locale="en" />
  <CaptureShowcase locale="en" />
</div>
