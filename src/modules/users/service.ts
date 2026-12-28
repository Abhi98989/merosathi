import { RoleName } from "@prisma/client";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { isDatabaseConfigured } from "@/lib/env";
import { ConflictError, NotFoundError } from "@/lib/errors";
import { hashPassword } from "@/modules/auth/password";
import { AuthenticatedUser } from "@/modules/auth/permissions";
import { recordAuditLog } from "@/modules/audit-logs/service";

export const createUserSchema = z.object({
  email: z.string().trim().email().toLowerCase(),
  name: z.string().trim().min(2).max(120),
  password: z.string().min(8).max(100),
  roleName: z.nativeEnum(RoleName).default(RoleName.EDITOR),
  canPublish: z.boolean().default(false),
});

export type CreateUserInput = z.infer<typeof createUserSchema>;

export async function listAdminUsers() {
  if (!isDatabaseConfigured()) return [];
  return prisma.user.findMany({
    select: {
      id: true,
      email: true,
      name: true,
      isActive: true,
      lastLoginAt: true,
      createdAt: true,
      role: { select: { name: true } },
      permissionOverrides: {
        include: { permission: { select: { key: true } } },
      },
    },
    orderBy: { createdAt: "desc" },
  });
}

export async function createAdminUser(input: CreateUserInput, actor: AuthenticatedUser) {
  const existing = await prisma.user.findUnique({ where: { email: input.email } });
  if (existing) throw new ConflictError("A user with this email already exists");

  const role = await prisma.role.findUnique({ where: { name: input.roleName } });
  if (!role) throw new NotFoundError("Role not found");

  const passwordHash = await hashPassword(input.password);

  const created = await prisma.$transaction(async (tx) => {
    const user = await tx.user.create({
      data: {
        email: input.email,
        name: input.name,
        passwordHash,
        roleId: role.id,
        isActive: true,
      },
      select: { id: true, email: true, name: true, isActive: true, role: { select: { name: true } } },
    });

    if (input.roleName === RoleName.EDITOR && input.canPublish) {
      const publishPerm = await tx.permission.findUnique({
        where: { key: "article:publish" },
      });
      if (publishPerm) {
        await tx.userPermissionOverride.create({
          data: { userId: user.id, permissionId: publishPerm.id, granted: true },
        });
      }
    }

    return user;
  });

  await recordAuditLog({
    userId: actor.id,
    action: "user.create",
    entityType: "User",
    entityId: created.id,
    metadata: { role: input.roleName, canPublish: input.canPublish },
  });

  return created;
}

export async function toggleUserActive(
  userId: string,
  isActive: boolean,
  actor: AuthenticatedUser
) {
  const updated = await prisma.user.update({
    where: { id: userId },
    data: { isActive },
    select: { id: true, email: true, name: true, isActive: true },
  });

  if (!isActive) {
    await prisma.session.deleteMany({ where: { userId } });
  }

  await recordAuditLog({
    userId: actor.id,
    action: isActive ? "user.activate" : "user.deactivate",
    entityType: "User",
    entityId: userId,
  });

  return updated;
}
