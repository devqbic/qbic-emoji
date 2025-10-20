"use client";
import { useState, useEffect } from "react";
import emojiData from "../util/data/en_emojiData.json";
import { Loading } from "./common";
//import { downloadCsv, jsonToCsv } from "../util/transferFileFormat";
function escapeCsvValue(value: any): string {
  if (value === null || value === undefined) {
    return ""; // NULL 값은 빈 문자열로 처리
  }
  let str = String(value);
  if (str.includes('"') || str.includes(",") || str.includes("\n")) {
    str = str.replace(/"/g, '""'); // 큰 따옴표 이스케이프
    str = `"${str}"`; // 전체를 큰 따옴표로 감싸기
  }
  return str;
}

export default function EmojiExample() {
  const [copyResult, setCopyResult] = useState<string>("");
  const [groupedEmojis, setGroupedEmojis] = useState<{ [key: string]: any[] }>(
    {}
  );
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [aiSearchQuery, setAiSearchQuery] = useState<string>("");
  const [selectedCategories, setSelectedCategories] = useState<Set<string>>(
    new Set()
  ); // 빈 Set으로 시작, 이후 데이터 로딩 후 업데이트
  const [isCategoriesExpanded, setIsCategoriesExpanded] = useState(true); // 카테고리 접기/펼치기 상태
  const [searchType, setSearchType] = useState("AI");
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const loadAndTranslateEmojis = async () => {
    // const csv = emojiData
    //   .map((emoji: any) => {
    //     let skinVariations = emoji.skin_variations;

    //     // skinVariations가 객체인지 확인하고, 객체라면 JSON 문자열로 변환
    //     if (typeof skinVariations === "object" && skinVariations !== null) {
    //       try {
    //         skinVariations = JSON.stringify(skinVariations);
    //       } catch (error) {
    //         console.error("Invalid JSON:", skinVariations); // 에러 로그 출력
    //         skinVariations = "{}"; // 빈 객체 문자열로 대체하거나, 다른 방식으로 처리
    //       }
    //     } else {
    //       skinVariations = "{}"; // 객체가 아니면 빈 객체 문자열로 대체
    //     }

    //     return [
    //       escapeCsvValue(emoji.name),
    //       escapeCsvValue(emoji.unified),
    //       escapeCsvValue(emoji.non_qualified),
    //       escapeCsvValue(emoji.docomo),
    //       escapeCsvValue(emoji.au),
    //       escapeCsvValue(emoji.softbank),
    //       escapeCsvValue(emoji.google),
    //       escapeCsvValue(emoji.image),
    //       Number(emoji.sheet_x) || null,
    //       Number(emoji.sheet_y) || null,
    //       escapeCsvValue(emoji.short_name),
    //       escapeCsvValue(emoji.short_names),
    //       escapeCsvValue(emoji.text),
    //       escapeCsvValue(emoji.texts),
    //       escapeCsvValue(emoji.category),
    //       escapeCsvValue(emoji.subcategory),
    //       Number(emoji.sort_order) || null,
    //       escapeCsvValue(emoji.added_in),
    //       emoji.has_img_apple,
    //       emoji.has_img_google,
    //       emoji.has_img_twitter,
    //       emoji.has_img_facebook,
    //       escapeCsvValue(skinVariations),
    //       escapeCsvValue(emoji.obsoletes),
    //       escapeCsvValue(emoji.obsoleted_by),
    //     ].join(",");
    //   })
    //   .join("\n");

    // // CSV 파일 다운로드
    // const blob = new Blob(
    //   [
    //     "name,unified,non_qualified,docomo,au,softbank,google,image,sheet_x,sheet_y,short_name,short_names,text,texts,category,subcategory,sort_order,added_in,has_img_apple,has_img_google,has_img_twitter,has_img_facebook,skin_variations,obsoletes,obsoleted_by\n" +
    //       csv,
    //   ],
    //   { type: "text/csv;charset=utf-8;" }
    // );
    // const link = document.createElement("a");
    // link.href = URL.createObjectURL(blob);
    // link.download = "emoji-data.csv";
    // link.style.display = "none";
    // document.body.appendChild(link);
    // link.click();
    // document.body.removeChild(link);

    if (emojiData && emojiData.length > 0) {
      const grouped = emojiData.reduce((acc: any, emoji: any) => {
        const category = emoji.category || "Other";
        if (!acc[category]) acc[category] = [];
        acc[category].push(emoji);
        return acc;
      }, {});
      setGroupedEmojis(grouped); // 그룹화된 이모지 데이터 설정

      // 카테고리 초기화 (전체 카테고리 선택)
      setSelectedCategories(new Set(Object.keys(grouped)));
    } else {
      console.error("Failed to load emoji data.");
    }
  };

  // 검색 결과 필터링
  const filterEmojis = (emojiList: any[]) => {
    return emojiList.filter((emoji) => {
      const emojiChar = String.fromCodePoint(
        ...emoji.unified
          .split("-")
          .map((codePoint: any) => parseInt(codePoint, 16))
      );
      return (
        emojiChar.includes(searchQuery) ||
        (emoji.short_name && emoji.short_name.includes(searchQuery))
      );
    });
  };

  // 카테고리 선택/해제 토글
  const toggleCategorySelection = (category: string) => {
    setSelectedCategories((prev) => {
      const newSelectedCategories = new Set(prev);
      if (newSelectedCategories.has(category)) {
        newSelectedCategories.delete(category);
      } else {
        newSelectedCategories.add(category);
      }
      return newSelectedCategories;
    });
  };

  useEffect(() => {
    loadAndTranslateEmojis();
  }, []);

  // 클립보드에 텍스트 복사
  const copyToClipboard = async (emoji: string) => {
    try {
      await navigator.clipboard.writeText(emoji);
      setCopyResult(`${emoji} copied to clipboard!`);
      setTimeout(() => setCopyResult(""), 500); // 2초 후 메시지 제거
    } catch (err) {
      console.error("Failed to copy text: ", err);
      setCopyResult("Failed to copy text.");
    }
  };

  // 카테고리 접기/펼치기 토글
  const toggleCategories = () => {
    setIsCategoriesExpanded((prev) => !prev);
  };
  const [aiSearchResults, setAiSearchResults] = useState([]); // AI 검색 결과 상태

  // const submitAiQuery = async () => {
  //   if (!aiSearchQuery) return;
  //   setIsLoading(true);
  //   const startTime = performance.now(); // 요청을 보내기 전 시간 기록

  //   try {
  //     // 클라이언트에서 만든 /chat API 라우트 호출
  //     const res = await fetch("/api/chat", {
  //       method: "POST",
  //       headers: {
  //         "Content-Type": "application/json",
  //       },
  //       body: JSON.stringify({ aiSearchQuery }), // 클라이언트 입력값을 전달
  //     });

  //     if (res.ok) {
  //       const endTime = performance.now(); // 응답을 받은 후 시간 기록
  //       const responseData = await res.json(); // API 응답 처리
  //       const duration = endTime - startTime; // 요청과 응답의 차이를 계산

  //       console.log(`API 호출 소요 시간: ${duration.toFixed(2)}ms`); // 소요 시간 출력
  //       //console.log(responseData); // 응답 출력 (예: "Hello, world!")-
  //       setAiSearchResults(responseData); // 결과 상태 업데이트
  //     } else {
  //       console.error("Failed to fetch answer");
  //     }
  //   } catch (error) {
  //     console.error("Error while sending request:", error);
  //   } finally {
  //     setIsLoading(false);
  //   }
  // };

  // 10초 동안 100번 호출하기
  // const callApiMultipleTimes = () => {
  //   const totalCalls = 30; // 호출 횟수
  //   const interval = 100; // 호출 간격 (100ms)

  //   let counter = 0;

  //   const intervalId = setInterval(() => {
  //     if (counter >= totalCalls) {
  //       clearInterval(intervalId); // 호출이 끝나면 인터벌을 정지
  //     } else {
  //       submitAiQuery(); // submitAiQuery 호출
  //       counter += 1;
  //     }
  //   }, interval); // 100ms마다 호출
  // };

  // 30번의 요청을 동시에 보내기
  // const callApiMultipleTimes = () => {
  //   const totalCalls = 30; // 호출 횟수

  //   // 30번 요청을 동시에 보내기
  //   const promises = Array.from({ length: totalCalls }, () => submitAiQuery());

  //   // Promise.all로 모든 요청을 동시에 실행
  //   Promise.all(promises)
  //     .then(() => {
  //       console.log("모든 API 호출 완료");
  //     })
  //     .catch((error) => {
  //       console.error("API 호출 중 오류 발생:", error);
  //     });
  // };

  // 1회 로딩 후에 동시 10회 요청

  const emojiQuestions = Array.from({ length: 100 }, (_, index) => {
    //return `기분이 안좋아 이모지 만 ${101 - (index + 1)}개 보여줘`;
    return `기분이 안좋아 이모지 만 ${index + 1}개 보여줘`;
  });

  const submitAiQuery = async (query: any, index: any) => {
    const startTime = performance.now(); // 요청을 보내기 전 시간 기록

    try {
      // 클라이언트에서 만든 /chat API 라우트 호출
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ aiSearchQuery: query }), // 클라이언트 입력값을 전달
      });

      if (res.ok) {
        const endTime = performance.now(); // 응답을 받은 후 시간 기록
        const responseData = await res.json(); // API 응답 처리
        const duration = endTime - startTime; // 요청과 응답의 차이를 계산
        return {
          query: query,
          answer: responseData,
          duration: duration.toFixed(2),
        };
      } else {
        console.error("Failed to fetch answer");
      }
    } catch (error) {
      console.error("Error while sending request:", error);
    }
  };

  // 1회 로딩 후에 동시 10회 요청
  const callApiMultipleTimes = async () => {
    const totalCalls = 100; // 동시 요청 횟수
    const results: any = await Promise.all(
      emojiQuestions
        .slice(0, totalCalls)
        .map((query, index) => submitAiQuery(query, index))
    );

    // 결과 배열에 대한 평균 실행 시간 계산
    const validResults = results.filter((result: any) => result !== null);
    const averageDuration = (
      validResults.reduce(
        (acc: any, result: any) => acc + parseFloat(result.duration),
        0
      ) / validResults.length
    ).toFixed(2);

    // 모든 결과를 하나의 문자열로 모은 후 한 번에 출력
    const logResults = validResults
      .map(
        (result: any, index: any) =>
          `${index + 1}회 요청 질문: "${result.query}" 대답: "${
            result.answer
          }" 실행속도: ${result.duration}ms`
      )
      .join("\n");

    // 요청 후 평균 시간 출력
    console.log(logResults);
    console.log(`평균 실행속도: ${averageDuration}ms`); // 평균 실행 속도 출력
  };
  // 1회 로딩 후에 동시 100회 요청
  const callApi100Times = async () => {
    const totalCalls = 100; // 동시 요청 횟수
    const promises = emojiQuestions.map((query, index) =>
      submitAiQuery(query, index)
    );

    await Promise.all(promises);
    console.log("모든 100개의 API 호출 완료");
  };

  return (
    <div className="h-full max-w-7xl">
      {/* 모달 (복사되었습니다) */}

      <div className="">
        {/* 검색 바 */}
        <div className="mb-4 flex items-center space-x-4 sticky z-20 p-4">
          <div className="flex space-x-4">
            <button
              onClick={() => setSearchType("AI")}
              className={`px-3 py-1 sm:px-4 sm:py-2 ${
                searchType === "AI"
                  ? "bg-blue-500 text-white"
                  : "bg-gray-300 text-gray-800"
              } rounded-md hover:bg-blue-400 text-xs sm:text-sm`}
            >
              AI
            </button>

            <button
              onClick={() => setSearchType("NOMAL")}
              className={`px-3 py-1 sm:px-4 sm:py-2 ${
                searchType === "NOMAL"
                  ? "bg-blue-500 text-white"
                  : "bg-gray-300 text-gray-800"
              } rounded-md hover:bg-blue-400 text-xs sm:text-sm`}
            >
              NOMAL
            </button>
          </div>

          {searchType === "AI" && (
            <div className="w-full flex flex-col gap-y-2">
              <div className="flex flex-row">
                <input
                  type="text"
                  placeholder="Search query"
                  value={aiSearchQuery}
                  onKeyDown={(event) => {
                    if (event.key === "Enter") {
                      event.preventDefault();
                      callApiMultipleTimes();
                    }
                  }}
                  onChange={(e) => setAiSearchQuery(e.target.value)}
                  className="w-full p-2 sm:p-3 bg-white border rounded-md shadow-md text-sm sm:text-base"
                />

                <button
                  onClick={callApiMultipleTimes}
                  className="px-3 py-1 sm:px-4 sm:py-2 bg-gray-300 text-gray-800 rounded-md hover:bg-gray-400 text-xs sm:text-sm"
                >
                  submit
                </button>

                <button
                  onClick={() => setAiSearchQuery("")}
                  className="px-3 py-1 sm:px-4 sm:py-2 bg-gray-300 text-gray-800 rounded-md hover:bg-gray-400 text-xs sm:text-sm"
                >
                  Clear
                </button>
              </div>

              {/* AI 검색 결과 영역 */}
              <div className="mt-4 flex flex-col gap-y-2">
                {isLoading ? (
                  <Loading /> // 로딩 중이면 <Loading /> 표시
                ) : aiSearchResults.length > 0 ? (
                  aiSearchResults // 결과가 있으면 표시
                ) : (
                  <p className="text-gray-500">No results found...</p> // 결과 없으면 메시지 표시
                )}
              </div>
            </div>
          )}

          {searchType === "NOMAL" && (
            <div className="flex w-full">
              <input
                type="text"
                placeholder="Search Emojis..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full p-2 sm:p-3 bg-white border rounded-md shadow-md text-sm sm:text-base"
              />

              <button
                onClick={() => setSearchQuery("")}
                className="px-3 py-1 sm:px-4 sm:py-2 bg-gray-300 text-gray-800 rounded-md hover:bg-gray-400 text-xs sm:text-sm"
              >
                Clear
              </button>
            </div>
          )}

          <div className="flex items-center justify-between">
            {/* 카테고리 접기/펼치기 버튼 (SVG 아이콘) */}
            <button
              onClick={toggleCategories}
              className="text-gray-700 text-sm flex items-center"
            >
              {isCategoriesExpanded ? (
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-4 w-4 mr-2"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M6 9l6 6 6-6" />
                </svg>
              ) : (
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-4 w-4 mr-2"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M6 15l6-6 6 6" />
                </svg>
              )}
              {/* {isCategoriesExpanded ? "Hide Categories" : "Show Categories"} */}
            </button>
          </div>
        </div>

        {/* 체크박스 및 카테고리 영역 */}
        <div className="mb-4">
          {/* 카테고리 리스트 */}
          <div
            className={`flex flex-wrap gap-2 sm:gap-4 text-xs sm:text-sm overflow-hidden transition-all duration-300 ease-in-out`}
            style={{
              maxHeight: isCategoriesExpanded ? "1000px" : "0", // 펼쳤을 때, 접었을 때 max-height 제어
            }}
          >
            {Object.keys(groupedEmojis).map((category) => (
              <div key={category} className="flex items-center space-x-1">
                <button
                  onClick={() => toggleCategorySelection(category)}
                  className={`px-2 py-1 sm:px-3 sm:py-2 rounded-full text-xs sm:text-sm font-semibold transition-all duration-300 
                  ${
                    selectedCategories.has(category)
                      ? "bg-blue-500 text-white"
                      : "bg-gray-200 text-gray-700 hover:bg-blue-200"
                  }`}
                >
                  {category}
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Main Content */}
      <main className="h-full flex-1 overflow-y-auto p-4">
        {/* 그룹별 이모지 리스트 */}
        {Object.keys(groupedEmojis).map((category) => {
          if (!selectedCategories.has(category)) return null;

          return (
            <div key={category} className="mb-8">
              <h2 className="text-xl font-semibold text-gray-800 mb-4">
                {category}
              </h2>
              <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 lg:grid-cols-10 gap-4">
                {filterEmojis(groupedEmojis[category]).map((emoji) => {
                  const emojiChar = String.fromCodePoint(
                    ...emoji.unified
                      .split("-")
                      .map((codePoint: any) => parseInt(codePoint, 16))
                  );
                  const emojiName = emoji.short_name || "이모지";

                  return (
                    <div key={emoji.unified} className="relative group">
                      <button
                        onClick={() => copyToClipboard(emojiChar)}
                        className="p-4 bg-white rounded-lg shadow-md hover:scale-110 transition-transform"
                      >
                        {emojiChar}
                      </button>
                      {emojiName && (
                        <span className="absolute bottom-14 left-1/2 transform -translate-x-1/2 bg-black text-white text-sm rounded-md px-2 py-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          {emojiName}
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}

        {copyResult && (
          <div className="fixed top-1/2 left-1/2 -translate-x-1/2 bg-black text-white px-4 py-2 rounded-lg shadow-lg text-sm transition-opacity opacity-100">
            {copyResult}
          </div>
        )}
      </main>
    </div>
  );
}
