"use client";
import { useCanvasLegend } from "@/app/(route)/hook/canvasMapHook"; // Zustand 스토어 가져오기
import { useEffect, useState } from "react";
import GoogleAd from "../GoogleAd";

export default function CanvasLegend() {
  const { category, setCategory } = useCanvasLegend(); // Zustand에서 category 가져오기
  const [legendItems, setLegendItems] = useState(category); // ✅ 로컬 상태 추가
  const [isExpanded, setIsExpanded] = useState(false); // ✅ 접기/펼치기 상태 추가

  useEffect(() => {
    setLegendItems(category);
  }, [category]);
  useEffect(() => {
    if (legendItems.length !== 9) {
      setIsExpanded(true);
    }
  }, [legendItems]);

  const handleClick = (clickedItem: any) => {
    const updatedCategory = legendItems.map((item: any) => ({
      ...item,
      clickFlag: item === clickedItem, // 클릭한 아이템만 true, 나머지는 false
    }));
    setCategory(updatedCategory);
  };

  // if (
  //   !legendItems.length ||
  //   legendItems[0].name === null ||
  //   legendItems[0].x === null ||
  //   legendItems[0].y === null
  // ) {
  //   return null;
  // }

  // ✅ 동적으로 높이 조절 (최소 50px ~ 최대 아이템 개수 * 36px)
  const calculatedHeight = isExpanded
    ? Math.min(legendItems?.length * 56, 700)
    : 0;

  return (
    legendItems && (
      <div className="cursor-move absolute top-2 left-2 bg-white p-4 shadow-lg z-10 rounded-xl border border-gray-200 w-[300px]">
        {/* ✅ 제목 및 접기/펼치기 버튼 */}
        <div className="flex justify-between items-center cursor-pointer mb-2">
          <h3 className="text-lg font-bold text-gray-800 tracking-wide">
            🏷️ 그룹 목록
          </h3>
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="text-gray-500 hover:text-gray-700 transition w-7 h-7 flex items-center justify-center rounded-full bg-gray-100 hover:bg-gray-200"
          >
            {/* ✅ SVG 아이콘 스타일 조정 */}
            {isExpanded ? (
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="w-5 h-5"
              >
                <path d="M18 15l-6-6-6 6"></path>
              </svg>
            ) : (
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="w-5 h-5"
              >
                <path d="M6 9l6 6 6-6"></path>
              </svg>
            )}
          </button>
        </div>

        {/* ✅ 안내 문구 (작고 은은하게) */}
        <p className="text-xs text-gray-500 italic mb-3">
          클릭하면 해당 그룹 위치로 이동합니다.
        </p>

        {/* ✅ 동적 높이 조절 */}
        <ul
          className="overflow-hidden transition-all duration-300 ease-in-out"
          style={{ maxHeight: `${calculatedHeight}px` }}
        >
          {legendItems.map((item: any, index: number) => (
            <li
              key={index}
              className={`flex items-center justify-between p-2 rounded-lg transition-all cursor-pointer ${
                item.clickFlag
                  ? "bg-blue-50 border border-blue-300 shadow-sm"
                  : "hover:bg-gray-100"
              }`} // ✅ 선택된 항목 강조
              onClick={() => handleClick(item)}
            >
              {/* ✅ 컬러 박스 (조금 더 크고 둥글게) */}
              {/* <span
                className="w-6 h-6 rounded-full inline-block mr-3 border border-gray-300 shadow-sm"
                style={{ backgroundColor: item.color }}
              ></span> */}

              {/* ✅ 그룹명 (좀 더 강조) */}
              <span className="text-sm font-medium text-gray-700">
                {item.name}
              </span>
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width={20}
                height={20}
                viewBox="0 0 24 24"
                fill="none"
                stroke={"#017de9"}
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="cursor-pointer transition-transform transform hover:scale-110"
              >
                <path d="M4 12h16M12 4l8 8-8 8" />
              </svg>
            </li>
          ))}

          <div className="h-[20px]"></div>
          <GoogleAd />
        </ul>
      </div>
    )
  );
}
