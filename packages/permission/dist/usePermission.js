import { computed, ref } from "vue";
import { createMemoryCache } from "@enterprise-hooks/cache";
const subject = ref({ roles: [], permissions: [] });
const rules = ref([]);
const cache = createMemoryCache("permission");
export function setAccessSubject(next) {
    subject.value = next;
    cache.clear("permission");
}
export function setAccessRules(next) {
    rules.value = next;
    cache.clear("permission");
}
export function useRole() {
    const roles = computed(() => subject.value.roles);
    const hasRole = (role) => roles.value.includes(role);
    const hasAnyRole = (expected) => expected.some(hasRole);
    return { roles, hasRole, hasAnyRole, setRoles: (next) => setAccessSubject({ ...subject.value, roles: next }) };
}
export function usePermission() {
    function can(permission, resource) {
        const key = JSON.stringify({ permission, resource, subject: subject.value });
        const cached = cache.get(key);
        if (cached !== undefined)
            return cached;
        const direct = subject.value.permissions.includes(permission);
        const matchedRules = rules.value.filter((rule) => rule.permission === permission);
        const allowedByRule = matchedRules.some((rule) => {
            const roleAllowed = !rule.roles?.length || rule.roles.some((role) => subject.value.roles.includes(role));
            const conditionAllowed = !rule.when || rule.when(subject.value, resource);
            return roleAllowed && conditionAllowed;
        });
        const result = direct || allowedByRule;
        cache.set(key, result, 60_000);
        return result;
    }
    return {
        subject,
        rules,
        can,
        cannot: (permission, resource) => !can(permission, resource)
    };
}
export function useAccessControl(resource) {
    const { can, cannot } = usePermission();
    return {
        can: (permission) => can(permission, resource),
        cannot: (permission) => cannot(permission, resource)
    };
}
//# sourceMappingURL=usePermission.js.map