/**
 * Run:
 *   node examples/request-cache-dedupe-demo.mjs
 *
 * This demo shows two request-level memory maps:
 * - cacheMap: completed data cache with TTL
 * - pendingMap: in-flight Promise cache for request dedupe
 */

const cacheMap = new Map();
const pendingMap = new Map();

let realRequestCount = 0;
let pendingReuseCount = 0;

function stableStringify(value) {
  if (value === null || typeof value !== "object") return JSON.stringify(value);
  if (Array.isArray(value)) return `[${value.map(stableStringify).join(",")}]`;

  return `{${Object.keys(value)
    .sort()
    .map((key) => `${JSON.stringify(key)}:${stableStringify(value[key])}`)
    .join(",")}}`;
}

function createStableKey({ method = "GET", url, params = {} }) {
  return `${method.toUpperCase()} ${url}?${stableStringify(params)}`;
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function fakeHttpRequest({ url, params }) {
  realRequestCount += 1;
  console.log(`[real request] #${realRequestCount}: ${url}`, params);

  await sleep(800);

  return {
    url,
    params,
    data: `server data at ${new Date().toLocaleTimeString()}`
  };
}

async function requestWithCache(options, { ttl = 3000 } = {}) {
  const key = createStableKey(options);
  const cached = cacheMap.get(key);

  if (cached && Date.now() < cached.expiresAt) {
    console.log("[cache hit]", key);
    return cached.value;
  }

  if (pendingMap.has(key)) {
    pendingReuseCount += 1;
    if (pendingReuseCount <= 5) {
      console.log("[pending reuse]", key);
    }
    return pendingMap.get(key);
  }

  console.log("[new request]", key);

  const task = fakeHttpRequest(options)
    .then((value) => {
      cacheMap.set(key, {
        value,
        expiresAt: Date.now() + ttl
      });
      return value;
    })
    .finally(() => {
      pendingMap.delete(key);
      console.log("[pending deleted]", key);
    });

  pendingMap.set(key, task);
  return task;
}

async function demo() {
  console.log("\n1. 1000 components request the same key at the same time");

  const sameRequests = Array.from({ length: 1000 }, () =>
    requestWithCache({
      method: "GET",
      url: "/api/user",
      params: { id: 1, tab: "profile" }
    })
  );

  const results = await Promise.all(sameRequests);
  console.log("same result object:", results.every((item) => item === results[0]));
  console.log("pending reuse count:", pendingReuseCount);
  console.log("real request count:", realRequestCount);

  console.log("\n2. Request the same key again before TTL expires");
  await requestWithCache({
    method: "GET",
    url: "/api/user",
    params: { tab: "profile", id: 1 }
  });
  console.log("real request count:", realRequestCount);

  console.log("\n3. Request a different key");
  await requestWithCache({
    method: "GET",
    url: "/api/user",
    params: { id: 2, tab: "profile" }
  });
  console.log("real request count:", realRequestCount);

  console.log("\n4. Wait for cache TTL to expire, then request the first key again");
  await sleep(3100);
  await requestWithCache({
    method: "GET",
    url: "/api/user",
    params: { id: 1, tab: "profile" }
  });
  console.log("real request count:", realRequestCount);
}

demo().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
