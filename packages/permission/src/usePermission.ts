import { computed, ref } from "vue";
import { createMemoryCache } from "@enterprise-hooks/cache";
import type { AccessRule, AccessSubject, Permission, Role } from "./types";

const subject = ref<AccessSubject>({ roles: [], permissions: [] });
const rules = ref<AccessRule[]>([]);
const cache = createMemoryCache("permission");

export function setAccessSubject(next: AccessSubject) {
  subject.value = next;
  cache.clear("permission");
}

export function setAccessRules(next: AccessRule[]) {
  rules.value = next;
  cache.clear("permission");
}

export function useRole() {
  const roles = computed(() => subject.value.roles);
  const hasRole = (role: Role) => roles.value.includes(role);
  const hasAnyRole = (expected: Role[]) => expected.some(hasRole);
  return { roles, hasRole, hasAnyRole, setRoles: (next: Role[]) => setAccessSubject({ ...subject.value, roles: next }) };
}

export function usePermission() {
  function can(permission: Permission, resource?: unknown) {
    const key = JSON.stringify({ permission, resource, subject: subject.value });
    const cached = cache.get<boolean>(key);
    if (cached !== undefined) return cached;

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
    cannot: (permission: Permission, resource?: unknown) => !can(permission, resource)
  };
}

export function useAccessControl(resource?: unknown) {
  const { can, cannot } = usePermission();
  return {
    can: (permission: Permission) => can(permission, resource),
    cannot: (permission: Permission) => cannot(permission, resource)
  };
}
