import type { Metadata, Viewport } from "next";
import { Diphylleia, Gowun_Batang } from "next/font/google";
import "./globals.css";

// 한글은 글자 묶음별로 나뉘어 필요한 것만 내려받으므로 미리 불러오지 않는다.
const display = Diphylleia({ weight: "400", preload: false, variable: "--display" });
const text = Gowun_Batang({ weight: ["400", "700"], preload: false, variable: "--text" });

export const metadata: Metadata = {
  title: { default: "타로", template: "%s | 타로" },
  description: "오늘의 카드 한 장, 또는 과거·현재·미래 세 장을 뽑아보는 타로",
};
export const viewport: Viewport = { themeColor: "#f6ecd8" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko" className={`${display.variable} ${text.variable}`}>
      <body>
        {children}
      </body>
    </html>
  );
}
