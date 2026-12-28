import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { isDatabaseConfigured } from "@/lib/env";

export const dynamic = "force-dynamic";

export async function GET() {
  let dbStatus: "connected" | "unconfigured" | "error" = "unconfigured";

  if (isDatabaseConfigured()) {
    try {
      await prisma.$queryRaw`SELECT 1`;
      dbStatus = "connected";
    } catch {
      dbStatus = "error";
    }
  }

  const healthy = dbStatus !== "error";
  return NextResponse.json(
    {
      status: healthy ? "ok" : "degraded",
      service: "mero-digital-sathi",
      database: dbStatus,
      timestamp: new Date().toISOString(),
    },
    { status: healthy ? 200 : 503 }
  );
}
