import { unstable_cache, revalidateTag } from "next/cache";
import { buildDashboardData } from "@/lib/timesheet/report";

const getDashboardDataCached = unstable_cache(buildDashboardData, ["timesheet-dashboard"], {
  tags: ["timesheet-report"],
  revalidate: 60 * 60 * 6,
});

export async function getDashboardData() {
  return getDashboardDataCached();
}

export async function refreshDashboardData() {
  revalidateTag("timesheet-report", "max");
  return getDashboardDataCached();
}
