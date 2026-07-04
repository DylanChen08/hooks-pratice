import { computed } from "vue";
import { useRequest } from "@enterprise-hooks/request";
import { setAccessSubject, usePermission } from "@enterprise-hooks/permission";
const { can } = usePermission();
const login = useRequest(async () => {
    await new Promise((resolve) => setTimeout(resolve, 400));
    setAccessSubject({
        id: "u_1001",
        roles: ["admin"],
        permissions: ["dashboard:read", "form:submit", "user:read"],
        attributes: { department: "frontend" }
    });
    return { token: "mock-token", name: "Admin User" };
}, { retry: 1 });
const dashboardVisible = computed(() => can("dashboard:read"));
debugger; /* PartiallyEnd: #3632/scriptSetup.vue */
const __VLS_ctx = {};
let __VLS_components;
let __VLS_directives;
__VLS_asFunctionalElement(__VLS_intrinsicElements.section, __VLS_intrinsicElements.section)({
    ...{ class: "panel" },
});
__VLS_asFunctionalElement(__VLS_intrinsicElements.h1, __VLS_intrinsicElements.h1)({});
__VLS_asFunctionalElement(__VLS_intrinsicElements.p, __VLS_intrinsicElements.p)({
    ...{ class: "muted" },
});
__VLS_asFunctionalElement(__VLS_intrinsicElements.button, __VLS_intrinsicElements.button)({
    ...{ onClick: (...[$event]) => {
            __VLS_ctx.login.run();
        } },
});
__VLS_asFunctionalElement(__VLS_intrinsicElements.p, __VLS_intrinsicElements.p)({});
(__VLS_ctx.login.status.value);
if (__VLS_ctx.login.data.value) {
    __VLS_asFunctionalElement(__VLS_intrinsicElements.p, __VLS_intrinsicElements.p)({});
    (__VLS_ctx.login.data.value.name);
}
__VLS_asFunctionalElement(__VLS_intrinsicElements.p, __VLS_intrinsicElements.p)({});
(__VLS_ctx.dashboardVisible ? "允许" : "拒绝");
/** @type {__VLS_StyleScopedClasses['panel']} */ ;
/** @type {__VLS_StyleScopedClasses['muted']} */ ;
var __VLS_dollars;
const __VLS_self = (await import('vue')).defineComponent({
    setup() {
        return {
            login: login,
            dashboardVisible: dashboardVisible,
        };
    },
});
export default (await import('vue')).defineComponent({
    setup() {
        return {};
    },
});
; /* PartiallyEnd: #4569/main.vue */
//# sourceMappingURL=Login.vue.js.map