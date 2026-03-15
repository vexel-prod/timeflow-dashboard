import { getDemoEntries } from "@/lib/timesheet/demo-data";

export type RawTimesheetEntry = {
  employee: string;
  team: string;
  project: string;
  date: string;
  submittedAt: string;
  hours: number;
  billable: boolean;
};

type SourcePayload = Record<string, unknown> | Array<Record<string, unknown>>;

function getEnv(name: string, fallback = "") {
  return process.env[name]?.trim() || fallback;
}

function previousDay(date = new Date()) {
  const target = new Date(date);
  target.setHours(0, 0, 0, 0);
  target.setDate(target.getDate() - 1);
  return target;
}

function formatIsoDate(value: Date) {
  return value.toISOString().slice(0, 10);
}

function lookUpString(record: Record<string, unknown>, keys: string[], fallback: string) {
  for (const key of keys) {
    const value = record[key];
    if (typeof value === "string" && value.trim()) {
      return value.trim();
    }
  }
  return fallback;
}

function lookUpNumber(record: Record<string, unknown>, keys: string[], fallback = 0) {
  for (const key of keys) {
    const value = record[key];
    if (typeof value === "number" && Number.isFinite(value)) {
      return value;
    }
    if (typeof value === "string" && value.trim()) {
      const parsed = Number(value);
      if (Number.isFinite(parsed)) {
        return parsed;
      }
    }
  }
  return fallback;
}

function lookUpBoolean(record: Record<string, unknown>, keys: string[], fallback = false) {
  for (const key of keys) {
    const value = record[key];
    if (typeof value === "boolean") {
      return value;
    }
    if (typeof value === "number") {
      return value > 0;
    }
    if (typeof value === "string") {
      return ["1", "true", "yes", "billable"].includes(value.toLowerCase());
    }
  }
  return fallback;
}

function extractRecords(payload: SourcePayload) {
  if (Array.isArray(payload)) {
    return payload;
  }

  const candidates = ["rows", "data", "items", "records", "result"];
  for (const candidate of candidates) {
    const value = payload[candidate];
    if (Array.isArray(value)) {
      return value.filter((item): item is Record<string, unknown> => typeof item === "object" && item !== null);
    }
  }

  return [];
}

function normalizeEntry(record: Record<string, unknown>): RawTimesheetEntry {
  const hours = lookUpNumber(record, ["hours", "durationHours", "workHours", "spent_hours", "spentHours"], 0);
  const minutes = lookUpNumber(record, ["minutes", "durationMinutes", "spent_minutes", "spentMinutes"], 0);

  return {
    employee: lookUpString(record, ["employee", "employeeName", "user", "userName", "person"], "Без имени"),
    team: lookUpString(record, ["team", "department", "group", "unit"], "Без команды"),
    project: lookUpString(record, ["project", "projectName", "taskGroup", "clientProject"], "Без проекта"),
    date: lookUpString(record, ["date", "workDate", "entryDate", "day"], formatIsoDate(previousDay())),
    submittedAt: lookUpString(record, ["submittedAt", "createdAt", "updatedAt", "timestamp"], new Date().toISOString()),
    hours: hours || minutes / 60,
    billable: lookUpBoolean(record, ["billable", "isBillable", "commercial"], false),
  };
}

async function requestRemoteEntries() {
  const apiUrl = getEnv("TIMESHEET_API_URL");
  if (!apiUrl) {
    return { entries: getDemoEntries(), sourceLabel: "Демо-набор", mode: "demo" as const };
  }

  const apiMethod = getEnv("TIMESHEET_API_METHOD", "POST").toUpperCase();
  const queryKey = getEnv("TIMESHEET_SQL_PARAM", "query");
  const dateFromKey = getEnv("TIMESHEET_DATE_FROM_PARAM", "dateFrom");
  const dateToKey = getEnv("TIMESHEET_DATE_TO_PARAM", "dateTo");
  const token = getEnv("TIMESHEET_API_TOKEN");
  const sqlQuery = getEnv("TIMESHEET_SQL_QUERY");
  const historyDays = Number(getEnv("TIMESHEET_LOOKBACK_DAYS", "14"));
  const dateTo = previousDay();
  const dateFrom = new Date(dateTo);
  dateFrom.setDate(dateFrom.getDate() - Math.max(historyDays - 1, 0));

  const headers: HeadersInit = {
    Accept: "application/json",
    "Content-Type": "application/json",
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const payload = {
    [queryKey]: sqlQuery,
    [dateFromKey]: formatIsoDate(dateFrom),
    [dateToKey]: formatIsoDate(dateTo),
  };

  const requestUrl =
    apiMethod === "GET"
      ? `${apiUrl}?${new URLSearchParams(
          Object.entries(payload).reduce<Record<string, string>>((acc, [key, value]) => {
            if (typeof value === "string" && value) {
              acc[key] = value;
            }
            return acc;
          }, {}),
        )}`
      : apiUrl;

  const response = await fetch(requestUrl, {
    method: apiMethod,
    headers,
    body: apiMethod === "GET" ? undefined : JSON.stringify(payload),
    next: { revalidate: 60 * 60 * 6, tags: ["timesheet-report"] },
  });

  if (!response.ok) {
    throw new Error(`Timesheet API returned ${response.status}`);
  }

  const json = (await response.json()) as SourcePayload;
  const entries = extractRecords(json).map(normalizeEntry);

  return {
    entries,
    sourceLabel: new URL(apiUrl).host,
    mode: "live" as const,
  };
}

export async function loadTimesheetEntries() {
  return requestRemoteEntries();
}
