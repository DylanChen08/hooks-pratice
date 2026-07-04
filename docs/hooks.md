# Hooks 使用示例

## 请求

```ts
const user = useRequest((signal, id: string) => fetch(`/api/users/${id}`, { signal }).then((r) => r.json()), {
  retry: 2,
  cacheKey: (id) => ["user", id],
  cacheTime: 60_000,
  concurrency: "switch"
});
```

## 缓存

```ts
const tenant = useLocalStorageState("tenant", "default", 24 * 60 * 60 * 1000);
const { remember } = useRequestCache();
const list = await remember("users:list", () => fetchUsers(), { ttl: 30_000 });
```

## 权限

```ts
setAccessSubject({ roles: ["admin"], permissions: ["user:read"] });
setAccessRules([{ permission: "user:edit", roles: ["admin"] }]);

const { can } = usePermission();
const showEdit = computed(() => can("user:edit"));
```

## 引导

```ts
const tour = useTourGuide({
  id: "dashboard-v1",
  steps: [{ id: "filter", title: "筛选器", content: "这里控制全局查询条件。" }]
});
```

## 状态与事件

```ts
const tenant = useGlobalState("tenant", "default");
const bus = useEventBus<{ "tenant:changed": string }>();
bus.on("tenant:changed", (value) => (tenant.value = value));
```
