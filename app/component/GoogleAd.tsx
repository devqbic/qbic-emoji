"use client";
import Script from "next/script";

export default function GoogleAd() {
  return (
    <div className="flex flex-col w-full h-full items-center bg-white overflow-hidden">
      {/* Google AdSense 광고 */}
      <ins
        className="adsbygoogle"
        style={{ display: "inline-block", width: "250px", height: "120px" }}
        data-ad-client="ca-pub-5310444280099809"
        data-ad-slot="4684408518"
        // data-ad-format="auto"
      ></ins>

      {/* ✅ Google AdSense 초기화 코드 실행 */}
      <Script
        id="adsbygoogle-init"
        dangerouslySetInnerHTML={{
          __html: `(adsbygoogle = window.adsbygoogle || []).push({});`,
        }}
      />
    </div>
  );
}
