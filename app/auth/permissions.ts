import type { SessionUser } from "./session";

type Permission =
  | "users:read"
  | "users:write"
  | "users:delete"
  | "billing:read"
  | "billing:write"
  | "admin:all";

const ROLE_PERMISSIONS: Record<SessionUser["role"], Permission[]> = {
  admin: ["users:read", "users:write", "users:delete", "billing:read", "billing:write", "admin:all"],
  member: ["users:read", "users:write", "billing:read"],
  viewer: ["users:read"]
};

export function can(user: SessionUser, permission: Permission): boolean {
  return ROLE_PERMISSIONS[user.role]?.includes(permission) ?? false;
}

export function requirePermission(user: SessionUser, permission: Permission): void {
  if (!can(user, permission)) {
    throw new PermissionDeniedError(
      `User ${user.id} (role: ${user.role}) lacks permission: ${permission}`
    );
  }
}

export class PermissionDeniedError extends Error {
  readonly statusCode = 403;

  constructor(message: string) {
    super(message);
    this.name = "PermissionDeniedError";
  }
}
