export const Roles = Object.freeze({
  ADMIN: "admin",
  ANALYST: "analyst",
  VIEWER: "viewer",
});

export const UserStatuses = Object.freeze({
  ACTIVE: "active",
  INACTIVE: "inactive",
});

export const FinancialRecordTypes = Object.freeze({
  INCOME: "income",
  EXPENSE: "expense",
});

export const RolePermissions = Object.freeze({
  [Roles.ADMIN]: new Set([
    "users:read",
    "users:create",
    "users:update",
    "records:read",
    "records:create",
    "records:update",
    "records:delete",
    "dashboard:read",
  ]),
  [Roles.ANALYST]: new Set(["records:read", "dashboard:read"]),
  [Roles.VIEWER]: new Set(["dashboard:read"]),
});

export function isValidRole(role) {
  return Object.values(Roles).includes(role);
}

export function isValidUserStatus(status) {
  return Object.values(UserStatuses).includes(status);
}

export function isValidFinancialRecordType(type) {
  return Object.values(FinancialRecordTypes).includes(type);
}
