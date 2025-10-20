/** @type {import('next').NextConfig} */
const nextConfig = {
  generateEtags: false, // ETag 비활성화 (CDN/로드 밸런서 캐시 관리)
  i18n: {
    // default는 잘못 입력한 것이 아닙니다. default를 제외하고 수정 해주세요.
    locales: ["default", "en", "ko"],
    defaultLocale: "default",
    localeDetection: false,
  },
  reactStrictMode: false,
  webpack: (config) => {
    config.module.rules.push({
      test: /\.geojson$/,
      type: "json",
    });
    return config;
  },
  eslint: {
    ignoreDuringBuilds: true, // 빌드 중 ESLint 오류 무시
  },
  trailingSlash: true,
  async headers() {
    return [
      {
        source: "/(.*)", // 모든 요청에 대해 적용
        headers: [
          {
            key: "X-Content-Type-Options",
            value: "nosniff", // MIME 타입 스니핑 방지
          },
          {
            key: "X-Frame-Options",
            value: "SAMEORIGIN", // 클릭재킹 방지
          },
        ],
      },
    ];
  },
};

export default nextConfig;
