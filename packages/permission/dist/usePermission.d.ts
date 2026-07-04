import type { AccessRule, AccessSubject, Permission, Role } from "./types";
export declare function setAccessSubject(next: AccessSubject): void;
export declare function setAccessRules(next: AccessRule[]): void;
export declare function useRole(): {
    roles: import("vue").ComputedRef<string[]>;
    hasRole: (role: Role) => boolean;
    hasAnyRole: (expected: Role[]) => boolean;
    setRoles: (next: Role[]) => void;
};
export declare function usePermission(): {
    subject: import("vue").Ref<{
        id?: string | undefined;
        roles: Role[];
        permissions: Permission[];
        attributes?: Record<string, unknown> | undefined;
    }, AccessSubject | {
        id?: string | undefined;
        roles: Role[];
        permissions: Permission[];
        attributes?: Record<string, unknown> | undefined;
    }>;
    rules: import("vue").Ref<{
        permission: Permission;
        roles?: Role[] | undefined;
        when?: ((subject: AccessSubject, resource?: unknown) => boolean) | undefined;
    }[], AccessRule[] | {
        permission: Permission;
        roles?: Role[] | undefined;
        when?: ((subject: AccessSubject, resource?: unknown) => boolean) | undefined;
    }[]>;
    can: (permission: Permission, resource?: unknown) => boolean;
    cannot: (permission: Permission, resource?: unknown) => boolean;
};
export declare function useAccessControl(resource?: unknown): {
    can: (permission: Permission) => boolean;
    cannot: (permission: Permission) => boolean;
};
//# sourceMappingURL=usePermission.d.ts.map