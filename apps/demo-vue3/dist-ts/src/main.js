import { createApp } from "vue";
import { configureHookRuntime, createHookRuntime, createEventBus } from "@enterprise-hooks/core";
import { createMemoryCache } from "@enterprise-hooks/cache";
import { setAccessRules, setAccessSubject } from "@enterprise-hooks/permission";
import App from "./App.vue";
import { router } from "./router";
import "./style.css";
setAccessSubject({
    id: "u_1001",
    roles: ["admin"],
    permissions: ["dashboard:read", "form:submit", "user:read"],
    attributes: { department: "frontend" }
});
setAccessRules([
    { permission: "dashboard:write", roles: ["admin"] },
    {
        permission: "user:edit",
        roles: ["admin", "owner"],
        when: (subject, resource) => subject.roles.includes("admin") || subject.id === resource.ownerId
    }
]);
const runtime = createHookRuntime({
    cache: createMemoryCache("runtime"),
    eventBus: createEventBus(),
    logger: console
});
configureHookRuntime(runtime);
createApp(App).use(router).mount("#app");
//# sourceMappingURL=main.js.map