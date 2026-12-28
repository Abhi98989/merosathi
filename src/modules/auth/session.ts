import crypto from "crypto";
import { cookies } from "next/headers";
import { prisma } from "@/lib/db";
import { getEnv, isDatabaseConfigured } from "@/lib/env";
import { AuthenticatedUser, resolveEffectivePermissions } from "./permissions";

export const SESSION_COOKIE_NAME = "mds_session";

export function generateSessionToken(): string {
  return crypto.randomBytes(32).toString("hex");
}

export function hashSessionToken(token: string): string {
  const secret = getEnv().SESSION_SECRET;
  return crypto.createHmac("sha256", secret).update(token).digest("hex");
}

export async function createSession(
  userId: string,
  meta: { ipAddress?: string; userAgent?: string } = {}
): Promise<{ token: string; expiresAt: Date }> {
  const token = generateSessionToken();
  const tokenHash = hashSessionToken(token);
  const ttlHours = getEnv().SESSION_TTL_HOURS;
  const expiresAt = new Date(Date.now() + ttlHours * 60 * 60 * 1000);

  await prisma.session.create({
    data: {
      tokenHash,
      userId,
      expiresAt,
      ipAddress: meta.ipAddress,
      userAgent: meta.userAgent,
    },
  });

  return { token, expiresAt };
}

export async function setSessionCookie(token: string, expiresAt: Date): Promise<void> {
  const env = getEnv();
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: env.COOKIE_SECURE || env.NODE_ENV === "production",
    path: "/",
    expires: expiresAt,
  });
}

export async function clearSessionCookie(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE_NAME);
}

export async function destroySessionByToken(token: string): Promise<void> {
  if (!isDatabaseConfigured()) return;
  const tokenHash = hashSessionToken(token);
  await prisma.session.deleteMany({ where: { tokenHash } });
}

export async function getCurrentUser(): Promise<AuthenticatedUser | null> {
  if (!isDatabaseConfigured()) return null;

  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!token) return null;

  const tokenHash = hashSessionToken(token);
  const session = await prisma.session.findUnique({
    where: { tokenHash },
    include: {
      user: {
        include: {
          role: {
            include: {
              permissions: { include: { permission: true } },
            },
          },
          permissionOverrides: { include: { permission: true } },
        },
      },
    },
  });

  if (!session) return null;
  if (session.expiresAt <= new Date() || !session.user.isActive) {
    await prisma.session.deleteMany({ where: { id: session.id } }).catch(() => {});
    return null;
  }

  const rolePermKeys = session.user.role.permissions.map((rp) => rp.permission.key);
  const overrides = session.user.permissionOverrides.map((ov) => ({
    key: ov.permission.key,
    granted: ov.granted,
  }));

  return {
    id: session.user.id,
    email: session.user.email,
    name: session.user.name,
    role: session.user.role.name,
    permissions: resolveEffectivePermissions(session.user.role.name, rolePermKeys, overrides),
  };
}
