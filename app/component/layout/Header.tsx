"use client";
import { useState } from "react";

export default function EmojiHeader() {
  const [language, setLanguage] = useState("en");

  return (
    <header className="relative h-full flex items-center justify-between py-7 bg-gray-800 shadow-md text-white">
      {/* 제목: 중앙 정렬 */}
      <span className="absolute left-1/2 transform -translate-x-1/2 text-lg font-semibold">
        이모지 & 유니코드 모음 🤣
      </span>

      {/* 언어 선택 박스: 우측 정렬 */}
      {/* <select
        className="ml-auto bg-white text-blue-500 font-medium px-3 py-1 rounded-md outline-none border border-gray-300 cursor-pointer"
        value={language}
        onChange={(e) => setLanguage(e.target.value)}
      >
        <option value="en">English</option>
        <option value="ko">한국어</option>
      </select> */}
    </header>
  );
}
