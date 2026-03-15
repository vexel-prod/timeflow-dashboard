import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "TimeFlow Dashboard",
  description: "Дашборд по учету рабочего времени с интеграцией по Rest API и ежедневным обновлением.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html className="scroll-smooth" data-theme="business" lang="ru">
      <body className="m-0 min-w-80 bg-slate-950 font-sans">{children}</body>
    </html>
  );
}
