import { NextResponse } from "next/server";
import { refreshDashboardData } from "@/lib/timesheet/cache";

function isAuthorized(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret) {
    return true;
  }

  const authHeader = request.headers.get("authorization");
  return authHeader === `Bearer ${secret}`;
}

export async function GET(request: Request) {
  if (!isAuthorized(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const report = await refreshDashboardData();

  return NextResponse.json({
    ok: true,
    refreshedAt: new Date().toISOString(),
    source: report.sourceLabel,
    mode: report.modeLabel,
  });
}
