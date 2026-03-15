import { DashboardView } from "@/app/sections/dashboard-view";
import { getDashboardData } from "@/lib/timesheet/cache";

export async function HomePage() {
  const dashboard = await getDashboardData();

  return <DashboardView dashboard={dashboard} />;
}
