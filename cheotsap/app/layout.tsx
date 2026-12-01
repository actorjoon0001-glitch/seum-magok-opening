import type { Metadata, Viewport } from "next";
import { SITE } from "@/lib/site";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: SITE.title,
  description: SITE.description,
  keywords: ["소형주택", "모듈러주택", "농촌체류형쉼터", "전원주택", "집짓기", "시공사 견적", "건축 견적 비교", "첫삽"],
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "ko_KR",
    url: "/",
    siteName: SITE.name,
    title: SITE.title,
    description: SITE.description,
    // TODO: 실제 OG 이미지(1200x630)로 public/og-image.png 를 교체하세요.
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "첫삽 - 집 짓다 10년 늙지 마세요" }],
  },
  twitter: {
    card: "summary_large_image",
    title: SITE.title,
    description: SITE.description,
    images: ["/og-image.png"],
  },
  // 파비콘: app/icon.svg (Next.js 가 자동 연결). 애플 아이콘이 필요하면 app/apple-icon.png 를 추가하세요.
  robots: { index: true, follow: true },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  themeColor: "#0f1f3d",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko">
      <head>
        <link rel="preconnect" href="https://cdn.jsdelivr.net" crossOrigin="" />
        <link
          rel="stylesheet"
          href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
