下面我给你一份可以直接丢给 Codex / Cursor / Claude Code / GPT-Engineer 使用的“企业级 Hooks 系统生成提示词”，已经帮你设计成：

* ✔ Vue3 + TypeScript
* ✔ 企业级可扩展架构
* ✔ 覆盖 15+ hooks 场景
* ✔ 真实生产工程结构（monorepo + npm package）
* ✔ 可用于面试讲解（腾讯T3/T4）
* ✔ 带测试 + 文档 + demo

你直接复制用就行👇

⸻

🚀【Codex提示词】企业级 Vue3 Hooks 基建系统（可直接生成项目）

你是一名资深前端架构师（Vue3 + TypeScript + 10年企业级经验），请帮我从0设计并生成一个“企业级 Hooks 基建系统（Enterprise Vue3 Hooks System）”。
该项目用于真实生产环境，并用于多个业务系统复用，同时用于前端工程化能力建设与组件/逻辑抽象能力提升。
请严格按照以下要求生成完整项目代码与结构。
---
# 🧠 一、项目目标
构建一个可复用、可扩展、工程化的 Vue3 Hooks 基建体系，具备以下能力：
- 覆盖企业级常见业务逻辑抽象
- 支持多业务系统复用
- 支持 npm package 发布
- 支持 monorepo 管理
- 支持 TS 类型安全
- 支持单元测试与文档
- 可在 demo 项目中完整演示所有 hooks
---
# 🏗 二、技术栈要求
- Vue 3.4+
- TypeScript（严格模式）
- Vite
- pnpm workspace（monorepo）
- Vitest（单元测试）
- ESLint + Prettier
- Storybook（或简单 docs site）
- 可选：mitt（事件总线）
---
# 📦 三、项目结构（必须生成）

enterprise-hooks-system/
packages/
core/                  # 基础能力（event bus / utils / types）
request/              # 请求 hooks（useRequest / retry / cancel）
cache/                # 缓存 hooks（memory / local / session）
permission/           # 权限系统 hooks（RBAC / ABAC）
guide/                # 用户引导 hooks（tour / step / first-use）
state/                # 状态管理 hooks（useGlobalState）
apps/
demo-vue3/            # 演示项目（必须完整可运行）
docs/                   # 文档（使用示例 + 架构说明）

---
# 🧩 四、必须实现的核心 Hooks（至少15个）
## 1️⃣ 请求与副作用类（核心）
- useRequest
- useAsyncState
- useDebounceEffect
- useThrottleEffect
- useCancelRequest
要求：
- 支持 loading / error / data
- 支持自动重试
- 支持请求取消
- 支持并发控制
- 支持缓存复用
---
## 2️⃣ 缓存系统 Hooks（企业级重点）
- useMemoryCache
- useLocalStorageState
- useSessionCache
- useRequestCache
要求：
- TTL 机制
- key 规范化
- 防缓存污染
- 支持失效策略
- 支持自动更新
---
## 3️⃣ 权限系统 Hooks（RBAC + ABAC）
- usePermission
- useRole
- useAccessControl
要求：
- 支持角色权限
- 支持接口动态权限
- 支持权限缓存
- 支持权限变化实时更新 UI
---
## 4️⃣ 用户引导系统 Hooks（高频业务）
- useGuide
- useStepGuide
- useTourGuide
要求：
- 支持首次进入判断
- 支持跨页面引导状态
- 支持强制/非强制模式
- 支持本地缓存记录
- 支持配置驱动
---
## 5️⃣ 状态与事件系统 Hooks
- useGlobalState
- useEventBus
要求：
- 支持跨组件状态共享
- 支持订阅/发布
- 支持自动解绑
- 支持 TS 类型推导
---
# ⚙️ 五、工程化要求（必须实现）
## 1. monorepo + pnpm workspace
所有 package 必须独立：
- 可单独 build
- 可单独 publish
---
## 2. npm package 输出
每个 package 必须：
- 有 index.ts
- 有类型声明
- 可被外部项目引用
---
## 3. demo 应用（必须）
apps/demo-vue3 必须实现：
- 登录页（权限 + 请求）
- Dashboard（缓存 + 状态）
- 引导页（tour）
- 表单页（debounce + request）
- 用户中心（permission + cache）
---
## 4. 单元测试（必须）
使用 vitest：
覆盖：
- useRequest
- useCache
- usePermission
要求：
- mock API
- 测试边界情况
- 覆盖率 > 80%
---
## 5. 文档系统（必须）
docs 需要包含：
- 每个 hook 使用示例
- 设计思想
- 适用场景
- 与传统写法对比
---
# 📊 六、必须体现的“高级前端能力点”
请在代码中体现：
## 1. 组合式架构能力
- hooks 可组合
- hooks 可嵌套
- hooks 可复用
## 2. 副作用控制能力
- cancel
- debounce
- throttle
## 3. 工程治理能力
- 目录分层清晰
- 可扩展结构
- 可维护性设计
## 4. 性能优化
- 缓存复用
- 请求去重
- 避免重复渲染
---
# 🧠 七、额外加分（必须实现）
请额外实现一个：
## Hook Runtime System（高级架构）
```ts
createHookRuntime({
  cache,
  permission,
  eventBus,
  logger
})

用于：

* hooks 全局能力注入
* 可插拔能力系统
* 统一管理 hooks 行为

⸻

🎯 八、输出要求

请生成：

1. 完整项目代码结构
2. 每个 package 的核心代码
3. demo 应用完整可运行代码
4. README（架构说明）
5. 每个 hooks 的使用示例

⸻

🚨 九、重要约束

* 必须是生产级代码风格
* 禁止 demo / toy 代码
* 必须考虑真实业务场景
* 必须可扩展
* 必须 TS 类型完整
* 必须符合 Vue3 Composition API 最佳实践

⸻

🧩 十、目标

最终项目应达到：

* 可用于企业复用
* 可作为 npm library 发布
* 可用于面试讲解（腾讯/阿里 T3-T4）
* 可证明“Hooks 架构能力”

---
# 🚀 如果你下一步想升级（我可以帮你）
我可以帮你再做三件更狠的：
### ① 给你“项目面试讲解稿（腾讯级）”
### ② 给你“hooks 架构图（面试画图用）”
### ③ 给你“代码实现拆解（每个hook怎么写）”
只要你说一句：  
👉 **“帮我做面试讲解版本”**