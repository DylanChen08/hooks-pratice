<script setup lang="ts">
import { ref } from "vue";
import { useDebounceEffect, useRequest } from "@enterprise-hooks/request";

const keyword = ref("");
const searchResult = ref("等待输入");

useDebounceEffect(
  keyword,
  (value) => {
    searchResult.value = value ? `已校验关键字：${value}` : "等待输入";
  },
  350
);

const submit = useRequest(
  async (_signal, payload: { keyword: string }) => {
    await new Promise((resolve) => setTimeout(resolve, 500));
    return { id: Date.now(), ...payload };
  },
  { retry: 2, concurrency: "switch" }
);
</script>

<template>
  <section class="panel">
    <h1>表单页</h1>
    <p class="muted">演示 useDebounceEffect、useRequest retry、switch 并发策略。</p>
    <div class="row">
      <input v-model="keyword" placeholder="输入关键字" />
      <button @click="submit.run({ keyword })">提交</button>
      <button class="secondary" @click="submit.cancel()">取消</button>
    </div>
    <p>{{ searchResult }}</p>
    <p>提交状态：{{ submit.status.value }}</p>
    <pre v-if="submit.data.value">{{ submit.data.value }}</pre>
  </section>
</template>
