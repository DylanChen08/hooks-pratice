export type Role = string;
export type Permission = string;
export type AccessSubject = {
    id?: string;
    roles: Role[];
    permissions: Permission[];
    attributes?: Record<string, unknown>;
};
export type AccessRule = {
    permission: Permission;
    roles?: Role[];
    when?: (subject: AccessSubject, resource?: unknown) => boolean;
};
//# sourceMappingURL=types.d.ts.map