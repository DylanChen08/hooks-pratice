# Enterprise Vue3 Hooks System

一个面向企业复用的 Vue3 + TypeScript Hooks 基建 monorepo，覆盖请求、缓存、权限、引导、全局状态、事件总线与 Hook Runtime 注入。

## 快速开始

```bash
pnpm install
pnpm dev
pnpm test
pnpm build
```

## 架构

- `packages/core`: runtime、event bus、key 规范化、通用类型
- `packages/request`: `useRequest`、`useAsyncState`、防抖/节流副作用、取消请求
- `packages/cache`: memory/local/session/request cache，支持 TTL 与命名空间隔离
- `packages/permission`: RBAC、ABAC、动态权限缓存
- `packages/guide`: 首次访问、步骤引导、Tour 状态
- `packages/state`: 跨组件全局状态
- `apps/demo-vue3`: 登录、Dashboard、引导、表单、用户中心演示
- `docs`: 设计说明与每个 hook 示例

## Hook Runtime

```ts
import { createHookRuntime, provideHookRuntime } from "@enterprise-hooks/core";

provideHookRuntime(
  createHookRuntime({
    logger: console,
    cache: myCache,
    permission: myPermission,
    eventBus: myBus
  })
);
```

Runtime 用于把缓存、权限、事件、日志等横切能力注入到 hooks 内部，避免业务层重复传参。
