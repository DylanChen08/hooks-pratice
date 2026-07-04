<script setup lang="ts">
import { computed } from "vue";
import { useRequest } from "@enterprise-hooks/request";
import { setAccessSubject, usePermission } from "@enterprise-hooks/permission";

const { can } = usePermission();
const login = useRequest(
  async () => {
    await new Promise((resolve) => setTimeout(resolve, 400));
    setAccessSubject({
      id: "u_1001",
      roles: ["admin"],
      permissions: ["dashboard:read", "form:submit", "user:read"],
      attributes: { department: "frontend" }
    });
    return { token: "mock-token", name: "Admin User" };
  },
  { retry: 1 }
);

const dashboardVisible = computed(() => can("dashboard:read"));
</script>

<template>
  <section class="panel">
    <h1>登录页</h1>
    <p class="muted">演示 useRequest 的 loading/error/data，以及登录后权限状态刷新。</p>
    <button @click="login.run()">模拟登录</button>
    <p>状态：{{ login.status.value }}</p>
    <p v-if="login.data.value">用户：{{ login.data.value.name }}</p>
    <p>Dashboard 权限：{{ dashboardVisible ? "允许" : "拒绝" }}</p>
  </section>
</template>
