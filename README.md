# TimeFlow Dashboard

Веб-дашборд для учета рабочего времени с мобильной адаптацией, интеграцией по Rest API и ежедневным обновлением до предыдущего дня.

## Что внутри

- `Next.js 16`, `React 19`, `TypeScript`, `Tailwind CSS 4`
- server-side загрузка данных из внешней системы учёта рабочего времени
- fallback на демо-набор данных, пока API не подключен
- ежедневное cron-обновление через `/api/cron/refresh`
- JSON endpoint `/api/report` для встраивания в другие системы

## Как запустить

```bash
npm install
npm run dev
```

Открыть [http://localhost:3000](http://localhost:3000).

## Настройка интеграции

Скопируй `.env.example` в `.env.local` и укажи:

- `TIMESHEET_API_URL`: endpoint вашего Rest API
- `TIMESHEET_API_METHOD`: `GET` или `POST`
- `TIMESHEET_API_TOKEN`: bearer token, если нужен
- `TIMESHEET_SQL_QUERY`: SQL, который сервер API выполнит внутри себя
- `TIMESHEET_SQL_PARAM`: имя поля для SQL в query/body
- `TIMESHEET_DATE_FROM_PARAM`, `TIMESHEET_DATE_TO_PARAM`: имена полей диапазона дат
- `TIMESHEET_LOOKBACK_DAYS`: глубина отчета в днях
- `CRON_SECRET`: секрет для вызова cron endpoint

Поддерживаются разные названия полей в ответе API. Нормализатор подхватывает типовые варианты:

- сотрудник: `employee`, `employeeName`, `user`, `userName`
- команда: `team`, `department`, `group`
- проект: `project`, `projectName`, `clientProject`
- дата: `date`, `workDate`, `entryDate`
- время: `hours`, `durationHours`, `minutes`, `durationMinutes`

## Публикация

Проект готов под Vercel. Файл `vercel.json` запускает ежедневный refresh:

- `0 5 * * *` UTC вызывает `/api/cron/refresh`

Если используешь другой хостинг, достаточно дергать этот endpoint по расписанию и передавать:

```http
Authorization: Bearer <CRON_SECRET>
```
