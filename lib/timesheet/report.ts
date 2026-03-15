import { loadTimesheetEntries, RawTimesheetEntry } from "@/lib/timesheet/api";

type PersonSummary = {
  name: string;
  team: string;
  hours: number;
  lateEntries: number;
};

type TeamSummary = {
  name: string;
  hours: number;
  people: number;
  utilization: number;
};

type ProjectSummary = {
  name: string;
  hours: number;
  share: number;
};

type DailyTrendPoint = {
  date: string;
  label: string;
  hours: number;
  intensity: number;
};

export type DashboardData = {
  sourceLabel: string;
  periodLabel: string;
  lastUpdatedLabel: string;
  modeLabel: string;
  integrationHint: string;
  summary: {
    totalHours: number;
    peopleCount: number;
    utilizationRate: number;
    billableShare: number;
    lateEntries: number;
  };
  dailyTrend: DailyTrendPoint[];
  teamLoad: TeamSummary[];
  projectMix: ProjectSummary[];
  people: PersonSummary[];
};

function formatDateLabel(value: Date) {
  return new Intl.DateTimeFormat("ru-RU", { day: "2-digit", month: "short" }).format(value);
}

function formatDateTimeLabel(value: Date) {
  return new Intl.DateTimeFormat("ru-RU", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(value);
}

function previousDay(date = new Date()) {
  const target = new Date(date);
  target.setHours(0, 0, 0, 0);
  target.setDate(target.getDate() - 1);
  return target;
}

function isLateEntry(entry: RawTimesheetEntry) {
  const workDate = new Date(`${entry.date}T00:00:00`);
  const submittedAt = new Date(entry.submittedAt);
  const deadline = new Date(workDate);
  deadline.setDate(deadline.getDate() + 1);
  deadline.setHours(0, 0, 0, 0);
  return submittedAt.getTime() >= deadline.getTime();
}

export async function buildDashboardData(): Promise<DashboardData> {
  const { entries, sourceLabel, mode } = await loadTimesheetEntries();
  const lastDate = previousDay();
  const lastDateIso = lastDate.toISOString().slice(0, 10);
  const filteredEntries = entries.filter((entry) => entry.date <= lastDateIso);

  const uniquePeople = new Set(filteredEntries.map((entry) => entry.employee));
  const totalHours = filteredEntries.reduce((sum, entry) => sum + entry.hours, 0);
  const billableHours = filteredEntries.reduce((sum, entry) => sum + (entry.billable ? entry.hours : 0), 0);
  const lateEntries = filteredEntries.filter(isLateEntry).length;

  const dates = [...new Set(filteredEntries.map((entry) => entry.date))].sort();
  const peopleCount = uniquePeople.size;
  const availableHours = peopleCount * dates.length * 8;

  const dailyTrendRaw = dates.map((date) => {
    const hours = filteredEntries.filter((entry) => entry.date === date).reduce((sum, entry) => sum + entry.hours, 0);
    return { date, hours };
  });

  const maxDailyHours = Math.max(...dailyTrendRaw.map((entry) => entry.hours), 1);

  const dailyTrend = dailyTrendRaw.map((entry) => ({
    date: entry.date,
    label: formatDateLabel(new Date(`${entry.date}T00:00:00`)),
    hours: entry.hours,
    intensity: (entry.hours / maxDailyHours) * 100,
  }));

  const teamMap = new Map<string, { hours: number; people: Set<string> }>();
  const projectMap = new Map<string, number>();
  const peopleMap = new Map<string, PersonSummary>();

  for (const entry of filteredEntries) {
    const late = isLateEntry(entry) ? 1 : 0;
    const teamItem = teamMap.get(entry.team) ?? { hours: 0, people: new Set<string>() };
    teamItem.hours += entry.hours;
    teamItem.people.add(entry.employee);
    teamMap.set(entry.team, teamItem);

    projectMap.set(entry.project, (projectMap.get(entry.project) ?? 0) + entry.hours);

    const personItem = peopleMap.get(entry.employee) ?? {
      name: entry.employee,
      team: entry.team,
      hours: 0,
      lateEntries: 0,
    };
    personItem.hours += entry.hours;
    personItem.lateEntries += late;
    peopleMap.set(entry.employee, personItem);
  }

  const teamLoad = [...teamMap.entries()]
    .map(([name, item]) => ({
      name,
      hours: item.hours,
      people: item.people.size,
      utilization: item.people.size && dates.length ? (item.hours / (item.people.size * dates.length * 8)) * 100 : 0,
    }))
    .sort((left, right) => right.hours - left.hours);

  const projectMix = [...projectMap.entries()]
    .map(([name, hours]) => ({
      name,
      hours,
      share: totalHours ? (hours / totalHours) * 100 : 0,
    }))
    .sort((left, right) => right.hours - left.hours)
    .slice(0, 5);

  const people = [...peopleMap.values()].sort((left, right) => right.hours - left.hours).slice(0, 8);
  const firstDate = dates[0] ?? lastDateIso;
  const finalDate = dates[dates.length - 1] ?? lastDateIso;

  return {
    sourceLabel,
    periodLabel: `${firstDate} -> ${finalDate}`,
    lastUpdatedLabel: formatDateTimeLabel(new Date()),
    modeLabel: mode === "live" ? "Live API mode" : "Demo mode",
    integrationHint:
      mode === "live"
        ? "Подключено к внешнему Rest API. Для ежедневного обновления используй cron endpoint и секрет."
        : "Пока env не настроены, интерфейс работает на демо-данных. После подключения API визуал останется тем же.",
    summary: {
      totalHours,
      peopleCount,
      utilizationRate: availableHours ? (totalHours / availableHours) * 100 : 0,
      billableShare: totalHours ? (billableHours / totalHours) * 100 : 0,
      lateEntries,
    },
    dailyTrend,
    teamLoad,
    projectMix,
    people,
  };
}
