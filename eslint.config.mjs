import { dirname } from "path";
import { fileURLToPath } from "url";
import { FlatCompat } from "@eslint/eslintrc";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const compat = new FlatCompat({
  baseDirectory: __dirname,
});

const eslintConfig = [
  ...compat.extends("next/core-web-vitals", "next/typescript"),
  {
    rules: {
      "prefer-const": "off", // let을 사용해도 오류 X
      "react-hooks/exhaustive-deps": "off", // React Hook 의존성 검사 비활성화
      "@typescript-eslint/no-explicit-any": "off", // any 타입 사용을 허용
      "@typescript-eslint/no-unused-vars": "off", // 사용하지 않는 변수 체크 안 함
      "@typescript-eslint/strict-boolean-expressions": "off", // 엄격한 boolean 체크 비활성화
      "@typescript-eslint/no-empty-interface": "off", // 빈 인터페이스 경고 안 뜨게
      "@typescript-eslint/no-require-imports": "off", // require() 허용
      "@typescript-eslint/no-unused-vars": "off", // 미사용 변수 체크 해제
      "@typescript-eslint/no-inferrable-types": "off", // 불필요한 타입 선언 허용
      "react/no-unescaped-entities": "off", // JSX에서 따옴표나 특수문자 오류 안 나게
    },
  },
];

export default eslintConfig;
