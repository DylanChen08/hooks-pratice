# 架构说明

## 分层

项目按业务能力拆包，每个包都有独立 `package.json`、`tsconfig.json`、`src/index.ts`，满足单独构建和发布。

- core 只提供通用能力，不依赖业务包。
- cache 封装 TTL、命名空间和 request inflight 去重。
- request 组合 core/runtime 与 cache，实现副作用控制。
- permission 用全局响应式 subject/rules 承载 RBAC + ABAC。
- guide 用本地缓存记录首次访问和跨页面 tour 状态。
- state 提供轻量跨组件共享状态。

## 与传统写法对比

传统页面通常把 loading、error、retry、cancel、permission、storage 直接写进组件，导致重复逻辑分散且难测试。这里把这些稳定变化点收敛到 hooks，业务组件只描述流程和视图状态。

## 适用场景

- 多业务系统共享请求与缓存策略
- 后台系统中的按钮级/页面级权限
- 首次进入引导、灰度功能引导
- 跨组件状态共享但不需要完整状态管理库的场景
- 面试中讲解组合式架构、副作用控制和工程治理
