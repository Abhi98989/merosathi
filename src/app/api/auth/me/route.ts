import { handleApiError, ok } from "@/lib/http";
import { getCurrentUser } from "@/modules/auth/session";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return ok({ user: null });
    }
    return ok({
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        permissions: Array.from(user.permissions),
      },
    });
  } catch (err) {
    return handleApiError(err);
  }
}
