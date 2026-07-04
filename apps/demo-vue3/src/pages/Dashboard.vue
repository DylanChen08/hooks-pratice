<script setup lang="ts">
import { computed } from "vue";
import { useLocalStorageState, useMemoryCache } from "@enterprise-hooks/cache";
import { useGlobalState } from "@enterprise-hooks/state";
import { useEventBus } from "@enterprise-hooks/core";

const visits = useLocalStorageState("dashboard-visits", 0, 24 * 60 * 60 * 1000);
visits.value += 1;

const selectedTenant = useGlobalState("tenant", "华东事业部");
const metrics = useMemoryCache("dashboard-metrics", { users: 1280, conversion: "18.6%", tickets: 42 }, { ttl: 60_000 });
const bus = useEventBus<{ "tenant:changed": string }>();

function switchTenant(value: string) {
  selectedTenant.value = value;
  bus.emit("tenant:changed", value);
}

const title = computed(() => `${selectedTenant.value} 数据看板`);
</script>

<template>
  <section class="panel">
    <h1>{{ title }}</h1>
    <p class="muted">演示 useLocalStorageState、useMemoryCache、useGlobalState、useEventBus。</p>
    <div class="row">
      <button class="secondary" @click="switchTenant('华东事业部')">华东</button>
      <button class="secondary" @click="switchTenant('华南事业部')">华南</button>
      <span>访问次数：{{ visits }}</span>
    </div>
  </section>
  <section class="grid">
    <div class="panel">
      <h2>{{ metrics.state.value.users }}</h2>
      <p>活跃用户</p>
    </div>
    <div class="panel">
      <h2>{{ metrics.state.value.conversion }}</h2>
      <p>转化率</p>
    </div>
    <div class="panel">
      <h2>{{ metrics.state.value.tickets }}</h2>
      <p>待处理工单</p>
    </div>
  </section>
</template>
