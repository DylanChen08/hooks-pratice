import { createRouter, createWebHashHistory } from "vue-router";
import Login from "../pages/Login.vue";
import Dashboard from "../pages/Dashboard.vue";
import Guide from "../pages/Guide.vue";
import Form from "../pages/Form.vue";
import UserCenter from "../pages/UserCenter.vue";
export const router = createRouter({
    history: createWebHashHistory(),
    routes: [
        { path: "/", redirect: "/dashboard" },
        { path: "/login", component: Login },
        { path: "/dashboard", component: Dashboard },
        { path: "/guide", component: Guide },
        { path: "/form", component: Form },
        { path: "/user", component: UserCenter }
    ]
});
//# sourceMappingURL=index.js.map