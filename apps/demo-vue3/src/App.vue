<template>
  <aside>
    <strong>Enterprise Hooks</strong>
    <RouterLink to="/login">登录</RouterLink>
    <RouterLink to="/dashboard">Dashboard</RouterLink>
    <RouterLink to="/guide">引导</RouterLink>
    <RouterLink to="/form">表单</RouterLink>
    <RouterLink to="/user">用户中心</RouterLink>
    <RouterLink to="/request-cache">请求缓存</RouterLink>
  </aside>
  <main>
    <RouterView />
  </main>
</template>
