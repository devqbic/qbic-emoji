"use client";
import { useCanvasDrawData } from "@/app/(route)/hook/canvasMapHook";
import React, { useState, useMemo, useCallback, useEffect } from "react";
import { createPortal } from "react-dom";

// ✅ Debounce 함수 (입력 지연 최적화)
const debounce = (func: Function, delay: number) => {
  let timer: NodeJS.Timeout;
  return (...args: any) => {
    clearTimeout(timer);
    timer = setTimeout(() => func(...args), delay);
  };
};

export default function CanvasSearch() {
  const {
    canvasDrawData,
    setCopySearchData,
    recentSearchData,
    setRecentSearchData,
  } = useCanvasDrawData();
  const [searchQuery, setSearchQuery] = useState("");
  const [copiedEmoji, setCopiedEmoji] = useState<{
    emoji: string;
    x: number;
    y: number;
  } | null>(null);

  //const [recentEmojis, setRecentEmojis] = useState<string[]>([]);

  useEffect(() => {
    // 브라우저 로컬스토리지에서 기존 복사한 이모지 불러오기
    const storedEmojis = JSON.parse(
      localStorage.getItem("recentEmojis") || "[]"
    );
    setRecentSearchData(storedEmojis);

    //setRecentEmojis(storedEmojis);
  }, []);

  // ✅ 1초 후 알림을 자동으로 제거하는 useEffect
  useEffect(() => {
    if (copiedEmoji) {
      const timer = setTimeout(() => setCopiedEmoji(null), 1000);
      return () => clearTimeout(timer);
    }
  }, [copiedEmoji]);

  // ✅ Debounced 검색어 업데이트 (300ms 후 실행)
  const handleSearchChange = useCallback(
    debounce((e: React.ChangeEvent<HTMLInputElement>) => {
      setSearchQuery(e.target.value);
    }, 300),
    []
  );

  const filteredEmojis = useMemo(() => {
    if (!canvasDrawData || !Array.isArray(canvasDrawData)) return [];
    if (!searchQuery.trim()) return [];
    const normalizeText = (text: any) =>
      text
        ?.toLowerCase()
        .replace(/[\s&\-]+/g, "")
        .trim();

    const query = normalizeText(searchQuery);
    const result = canvasDrawData
      .filter((fItem) => {
        if (!fItem) return false;

        return (
          normalizeText(fItem.name)?.includes(query) ||
          normalizeText(fItem.short_name)?.includes(query) ||
          normalizeText(fItem.subcategory)?.includes(query) ||
          normalizeText(fItem.category)?.includes(query)
        );
      })
      .sort((a, b) => {
        const aScore =
          (normalizeText(a.name)?.includes(query) ? 4 : 0) +
          (normalizeText(a.short_name)?.includes(query) ? 3 : 0) +
          (normalizeText(a.subcategory)?.includes(query) ? 2 : 0) +
          (normalizeText(a.category)?.includes(query) ? 1 : 0);

        const bScore =
          (normalizeText(b.name)?.includes(query) ? 4 : 0) +
          (normalizeText(b.short_name)?.includes(query) ? 3 : 0) +
          (normalizeText(b.subcategory)?.includes(query) ? 2 : 0) +
          (normalizeText(b.category)?.includes(query) ? 1 : 0);

        const aIndex = Math.min(
          normalizeText(a.name)?.indexOf(query) ?? Infinity,
          normalizeText(a.short_name)?.indexOf(query) ?? Infinity,
          normalizeText(a.subcategory)?.indexOf(query) ?? Infinity,
          normalizeText(a.category)?.indexOf(query) ?? Infinity
        );

        const bIndex = Math.min(
          normalizeText(b.name)?.indexOf(query) ?? Infinity,
          normalizeText(b.short_name)?.indexOf(query) ?? Infinity,
          normalizeText(b.subcategory)?.indexOf(query) ?? Infinity,
          normalizeText(b.category)?.indexOf(query) ?? Infinity
        );

        return bScore - aScore || aIndex - bIndex;
      })
      .slice(0, 10);

    return result;
  }, [searchQuery, canvasDrawData]);
  const handleCopyEmoji = (emoji: string, x: number, y: number) => {
    navigator.clipboard.writeText(emoji);

    // ✅ 최근 복사한 이모지 배열 업데이트 (중복 제거 후 최대 10개 유지)
    const updatedEmojis = [
      emoji,
      ...recentSearchData.filter((e: any) => e !== emoji),
    ].slice(0, 10);

    setRecentSearchData(updatedEmojis);
    localStorage.setItem("recentEmojis", JSON.stringify(updatedEmojis));

    // ✅ copiedEmoji 상태 저장 (복사 알림 표시용)
    setCopiedEmoji({ emoji, x, y });
  };

  return (
    <div className="cursor-move absolute top-2 right-2 bg-white p-4 shadow-lg z-10 w-80 rounded-xl border border-gray-200">
      {/* ✅ 검색 입력창 */}
      <input
        type="text"
        placeholder="검색어를 입력하세요..."
        className="border border-gray-300 shadow-sm rounded-lg p-3 w-full text-sm focus:ring-2 focus:ring-blue-300 focus:outline-none"
        onChange={handleSearchChange} // ✅ Debounced 검색 적용
      />

      {/* ✅ 검색어가 없을 때 */}
      {!searchQuery.trim() && (
        <p className="text-xs text-gray-500 italic mt-3 text-center">
          원하는 검색어를 입력해보세요.
        </p>
      )}
      {/* ✅ 최근 복사한 이모지 표시 */}
      <div className="mt-4 p-3 border-t border-gray-200">
        <h4 className="text-xs text-gray-600 font-semibold">최근 복사 목록</h4>

        {recentSearchData && recentSearchData.length > 0 ? (
          <div
            style={{ fontFamily: "'Noto Color Emoji', Arial" }} // ✅ 폰트 적용
            className="flex flex-wrap gap-2 mt-2"
          >
            {recentSearchData.map((emoji: any, index: any) => (
              <button
                key={index}
                className="text-lg p-2 cursor-pointer rounded-lg border border-gray-300 bg-white hover:bg-gray-100 transition"
                onClick={(e) => handleCopyEmoji(emoji, e.clientX, e.clientY)}
              >
                {emoji}
              </button>
            ))}
          </div>
        ) : (
          <p className="text-xs text-center text-gray-500 italic mt-2">
            최근 복사 목록이 없습니다.
          </p>
        )}
      </div>

      {/* ✅ 필터링된 이모지 리스트 (최대 10개만 표시) */}
      {searchQuery.trim() &&
        (filteredEmojis.length ? (
          <ul className="flex flex-col mt-3 max-h-72 overflow-y-auto gap-y-2 border-t border-gray-200">
            {filteredEmojis.map((item: any, index: number) => (
              <li
                key={index}
                className="flex flex-col items-start p-4 rounded-lg border border-gray-200 shadow-sm transition-all hover:bg-gray-100"
              >
                <div className="flex items-center">
                  <span
                    style={{ fontFamily: "'Noto Color Emoji', Arial" }}
                    className="text-xl mr-4"
                  >
                    {item.emoji ? item.emoji : "❓"}
                  </span>
                  <span className="text-sm text-gray-700 font-medium">
                    {item.name || "이름 없음"}
                  </span>
                </div>

                {/* ✅ "복사하기" & "이동하기" 버튼 (더 넓게) */}
                <div className="flex justify-between w-full mt-3">
                  <button
                    className="w-5/12 text-center text-sm p-2 rounded-lg border border-gray-300 bg-gray-100 hover:bg-gray-200 transition"
                    onClick={(e) => {
                      navigator.clipboard.writeText(item.emoji || "");
                      // ✅ 최근 복사한 이모지 배열 업데이트 (중복 제거 후 최대 10개 유지)
                      const updatedEmojis = [
                        item.emoji,
                        ...recentSearchData.filter(
                          (e: any) => e !== item.emoji
                        ),
                      ].slice(0, 10);

                      setRecentSearchData(updatedEmojis);
                      localStorage.setItem(
                        "recentEmojis",
                        JSON.stringify(updatedEmojis)
                      );

                      // ✅ copiedEmoji 상태를 객체로 저장 (이모지 + 마우스 위치)
                      setCopiedEmoji({
                        emoji: item.emoji,
                        x: e.clientX + window.scrollX, // ✅ 화면 기준 X 좌표
                        y: e.clientY + window.scrollY, // ✅ 화면 기준 Y 좌표
                      });
                    }}
                  >
                    복사하기
                  </button>

                  <button
                    className="w-5/12 text-center text-sm p-2 rounded-lg border border-gray-300 bg-gray-100 hover:bg-gray-200 transition"
                    onClick={() => {
                      setCopySearchData(item);
                    }}
                  >
                    이동하기
                  </button>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-xs text-gray-500 italic mt-3 text-center">
            검색 결과가 없습니다.
          </p>
        ))}
      {/* ✅ 마우스 위치에 복사 알림 표시 (1초 뒤 자동 사라짐) */}
      {copiedEmoji &&
        createPortal(
          <div
            className="flex gap-x-2 fixed bg-black text-white text-sm px-4 py-2 rounded-lg shadow-lg transition-opacity duration-500"
            style={{
              top: `${copiedEmoji.y}px`, // ✅ 마우스 위치
              left: `${copiedEmoji.x}px`, // ✅ 마우스 위치
              transform: "translate(-50%, -50%)", // ✅ 위치 중앙 정렬
              pointerEvents: "none", // ✅ 클릭 방지
              zIndex: 9999, // ✅ 최상위로 배치
            }}
          >
            <span style={{ fontFamily: "'Noto Color Emoji', Arial" }}>
              {copiedEmoji.emoji}
            </span>{" "}
            <span>가 복사되었습니다!</span>
          </div>,
          document.body
        )}
    </div>
  );
}
