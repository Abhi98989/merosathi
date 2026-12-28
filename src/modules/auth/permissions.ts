import { RoleName } from "@prisma/client";

export const PERMISSIONS = {
  ARTICLE_CREATE: "article:create",
  ARTICLE_EDIT: "article:edit",
  ARTICLE_PUBLISH: "article:publish",
  ARTICLE_DELETE: "article:delete",
  ARTICLE_FEATURE: "article:feature",
  CATEGORY_MANAGE: "category:manage",
  TAG_MANAGE: "tag:manage",
  AUTHOR_MANAGE: "author:manage",
  MEDIA_UPLOAD: "media:upload",
  WEATHER_MANAGE: "weather:manage",
  CALENDAR_MANAGE: "calendar:manage",
  SETTINGS_MANAGE: "settings:manage",
  USERS_MANAGE: "users:manage",
  AUDIT_READ: "audit:read",
} as const;

export type PermissionKey = (typeof PERMISSIONS)[keyof typeof PERMISSIONS];

export interface AuthenticatedUser {
  id: string;
  email: string;
  name: string;
  role: RoleName;
  permissions: Set<string>;
}

/**
 * Computes effective permissions from role defaults plus explicit per-user overrides.
 * ADMIN always retains full permission coverage.
 */
export function resolveEffectivePermissions(
  roleName: RoleName,
  rolePermissionKeys: string[],
  overrides: Array<{ key: string; granted: boolean }>
): Set<string> {
  if (roleName === RoleName.ADMIN) {
    return new Set(Object.values(PERMISSIONS));
  }

  const effective = new Set<string>(rolePermissionKeys);
  for (const override of overrides) {
    if (override.granted) {
      effective.add(override.key);
    } else {
      effective.delete(override.key);
    }
  }
  return effective;
}

export function hasPermission(user: AuthenticatedUser, permission: PermissionKey): boolean {
  if (user.role === RoleName.ADMIN) return true;
  return user.permissions.has(permission);
}
