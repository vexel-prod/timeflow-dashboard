"use client";

import { motion } from "framer-motion";
import type { DashboardData } from "@/lib/timesheet/report";

type DashboardViewProps = {
  dashboard: DashboardData;
};

function formatHours(value: number) {
  return `${value.toFixed(1)} ч`;
}

function formatPercent(value: number) {
  return `${value.toFixed(0)}%`;
}

const containerVariants = {
  hidden: { opacity: 0, y: 24 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.45,
      staggerChildren: 0.08,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 18 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.4 } },
};

export function DashboardView({ dashboard }: DashboardViewProps) {
  return (
    <motion.main
      animate="visible"
      className="min-h-screen bg-slate-950 text-slate-50"
      id="top"
      initial="hidden"
      variants={containerVariants}
    >
      <div className="relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,_rgba(34,211,238,0.18),_transparent_28%),radial-gradient(circle_at_80%_20%,_rgba(244,114,182,0.16),_transparent_22%),radial-gradient(circle_at_bottom,_rgba(250,204,21,0.12),_transparent_30%)]" />
        <div className="relative mx-auto flex w-full max-w-7xl flex-col gap-5 px-4 py-4 sm:px-6 sm:py-6 lg:px-8 lg:py-8">
          <motion.section
            className="overflow-hidden rounded-4xl border border-white/10 bg-white/6 shadow-2xl shadow-cyan-950/30 backdrop-blur-xl"
            variants={itemVariants}
          >
            <div className="grid gap-6 p-5 sm:p-7 lg:grid-cols-[minmax(0,1.15fr)_24rem] lg:p-8">
              <div className="flex flex-col gap-5">
                <div className="badge badge-outline badge-info h-8 gap-2 rounded-full border-white/15 bg-white/8 px-3 text-xs font-semibold uppercase tracking-[0.28em] text-cyan-100">
                  TimeFlow Dashboard
                </div>

                <div className="max-w-2xl space-y-3">
                  <h1 className="text-balance text-3xl font-semibold leading-tight tracking-tight text-white sm:text-4xl lg:text-5xl">
                    Учёт рабочего времени в виде спокойного, современного и понятного дашборда.
                  </h1>
                  <p className="max-w-xl text-sm leading-7 text-slate-300 sm:text-base">
                    Веб-панель тянет данные по Rest API, считает картину до предыдущего дня и остаётся удобной как на
                    ноутбуке, так и на телефоне.
                  </p>
                </div>

                <div className="flex flex-wrap gap-3">
                  <a className="btn btn-info rounded-full px-5 text-slate-950 hover:translate-y-[-1px]" href="#report">
                    Смотреть отчёт
                  </a>
                  <a className="btn btn-ghost rounded-full border border-white/15 bg-white/6 px-5 text-white hover:bg-white/10" href="/api/report">
                    JSON API
                  </a>
                </div>

                <div className="grid gap-3 sm:grid-cols-3">
                  {[
                    { label: "Источник", value: dashboard.sourceLabel },
                    { label: "Период", value: dashboard.periodLabel },
                    { label: "Обновлено", value: dashboard.lastUpdatedLabel },
                  ].map((item) => (
                    <div
                      className="rounded-3xl border border-white/10 bg-black/20 px-4 py-4 shadow-lg shadow-black/10"
                      key={item.label}
                    >
                      <p className="text-xs uppercase tracking-[0.22em] text-slate-400">{item.label}</p>
                      <p className="mt-2 text-sm font-medium leading-6 text-slate-100">{item.value}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="grid gap-3">
                <div className="rounded-4xl border border-cyan-300/20 bg-gradient-to-br from-cyan-300/20 via-sky-400/12 to-transparent p-5 shadow-lg shadow-cyan-950/30">
                  <p className="text-xs uppercase tracking-[0.22em] text-cyan-100/80">Срез на вчера</p>
                  <p className="mt-3 text-4xl font-semibold tracking-tight text-white">{formatHours(dashboard.summary.totalHours)}</p>
                  <p className="mt-2 text-sm leading-6 text-slate-300">Общее списание часов команды за выбранный период.</p>
                </div>

                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-2">
                  {[
                    {
                      label: "Утилизация",
                      value: formatPercent(dashboard.summary.utilizationRate),
                      tone: "from-emerald-300/20",
                    },
                    {
                      label: "Billable",
                      value: formatPercent(dashboard.summary.billableShare),
                      tone: "from-fuchsia-300/20",
                    },
                    {
                      label: "Сотрудники",
                      value: String(dashboard.summary.peopleCount),
                      tone: "from-amber-300/20",
                    },
                    {
                      label: "Просрочка",
                      value: String(dashboard.summary.lateEntries),
                      tone: "from-rose-300/20",
                    },
                  ].map((item) => (
                    <div
                      className={`rounded-3xl border border-white/10 bg-gradient-to-br ${item.tone} to-white/5 px-4 py-4`}
                      key={item.label}
                    >
                      <p className="text-xs uppercase tracking-[0.22em] text-slate-400">{item.label}</p>
                      <p className="mt-2 text-2xl font-semibold text-white">{item.value}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </motion.section>

          <div className="grid gap-5 xl:grid-cols-[minmax(0,1.4fr)_minmax(18rem,0.9fr)]" id="report">
            <motion.section
              className="rounded-4xl border border-white/10 bg-white/6 p-5 shadow-2xl shadow-slate-950/20 backdrop-blur-xl sm:p-6"
              variants={itemVariants}
            >
              <div className="mb-5 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <p className="text-xs uppercase tracking-[0.22em] text-sky-200/80">Динамика</p>
                  <h2 className="mt-2 text-2xl font-semibold tracking-tight text-white">Тренд часов за последние дни</h2>
                </div>
                <p className="max-w-sm text-sm leading-6 text-slate-300">Спокойная шкала без визуального шума, нормальная и на мобильном.</p>
              </div>

              <div className="grid auto-cols-[minmax(3.5rem,1fr)] grid-flow-col gap-3 overflow-x-auto pb-1">
                {dashboard.dailyTrend.map((day) => (
                  <div className="flex min-w-14 flex-col items-center gap-3" key={day.date}>
                    <span className="text-xs text-slate-400">{day.hours.toFixed(1)}</span>
                    <div className="flex h-52 w-full items-end rounded-3xl border border-white/8 bg-black/20 p-2">
                      <motion.div
                        animate={{ height: `${Math.max(day.intensity, 10)}%` }}
                        className="w-full rounded-2xl bg-gradient-to-t from-cyan-300 via-sky-400 to-fuchsia-300"
                        initial={{ height: "0%" }}
                        transition={{ duration: 0.6, ease: "easeOut" }}
                      />
                    </div>
                    <span className="text-xs text-slate-300">{day.label}</span>
                  </div>
                ))}
              </div>
            </motion.section>

            <motion.section
              className="rounded-4xl border border-white/10 bg-white/6 p-5 shadow-2xl shadow-slate-950/20 backdrop-blur-xl sm:p-6"
              variants={itemVariants}
            >
              <div className="mb-5">
                <p className="text-xs uppercase tracking-[0.22em] text-sky-200/80">Команды</p>
                <h2 className="mt-2 text-2xl font-semibold tracking-tight text-white">Нагрузка по подразделениям</h2>
              </div>

              <div className="space-y-3">
                {dashboard.teamLoad.map((team) => (
                  <div className="rounded-3xl border border-white/10 bg-black/20 p-4" key={team.name}>
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-base font-medium text-white">{team.name}</p>
                        <p className="mt-1 text-sm text-slate-400">
                          {formatHours(team.hours)} • {team.people} чел.
                        </p>
                      </div>
                      <span className="badge badge-outline rounded-full border-white/15 px-3 py-3 text-slate-200">
                        {formatPercent(team.utilization)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </motion.section>
          </div>

          <div className="grid gap-5 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
            <motion.section
              className="rounded-4xl border border-white/10 bg-white/6 p-5 shadow-2xl shadow-slate-950/20 backdrop-blur-xl sm:p-6"
              variants={itemVariants}
            >
              <div className="mb-5">
                <p className="text-xs uppercase tracking-[0.22em] text-sky-200/80">Проекты</p>
                <h2 className="mt-2 text-2xl font-semibold tracking-tight text-white">Куда уходит время</h2>
              </div>

              <div className="space-y-4">
                {dashboard.projectMix.map((project) => (
                  <div className="space-y-2" key={project.name}>
                    <div className="flex items-center justify-between gap-3">
                      <p className="text-sm font-medium text-slate-100">{project.name}</p>
                      <p className="text-sm text-slate-300">{formatHours(project.hours)}</p>
                    </div>
                    <div className="h-3 rounded-full bg-white/8">
                      <div
                        className="h-3 rounded-full bg-gradient-to-r from-cyan-300 via-sky-400 to-fuchsia-300"
                        style={{ width: `${project.share}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </motion.section>

            <motion.section
              className="rounded-4xl border border-white/10 bg-white/6 p-5 shadow-2xl shadow-slate-950/20 backdrop-blur-xl sm:p-6"
              variants={itemVariants}
            >
              <div className="mb-5 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <p className="text-xs uppercase tracking-[0.22em] text-sky-200/80">Сотрудники</p>
                  <h2 className="mt-2 text-2xl font-semibold tracking-tight text-white">Топ по часам</h2>
                </div>
                <p className="max-w-sm text-sm leading-6 text-slate-300">Показываем часы и число поздних записей без перегруженных таблиц.</p>
              </div>

              <div className="space-y-3">
                {dashboard.people.map((person) => (
                  <div
                    className="grid grid-cols-[minmax(0,1.1fr)_auto] gap-3 rounded-3xl border border-white/10 bg-black/20 p-4 sm:grid-cols-[minmax(0,1fr)_9rem_7rem_4rem]"
                    key={person.name}
                  >
                    <div>
                      <p className="text-sm font-medium text-white">{person.name}</p>
                      <p className="mt-1 text-xs uppercase tracking-[0.18em] text-slate-500 sm:hidden">{person.team}</p>
                    </div>
                    <p className="hidden text-sm text-slate-300 sm:block">{person.team}</p>
                    <p className="text-right text-sm text-slate-200 sm:text-left">{formatHours(person.hours)}</p>
                    <p className="text-right text-sm text-slate-400">{person.lateEntries}</p>
                  </div>
                ))}
              </div>
            </motion.section>
          </div>

          <motion.section
            className="rounded-4xl border border-white/10 bg-white/6 p-5 shadow-2xl shadow-slate-950/20 backdrop-blur-xl sm:p-6"
            variants={itemVariants}
          >
            <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_22rem]">
              <div>
                <p className="text-xs uppercase tracking-[0.22em] text-sky-200/80">Интеграция</p>
                <h2 className="mt-2 text-2xl font-semibold tracking-tight text-white">Как это работает</h2>

                <div className="mt-5 grid gap-3 sm:grid-cols-2">
                  {[
                    "Запрос к Rest API системы учёта времени с SQL-параметрами и диапазоном дат.",
                    "Нормализация ответа сервера независимо от названий колонок.",
                    "Публикация web-отчёта и регулярное обновление по cron.",
                    "Адаптивный интерфейс для ноутбука, планшета и телефона.",
                  ].map((step, index) => (
                    <div className="rounded-3xl border border-white/10 bg-black/20 p-4" key={step}>
                      <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Шаг {index + 1}</p>
                      <p className="mt-2 text-sm leading-6 text-slate-200">{step}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-4xl border border-white/10 bg-gradient-to-br from-white/8 to-white/4 p-5">
                <div className="badge badge-warning rounded-full border-0 px-3 py-3 text-slate-950">{dashboard.modeLabel}</div>
                <p className="mt-4 text-base font-medium text-white">Состояние источника данных</p>
                <p className="mt-2 text-sm leading-7 text-slate-300">{dashboard.integrationHint}</p>
                <div className="mt-5 flex flex-wrap gap-3">
                  <a className="btn btn-sm btn-info rounded-full text-slate-950" href="/api/report">
                    Открыть API
                  </a>
                  <a className="btn btn-sm btn-ghost rounded-full border border-white/15 bg-white/6 text-white hover:bg-white/10" href="#top">
                    Наверх
                  </a>
                </div>
              </div>
            </div>
          </motion.section>
        </div>
      </div>
    </motion.main>
  );
}
