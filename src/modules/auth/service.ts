import { prisma } from "@/lib/db";
import { UnauthorizedError } from "@/lib/errors";
import { recordAuditLog } from "@/modules/audit-logs/service";
import { verifyPassword } from "./password";
import {
  clearSessionCookie,
  createSession,
  destroySessionByToken,
  SESSION_COOKIE_NAME,
  setSessionCookie,
} from "./session";
import { LoginInput } from "./schema";
import { cookies } from "next/headers";

export async function loginWithEmailPassword(
  input: LoginInput,
  meta: { ipAddress?: string; userAgent?: string } = {}
) {
  const user = await prisma.user.findUnique({
    where: { email: input.email },
    include: { role: true },
  });

  if (!user || !user.isActive) {
    throw new UnauthorizedError("Invalid email or password");
  }

  const valid = await verifyPassword(input.password, user.passwordHash);
  if (!valid) {
    throw new UnauthorizedError("Invalid email or password");
  }

  const { token, expiresAt } = await createSession(user.id, meta);
  await setSessionCookie(token, expiresAt);

  await prisma.user.update({
    where: { id: user.id },
    data: { lastLoginAt: new Date() },
  });

  await recordAuditLog({
    userId: user.id,
    action: "auth.login",
    entityType: "User",
    entityId: user.id,
    ipAddress: meta.ipAddress,
    userAgent: meta.userAgent,
  });

  return {
    id: user.id,
    email: user.email,
    name: user.name,
    role: user.role.name,
  };
}

export async function logoutCurrentSession(
  userId?: string,
  meta: { ipAddress?: string; userAgent?: string } = {}
) {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (token) {
    await destroySessionByToken(token);
  }
  await clearSessionCookie();

  if (userId) {
    await recordAuditLog({
      userId,
      action: "auth.logout",
      entityType: "User",
      entityId: userId,
      ipAddress: meta.ipAddress,
      userAgent: meta.userAgent,
    });
  }
}
