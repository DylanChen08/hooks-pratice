# 请求缓存与请求去重演示

这个例子对应面试里的回答：

```ts
const cacheMap = new Map<string, CacheItem>();
const pendingMap = new Map<string, Promise<any>>();
```

核心区别：

- `cacheMap`：存已经完成的请求结果，并且带过期时间。
- `pendingMap`：存正在进行中的 `Promise`，用于并发去重。

## 运行

```bash
node examples/request-cache-dedupe-demo.mjs
```

## 核心逻辑

```ts
async function requestWithCache(options, { ttl = 3000 } = {}) {
  const key = createStableKey(options);
  const cached = cacheMap.get(key);

  if (cached && Date.now() < cached.expiresAt) {
    return cached.value;
  }

  if (pendingMap.has(key)) {
    return pendingMap.get(key);
  }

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
    });

  pendingMap.set(key, task);
  return task;
}
```

## 怎么理解

第一次有组件请求 `/api/user?id=1`：

1. `cacheMap` 没有数据。
2. `pendingMap` 也没有同 key 的 Promise。
3. 创建真实请求，把 Promise 放进 `pendingMap`。

这时另外 999 个组件也请求同一个 key：

1. 它们发现 `pendingMap` 已经有 Promise。
2. 不再发真实请求。
3. 直接 `return pendingMap.get(key)`。

请求完成后：

1. 请求结果写入 `cacheMap`。
2. `finally` 删除 `pendingMap` 里的 Promise。
3. 后续 TTL 内再请求同一个 key，直接走 `cacheMap`。

## 面试表达

我会用两张内存 Map：`cacheMap` 和 `pendingMap`。
`cacheMap` 存已经完成且未过期的数据，`pendingMap` 存正在进行中的 Promise。
请求前先根据 `method + url + params` 生成 stable key。
如果缓存存在且没过期，直接返回缓存。
如果同 key 请求正在进行，直接复用 `pendingMap` 里的 Promise。
如果都没有，就创建新请求，请求成功后写入缓存，并在 `finally` 删除 `pendingMap`，避免内存泄漏。
