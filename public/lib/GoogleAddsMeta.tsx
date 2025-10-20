import Script from "next/script";

export default function GoogleAdsMeta() {
  return (
    <>
      <Script
        async
        src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-5310444280099809"
        crossOrigin="anonymous"
      />
    </>
  );
}
