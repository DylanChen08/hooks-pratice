<script setup lang="ts">
import { computed, reactive, ref } from "vue";

type RequestOptions = {
  method?: string;
  url: string;
  params?: Record<string, unknown>;
};

type CacheItem<T> = {
  value: T;
  expiresAt: number;
};

type UserResponse = {
  url: string;
  params: Record<string, unknown>;
  data: string;
  requestNo: number;
};

type LogType = "request" | "pending" | "cache" | "done" | "info";

const cacheMap = new Map<string, CacheItem<UserResponse>>();
const pendingMap = new Map<string, Promise<UserResponse>>();

const logs = ref<Array<{ id: number; type: LogType; text: string }>>([]);
const ttl = ref(3000);
const loading = ref(false);
const lastResult = ref<UserResponse | null>(null);
const stats = reactive({
  realRequestCount: 0,
  pendingReuseCount: 0,
  cacheHitCount: 0
});

let logId = 0;

const cacheSize = computed(() => cacheMap.size);
const pendingSize = computed(() => pendingMap.size);

function addLog(type: LogType, text: string) {
  logs.value.unshift({ id: ++logId, type, text });
  console.log(`[${type}] ${text}`);
}

function stableStringify(value: unknown): string {
  if (value === null || typeof value !== "object") return JSON.stringify(value);
  if (Array.isArray(value)) return `[${value.map(stableStringify).join(",")}]`;

  const record = value as Record<string, unknown>;
  return `{${Object.keys(record)
    .sort()
    .map((key) => `${JSON.stringify(key)}:${stableStringify(record[key])}`)
    .join(",")}}`;
}

function createStableKey({ method = "GET", url, params = {} }: RequestOptions) {
  return `${method.toUpperCase()} ${url}?${stableStringify(params)}`;
}

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function fakeHttpRequest({ url, params = {} }: RequestOptions): Promise<UserResponse> {
  stats.realRequestCount += 1;
  addLog("request", `真实请求 #${stats.realRequestCount}: ${url} ${stableStringify(params)}`);

  await sleep(800);

  return {
    url,
    params,
    data: `服务端数据 ${new Date().toLocaleTimeString()}`,
    requestNo: stats.realRequestCount
  };
}

async function requestWithCache(options: RequestOptions): Promise<UserResponse> {
  const key = createStableKey(options);
  const cached = cacheMap.get(key);

  if (cached && Date.now() < cached.expiresAt) {
    console.groupCollapsed(`cacheMap hit: ${key}`);
    stats.cacheHitCount += 1;
    addLog("cache", `命中 cacheMap，直接返回缓存: ${key}`);
    console.log("stable key:", key);
    console.log("cacheMap hit:", cached);
    console.log("cacheMap:", cacheMap);
    console.groupEnd();
    return cached.value;
  }

  if (pendingMap.has(key)) {
    stats.pendingReuseCount += 1;
    if (stats.pendingReuseCount <= 5) {
      console.groupCollapsed(`pendingMap reuse #${stats.pendingReuseCount}: ${key}`);
      addLog("pending", `复用 pendingMap 里的 Promise: ${key}`);
      console.log("stable key:", key);
      console.log("pendingMap hit, reuse Promise");
      console.log("pendingMap:", pendingMap);
      console.groupEnd();
    }
    return pendingMap.get(key)!;
  }

  console.groupCollapsed(`new request: ${key}`);
  console.log("1. stable key:", key);
  console.log("cacheMap before:", cacheMap);
  console.log("pendingMap before:", pendingMap);
  addLog("request", `cacheMap / pendingMap 都没有，新建请求: ${key}`);

  const task = fakeHttpRequest(options)
    .then((value) => {
      cacheMap.set(key, {
        value,
        expiresAt: Date.now() + ttl.value
      });
      addLog("cache", `请求完成，写入 cacheMap，TTL=${ttl.value}ms`);
      console.log("4. write cacheMap:", cacheMap.get(key));
      return value;
    })
    .finally(() => {
      pendingMap.delete(key);
      addLog("done", `finally 删除 pendingMap: ${key}`);
      console.log("5. pendingMap deleted");
      console.log("cacheMap after:", cacheMap);
      console.log("pendingMap after:", pendingMap);
      console.groupEnd();
    });

  pendingMap.set(key, task);
  console.log("3. create Promise and save into pendingMap");
  return task;
}

async function runSameKeyConcurrent() {
  loading.value = true;
  stats.pendingReuseCount = 0;
  addLog("info", "开始：1000 个组件同时请求同一个 key");

  try {
    const requests = Array.from({ length: 1000 }, () =>
      requestWithCache({
        method: "GET",
        url: "/api/user",
        params: { id: 1, tab: "profile" }
      })
    );
    const results = await Promise.all(requests);
    lastResult.value = results[0];
    addLog("done", `完成：999 个请求复用 Promise，真实请求次数=${stats.realRequestCount}`);
    console.table({
      sameResultObject: results.every((item) => item === results[0]),
      pendingReuseCount: stats.pendingReuseCount,
      realRequestCount: stats.realRequestCount
    });
  } finally {
    loading.value = false;
  }
}

async function runSameKeyAgain() {
  loading.value = true;
  addLog("info", "开始：TTL 内再次请求同一个 key");
  try {
    lastResult.value = await requestWithCache({
      method: "GET",
      url: "/api/user",
      params: { tab: "profile", id: 1 }
    });
  } finally {
    loading.value = false;
  }
}

async function runDifferentKey() {
  loading.value = true;
  addLog("info", "开始：请求不同 key，id 从 1 改成 2");
  try {
    lastResult.value = await requestWithCache({
      method: "GET",
      url: "/api/user",
      params: { id: 2, tab: "profile" }
    });
  } finally {
    loading.value = false;
  }
}

async function waitAndRunFirstKey() {
  loading.value = true;
  addLog("info", `等待 ${ttl.value + 200}ms，让缓存过期`);
  try {
    await sleep(ttl.value + 200);
    lastResult.value = await requestWithCache({
      method: "GET",
      url: "/api/user",
      params: { id: 1, tab: "profile" }
    });
  } finally {
    loading.value = false;
  }
}

function resetDemo() {
  cacheMap.clear();
  pendingMap.clear();
  logs.value = [];
  lastResult.value = null;
  stats.realRequestCount = 0;
  stats.pendingReuseCount = 0;
  stats.cacheHitCount = 0;
  addLog("info", "已重置 cacheMap / pendingMap / 统计数据");
  console.clear();
}
</script>

<template>
  <section class="panel request-demo">
    <div class="page-heading">
      <div>
        <h1>请求缓存与并发去重</h1>
        <p class="muted">打开 Chrome DevTools Console，再点击按钮观察两张 Map 的变化。</p>
      </div>
      <button class="secondary" type="button" @click="resetDemo">重置</button>
    </div>

    <div class="metric-grid">
      <div class="metric">
        <span>真实请求</span>
        <strong>{{ stats.realRequestCount }}</strong>
      </div>
      <div class="metric">
        <span>Promise 复用</span>
        <strong>{{ stats.pendingReuseCount }}</strong>
      </div>
      <div class="metric">
        <span>缓存命中</span>
        <strong>{{ stats.cacheHitCount }}</strong>
      </div>
      <div class="metric">
        <span>Map 大小</span>
        <strong>{{ cacheSize }} / {{ pendingSize }}</strong>
      </div>
    </div>

    <div class="controls">
      <button type="button" :disabled="loading" @click="runSameKeyConcurrent">
        1000 个组件同时请求同一 key
      </button>
      <button class="secondary" type="button" :disabled="loading" @click="runSameKeyAgain">
        TTL 内再次请求同一 key
      </button>
      <button class="secondary" type="button" :disabled="loading" @click="runDifferentKey">
        请求不同 key
      </button>
      <button class="secondary" type="button" :disabled="loading" @click="waitAndRunFirstKey">
        等缓存过期后再请求
      </button>
    </div>

    <div class="key-preview">
      <code>GET /api/user?{"id":1,"tab":"profile"}</code>
      <span class="muted">params 顺序不同也会生成同一个 stable key</span>
    </div>
  </section>

  <section class="demo-layout">
    <div class="panel">
      <h2>结果</h2>
      <pre v-if="lastResult">{{ JSON.stringify(lastResult, null, 2) }}</pre>
      <p v-else class="muted">还没有请求结果。</p>
    </div>

    <div class="panel">
      <h2>页面日志</h2>
      <div class="log-list">
        <p v-for="item in logs" :key="item.id" :class="['log-item', item.type]">
          {{ item.text }}
        </p>
      </div>
    </div>
  </section>
</template>

<style scoped>
.request-demo {
  display: grid;
  gap: 18px;
}

.page-heading {
  display: flex;
  justify-content: space-between;
  gap: 16px;
  align-items: flex-start;
}

h1,
h2,
p {
  margin-top: 0;
}

h1 {
  margin-bottom: 8px;
  font-size: 28px;
}

h2 {
  margin-bottom: 14px;
  font-size: 18px;
}

.metric-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 12px;
}

.metric {
  display: grid;
  gap: 8px;
  padding: 14px;
  border: 1px solid #d9e1ec;
  border-radius: 8px;
  background: #f8fafc;
}

.metric span {
  color: #68778b;
  font-size: 13px;
}

.metric strong {
  font-size: 26px;
}

.controls {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

button:disabled {
  cursor: wait;
  opacity: 0.65;
}

.key-preview {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  align-items: center;
}

code,
pre {
  border-radius: 8px;
  background: #101828;
  color: #e4edf7;
}

code {
  padding: 8px 10px;
}

pre {
  min-height: 180px;
  margin: 0;
  padding: 16px;
  overflow: auto;
}

.demo-layout {
  display: grid;
  grid-template-columns: minmax(280px, 0.85fr) minmax(360px, 1.15fr);
  gap: 18px;
}

.log-list {
  display: grid;
  gap: 8px;
  max-height: 420px;
  overflow: auto;
}

.log-item {
  margin: 0;
  padding: 10px 12px;
  border-left: 4px solid #c8d2df;
  border-radius: 6px;
  background: #f8fafc;
  overflow-wrap: anywhere;
}

.log-item.request {
  border-left-color: #2f80ed;
}

.log-item.pending {
  border-left-color: #9b51e0;
}

.log-item.cache {
  border-left-color: #219653;
}

.log-item.done {
  border-left-color: #f2994a;
}

@media (max-width: 900px) {
  .metric-grid,
  .demo-layout {
    grid-template-columns: 1fr;
  }
}
</style>
