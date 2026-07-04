import { describe, expect, it } from "vitest";
import { setAccessRules, setAccessSubject, useAccessControl, usePermission, useRole } from "../src";

describe("permission hooks", () => {
  it("checks direct permissions and roles", () => {
    setAccessSubject({ id: "1", roles: ["admin"], permissions: ["order:read"] });
    setAccessRules([{ permission: "order:write", roles: ["admin"] }]);

    const permission = usePermission();
    const role = useRole();

    expect(permission.can("order:read")).toBe(true);
    expect(permission.can("order:write")).toBe(true);
    expect(role.hasRole("admin")).toBe(true);
  });

  it("supports abac resource conditions", () => {
    setAccessSubject({ id: "owner-1", roles: ["owner"], permissions: [] });
    setAccessRules([
      {
        permission: "profile:edit",
        roles: ["owner"],
        when: (subject, resource) => subject.id === (resource as { ownerId: string }).ownerId
      }
    ]);

    expect(useAccessControl({ ownerId: "owner-1" }).can("profile:edit")).toBe(true);
    expect(useAccessControl({ ownerId: "owner-2" }).can("profile:edit")).toBe(false);
  });
});
