import { computed, reactive, ref } from "vue";
const cacheMap = new Map();
const pendingMap = new Map();
const logs = ref([]);
const ttl = ref(3000);
const loading = ref(false);
const lastResult = ref(null);
const stats = reactive({
    realRequestCount: 0,
    pendingReuseCount: 0,
    cacheHitCount: 0
});
let logId = 0;
const cacheSize = computed(() => cacheMap.size);
const pendingSize = computed(() => pendingMap.size);
function addLog(type, text) {
    logs.value.unshift({ id: ++logId, type, text });
    console.log(`[${type}] ${text}`);
}
function stableStringify(value) {
    if (value === null || typeof value !== "object")
        return JSON.stringify(value);
    if (Array.isArray(value))
        return `[${value.map(stableStringify).join(",")}]`;
    const record = value;
    return `{${Object.keys(record)
        .sort()
        .map((key) => `${JSON.stringify(key)}:${stableStringify(record[key])}`)
        .join(",")}}`;
}
function createStableKey({ method = "GET", url, params = {} }) {
    return `${method.toUpperCase()} ${url}?${stableStringify(params)}`;
}
function sleep(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
}
async function fakeHttpRequest({ url, params = {} }) {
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
async function requestWithCache(options) {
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
        return pendingMap.get(key);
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
        const requests = Array.from({ length: 1000 }, () => requestWithCache({
            method: "GET",
            url: "/api/user",
            params: { id: 1, tab: "profile" }
        }));
        const results = await Promise.all(requests);
        lastResult.value = results[0];
        addLog("done", `完成：999 个请求复用 Promise，真实请求次数=${stats.realRequestCount}`);
        console.table({
            sameResultObject: results.every((item) => item === results[0]),
            pendingReuseCount: stats.pendingReuseCount,
            realRequestCount: stats.realRequestCount
        });
    }
    finally {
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
    }
    finally {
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
    }
    finally {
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
    }
    finally {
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
debugger; /* PartiallyEnd: #3632/scriptSetup.vue */
const __VLS_ctx = {};
let __VLS_components;
let __VLS_directives;
/** @type {__VLS_StyleScopedClasses['metric']} */ ;
/** @type {__VLS_StyleScopedClasses['metric']} */ ;
/** @type {__VLS_StyleScopedClasses['log-item']} */ ;
/** @type {__VLS_StyleScopedClasses['log-item']} */ ;
/** @type {__VLS_StyleScopedClasses['log-item']} */ ;
/** @type {__VLS_StyleScopedClasses['log-item']} */ ;
/** @type {__VLS_StyleScopedClasses['metric-grid']} */ ;
/** @type {__VLS_StyleScopedClasses['demo-layout']} */ ;
// CSS variable injection 
// CSS variable injection end 
__VLS_asFunctionalElement(__VLS_intrinsicElements.section, __VLS_intrinsicElements.section)({
    ...{ class: "panel request-demo" },
});
__VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({
    ...{ class: "page-heading" },
});
__VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({});
__VLS_asFunctionalElement(__VLS_intrinsicElements.h1, __VLS_intrinsicElements.h1)({});
__VLS_asFunctionalElement(__VLS_intrinsicElements.p, __VLS_intrinsicElements.p)({
    ...{ class: "muted" },
});
__VLS_asFunctionalElement(__VLS_intrinsicElements.button, __VLS_intrinsicElements.button)({
    ...{ onClick: (__VLS_ctx.resetDemo) },
    ...{ class: "secondary" },
    type: "button",
});
__VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({
    ...{ class: "metric-grid" },
});
__VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({
    ...{ class: "metric" },
});
__VLS_asFunctionalElement(__VLS_intrinsicElements.span, __VLS_intrinsicElements.span)({});
__VLS_asFunctionalElement(__VLS_intrinsicElements.strong, __VLS_intrinsicElements.strong)({});
(__VLS_ctx.stats.realRequestCount);
__VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({
    ...{ class: "metric" },
});
__VLS_asFunctionalElement(__VLS_intrinsicElements.span, __VLS_intrinsicElements.span)({});
__VLS_asFunctionalElement(__VLS_intrinsicElements.strong, __VLS_intrinsicElements.strong)({});
(__VLS_ctx.stats.pendingReuseCount);
__VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({
    ...{ class: "metric" },
});
__VLS_asFunctionalElement(__VLS_intrinsicElements.span, __VLS_intrinsicElements.span)({});
__VLS_asFunctionalElement(__VLS_intrinsicElements.strong, __VLS_intrinsicElements.strong)({});
(__VLS_ctx.stats.cacheHitCount);
__VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({
    ...{ class: "metric" },
});
__VLS_asFunctionalElement(__VLS_intrinsicElements.span, __VLS_intrinsicElements.span)({});
__VLS_asFunctionalElement(__VLS_intrinsicElements.strong, __VLS_intrinsicElements.strong)({});
(__VLS_ctx.cacheSize);
(__VLS_ctx.pendingSize);
__VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({
    ...{ class: "controls" },
});
__VLS_asFunctionalElement(__VLS_intrinsicElements.button, __VLS_intrinsicElements.button)({
    ...{ onClick: (__VLS_ctx.runSameKeyConcurrent) },
    type: "button",
    disabled: (__VLS_ctx.loading),
});
__VLS_asFunctionalElement(__VLS_intrinsicElements.button, __VLS_intrinsicElements.button)({
    ...{ onClick: (__VLS_ctx.runSameKeyAgain) },
    ...{ class: "secondary" },
    type: "button",
    disabled: (__VLS_ctx.loading),
});
__VLS_asFunctionalElement(__VLS_intrinsicElements.button, __VLS_intrinsicElements.button)({
    ...{ onClick: (__VLS_ctx.runDifferentKey) },
    ...{ class: "secondary" },
    type: "button",
    disabled: (__VLS_ctx.loading),
});
__VLS_asFunctionalElement(__VLS_intrinsicElements.button, __VLS_intrinsicElements.button)({
    ...{ onClick: (__VLS_ctx.waitAndRunFirstKey) },
    ...{ class: "secondary" },
    type: "button",
    disabled: (__VLS_ctx.loading),
});
__VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({
    ...{ class: "key-preview" },
});
__VLS_asFunctionalElement(__VLS_intrinsicElements.code, __VLS_intrinsicElements.code)({});
__VLS_asFunctionalElement(__VLS_intrinsicElements.span, __VLS_intrinsicElements.span)({
    ...{ class: "muted" },
});
__VLS_asFunctionalElement(__VLS_intrinsicElements.section, __VLS_intrinsicElements.section)({
    ...{ class: "demo-layout" },
});
__VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({
    ...{ class: "panel" },
});
__VLS_asFunctionalElement(__VLS_intrinsicElements.h2, __VLS_intrinsicElements.h2)({});
if (__VLS_ctx.lastResult) {
    __VLS_asFunctionalElement(__VLS_intrinsicElements.pre, __VLS_intrinsicElements.pre)({});
    (JSON.stringify(__VLS_ctx.lastResult, null, 2));
}
else {
    __VLS_asFunctionalElement(__VLS_intrinsicElements.p, __VLS_intrinsicElements.p)({
        ...{ class: "muted" },
    });
}
__VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({
    ...{ class: "panel" },
});
__VLS_asFunctionalElement(__VLS_intrinsicElements.h2, __VLS_intrinsicElements.h2)({});
__VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({
    ...{ class: "log-list" },
});
for (const [item] of __VLS_getVForSourceType((__VLS_ctx.logs))) {
    __VLS_asFunctionalElement(__VLS_intrinsicElements.p, __VLS_intrinsicElements.p)({
        key: (item.id),
        ...{ class: (['log-item', item.type]) },
    });
    (item.text);
}
/** @type {__VLS_StyleScopedClasses['panel']} */ ;
/** @type {__VLS_StyleScopedClasses['request-demo']} */ ;
/** @type {__VLS_StyleScopedClasses['page-heading']} */ ;
/** @type {__VLS_StyleScopedClasses['muted']} */ ;
/** @type {__VLS_StyleScopedClasses['secondary']} */ ;
/** @type {__VLS_StyleScopedClasses['metric-grid']} */ ;
/** @type {__VLS_StyleScopedClasses['metric']} */ ;
/** @type {__VLS_StyleScopedClasses['metric']} */ ;
/** @type {__VLS_StyleScopedClasses['metric']} */ ;
/** @type {__VLS_StyleScopedClasses['metric']} */ ;
/** @type {__VLS_StyleScopedClasses['controls']} */ ;
/** @type {__VLS_StyleScopedClasses['secondary']} */ ;
/** @type {__VLS_StyleScopedClasses['secondary']} */ ;
/** @type {__VLS_StyleScopedClasses['secondary']} */ ;
/** @type {__VLS_StyleScopedClasses['key-preview']} */ ;
/** @type {__VLS_StyleScopedClasses['muted']} */ ;
/** @type {__VLS_StyleScopedClasses['demo-layout']} */ ;
/** @type {__VLS_StyleScopedClasses['panel']} */ ;
/** @type {__VLS_StyleScopedClasses['muted']} */ ;
/** @type {__VLS_StyleScopedClasses['panel']} */ ;
/** @type {__VLS_StyleScopedClasses['log-list']} */ ;
/** @type {__VLS_StyleScopedClasses['log-item']} */ ;
var __VLS_dollars;
const __VLS_self = (await import('vue')).defineComponent({
    setup() {
        return {
            logs: logs,
            loading: loading,
            lastResult: lastResult,
            stats: stats,
            cacheSize: cacheSize,
            pendingSize: pendingSize,
            runSameKeyConcurrent: runSameKeyConcurrent,
            runSameKeyAgain: runSameKeyAgain,
            runDifferentKey: runDifferentKey,
            waitAndRunFirstKey: waitAndRunFirstKey,
            resetDemo: resetDemo,
        };
    },
});
export default (await import('vue')).defineComponent({
    setup() {
        return {};
    },
});
; /* PartiallyEnd: #4569/main.vue */
//# sourceMappingURL=RequestCacheDemo.vue.js.map