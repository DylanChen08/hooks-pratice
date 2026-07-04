<script setup lang="ts">
import { useTourGuide } from "@enterprise-hooks/guide";

const tour = useTourGuide({
  id: "demo-tour-v1",
  steps: [
    { id: "nav", title: "导航", content: "左侧集中入口适合后台高频切换。" },
    { id: "dashboard", title: "看板", content: "缓存与全局状态用于减少重复请求。" },
    { id: "permission", title: "权限", content: "RBAC 与 ABAC 可以组合控制按钮和页面。" }
  ]
});
</script>

<template>
  <section class="panel">
    <h1>用户引导</h1>
    <p class="muted">演示 useGuide / useStepGuide / useTourGuide 的首次进入与跨页面缓存。</p>
    <button @click="tour.start(true)">重新开始</button>
  </section>
  <section v-if="tour.active.value" class="panel">
    <h2>{{ tour.current.value.title }}</h2>
    <p>{{ tour.current.value.content }}</p>
    <div class="row">
      <button class="secondary" @click="tour.prev()">上一步</button>
      <button @click="tour.next()">下一步</button>
      <button class="secondary" @click="tour.finish()">跳过</button>
    </div>
  </section>
  <section v-else class="panel">
    <p>当前引导已完成。</p>
  </section>
</template>
