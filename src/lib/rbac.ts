export type Role =
  | "SUPER_ADMIN" | "CORPORATE_ADMIN" | "PROCUREMENT_MANAGER" | "VILLAGE_COORDINATOR"
  | "LOGISTICS_MANAGER" | "WAREHOUSE_MANAGER" | "FINANCE_MANAGER" | "FARMER";

export type Permission =
  | "dashboard:view" | "farmers:read" | "farmers:write" | "farmers:read_sensitive"
  | "villages:read" | "villages:write" | "comparison:view" | "finance:view";

const ALL: Permission[] = [
  "dashboard:view", "farmers:read", "farmers:write", "farmers:read_sensitive",
  "villages:read", "villages:write", "comparison:view", "finance:view",
];

export const PERMISSIONS: Record<Role, Permission[]> = {
  SUPER_ADMIN: ALL,
  CORPORATE_ADMIN: ["dashboard:view", "farmers:read", "villages:read", "comparison:view", "finance:view"],
  PROCUREMENT_MANAGER: ["dashboard:view", "farmers:read", "farmers:write", "villages:read", "comparison:view"],
  VILLAGE_COORDINATOR: ["farmers:read", "farmers:write", "villages:read"],
  LOGISTICS_MANAGER: ["dashboard:view", "villages:read"],
  WAREHOUSE_MANAGER: ["dashboard:view"],
  FINANCE_MANAGER: ["dashboard:view", "farmers:read", "farmers:read_sensitive", "comparison:view", "finance:view"],
  FARMER: [],
};

export const can = (role: Role, p: Permission) => PERMISSIONS[role]?.includes(p) ?? false;
