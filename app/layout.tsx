import type { Metadata, Viewport } from "next";
import { Diphylleia, Gowun_Batang } from "next/font/google";
import "./globals.css";

// 한글은 글자 묶음별로 나뉘어 필요한 것만 내려받으므로 미리 불러오지 않는다.
const display = Diphylleia({ weight: "400", preload: false, variable: "--display" });
const text = Gowun_Batang({ weight: ["400", "700"], preload: false, variable: "--text" });

const title = "타로 | 오늘, 어떤 카드를 만날까요?";
const description = "오늘의 카드 한 장, 과거·현재·미래 세 장, 연애운과 나를 위한 질문까지. 마음이 가는 카드를 골라보세요.";

// 미리보기 그림은 app/opengraph-image.jpg를 Next가 알아서 넣는다 (만드는 법: mucha/og.mjs).
// og:url과 canonical은 일부러 넣지 않는다. 넣으면 결과 공유 링크가 첫 화면 주소로 바뀔 수 있다.
export const metadata: Metadata = {
  metadataBase: new URL("https://tarotart-omega.vercel.app"), // 도메인을 바꾸면 여기도 고친다.
  title: { default: title, template: "%s | 타로" },
  description,
  applicationName: "타로",
  appleWebApp: { title: "타로" },
  formatDetection: { telephone: false },
  openGraph: { type: "website", locale: "ko_KR", siteName: "타로", title, description },
  twitter: { card: "summary_large_image", title, description },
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
