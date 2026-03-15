import { NextResponse } from "next/server";
import { getDashboardData } from "@/lib/timesheet/cache";

export async function GET() {
  const report = await getDashboardData();
  return NextResponse.json(report);
}
