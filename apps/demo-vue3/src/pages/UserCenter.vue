<script setup lang="ts">
import { computed } from "vue";
import { useSessionCache } from "@enterprise-hooks/cache";
import { useAccessControl, useRole } from "@enterprise-hooks/permission";

const profile = useSessionCache("profile", { name: "Admin User", ownerId: "u_1001" }, 30 * 60 * 1000);
const access = useAccessControl(profile.value);
const role = useRole();
const editable = computed(() => access.can("user:edit"));
</script>

<template>
  <section class="panel">
    <h1>用户中心</h1>
    <p class="muted">演示 useRole、usePermission/useAccessControl、useSessionCache。</p>
    <p>用户名：{{ profile.name }}</p>
    <p>角色：{{ role.roles.value.join(", ") }}</p>
    <p>可编辑：{{ editable ? "是" : "否" }}</p>
    <button :disabled="!editable">保存资料</button>
  </section>
</template>
