export function jsonToCsv(jsonData: any) {
  const headers = Object.keys(jsonData[0]);
  const rows = jsonData.map((row: any) =>
    headers
      .map((header) => {
        // 값이 null이면 빈 문자열로 변환
        return row[header] === null ? "" : row[header];
      })
      .join(",")
  );

  // CSV 파일에 헤더 추가
  return [headers.join(","), ...rows].join("\n");
}

export function downloadCsv(csvData: any, filename = "emoji_table.csv") {
  const blob = new Blob([csvData], { type: "text/csv;charset=utf-8;" });
  const link = document.createElement("a");

  if (link.download !== undefined) {
    // 지원되는 브라우저에서만 작동
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", filename);
    link.style.visibility = "hidden";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }
}

// 🔹 JSON 파일 다운로드 함수
export const downloadJSON = (data: any) => {
  const jsonData = JSON.stringify(data, null, 2); // JSON 데이터 포맷팅
  const blob = new Blob([jsonData], { type: "application/json" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = "emoji_data.json"; // 저장할 파일명
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};
