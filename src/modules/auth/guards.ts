import { RoleName } from "@prisma/client";
import { ForbiddenError, UnauthorizedError } from "@/lib/errors";
import { AuthenticatedUser, hasPermission, PermissionKey } from "./permissions";
import { getCurrentUser } from "./session";

export async function requireAuth(): Promise<AuthenticatedUser> {
  const user = await getCurrentUser();
  if (!user) {
    throw new UnauthorizedError("Please sign in to access this resource");
  }
  return user;
}

export async function requirePermission(permission: PermissionKey): Promise<AuthenticatedUser> {
  const user = await requireAuth();
  if (!hasPermission(user, permission)) {
    throw new ForbiddenError(`Missing required permission: ${permission}`);
  }
  return user;
}

export async function requireAnyPermission(
  permissions: PermissionKey[]
): Promise<AuthenticatedUser> {
  const user = await requireAuth();
  const allowed = permissions.some((p) => hasPermission(user, p));
  if (!allowed) {
    throw new ForbiddenError("You do not have permission to access this resource");
  }
  return user;
}

export async function requireRole(role: RoleName): Promise<AuthenticatedUser> {
  const user = await requireAuth();
  if (user.role !== role) {
    throw new ForbiddenError("Administrator access is required");
  }
  return user;
}
