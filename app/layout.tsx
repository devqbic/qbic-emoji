import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import GoogleAnalytics from "@/public/lib/GoogleAnalytics";
import GoogleAdsMeta from "@/public/lib/GoogleAddsMeta";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "이모지 | 유니코드 - 모든 기호 & 이모지 모음",
  description:
    "유니코드(Unicode) 문자와 기호를 검색하고 복사하세요! 이모지, 특수 문자, 기호, 화살표, 수학 기호 등을 한 곳에서 쉽게 찾을 수 있습니다.",
  keywords: [
    "유니코드",
    "unicode",
    "이모지",
    "emoji",
    "기호",
    "symbols",
    "특수 문자",
    "text symbols",
    "문자 기호",
    "수학 기호",
    "화살표 기호",
    "text emoji",
    "문자 코드",
    "텍스트 이모티콘",
    "text emoticon",
  ],
  authors: [{ name: "qbicware", url: "https://emoji.qbicware.com/" }],
  openGraph: {
    title: "이모지 | 유니코드 - 모든 기호 & 이모지 모음",
    description:
      "유니코드(Unicode) 문자와 기호를 검색하고 복사하세요! 이모지, 특수 문자, 기호, 화살표, 수학 기호 등을 한 곳에서 쉽게 찾을 수 있습니다.",
    url: "https://emoji.qbicware.com/",
    siteName: "QBicUnicode",
    images: [
      {
        url: "https://emoji.qbicware.com/favicon.ico",
        width: 1200,
        height: 630,
        alt: "유니코드 검색 사이트",
      },
    ],
    locale: "ko_KR",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "이모지 | 유니코드 - 모든 기호 & 이모지 모음",
    description:
      "유니코드(Unicode) 문자와 기호를 검색하고 복사하세요! 이모지, 특수 문자, 기호, 화살표, 수학 기호 등을 한 곳에서 쉽게 찾을 수 있습니다.",
    images: ["https://emoji.qbicware.com/favicon.ico"],
  },
  alternates: {
    canonical: "https://emoji.qbicware.com/",
  },
  robots: {
    index: true, // 검색 엔진에 노출 허용
    follow: true, // 링크 따라가기 허용
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko">
      <head>
        {/* Viewport 설정 */}
        {/* <meta name="viewport" content="width=device-width, initial-scale=1.0" /> */}
      </head>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        {/* Google Analytics 및 광고 스크립트 */}
        {process.env.NEXT_PUBLIC_GOOGLE_ANALYTICS && (
          <GoogleAnalytics gaId={process.env.NEXT_PUBLIC_GOOGLE_ANALYTICS} />
        )}
        <GoogleAdsMeta />
        {/* <meta name="google-adsense-account" content="ca-pub-5310444280099809" /> */}
        {children}
      </body>
    </html>
  );
}
