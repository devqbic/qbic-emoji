const fs = require("fs");
const path = require("path");

// 1️⃣ UnicodeData.txt 파일 읽기
const unicodeDataPath = path.join(__dirname, "UnicodeData.txt"); // UnicodeData.txt 다운로드 후 같은 폴더에 두기
const blocksDataPath = path.join(__dirname, "Blocks.txt");
const emojiDatapth = path.join(__dirname, "data/ko_emojiData.json");
const windowsDatapth = path.join(
  __dirname,
  "data/windows_ime_special_chars.json"
);

const windowsUdateDatapth = path.join(
  __dirname,
  "data/windows_ime_special_chars_window_key.json"
);

// 🔹 파일 읽기
const unicodeData = fs.readFileSync(unicodeDataPath, "utf-8");
const blocksData = fs.readFileSync(blocksDataPath, "utf-8");
const emojiData = JSON.parse(fs.readFileSync(emojiDatapth, "utf-8"));
const windowsData = JSON.parse(fs.readFileSync(windowsDatapth, "utf-8"));
const windowsUpdateData = JSON.parse(
  fs.readFileSync(windowsUdateDatapth, "utf-8")
);

// 🔹 블록 범위를 매핑하는 객체 생성
const unicodeBlocks = blocksData.split("\n").reduce((acc, line) => {
  if (!line.trim() || line.startsWith("#")) return acc;
  const [range, blockName] = line.split(";").map((e) => e.trim());
  const [start, end] = range.split("..").map((cp) => parseInt(cp, 16));

  acc.push({ start, end, name: blockName });
  return acc;
}, []);
const unicodeMap = unicodeData.split("\n").reduce((acc, line) => {
  if (!line.trim()) return acc;
  const fields = line.split(";");
  const codePoint = parseInt(fields[0], 16);
  const name = fields[1];
  const category = fields[2];

  acc[codePoint] = { name, category };
  return acc;
}, {});
// 🔹 특정 블록을 찾는 함수
const getBlockName = (codePoint) => {
  const block = unicodeBlocks.find(
    (b) => codePoint >= b.start && codePoint <= b.end
  );
  return block ? block.name : "Unknown Block";
};

const window = Object.entries(windowsData).map(([category, characters]) => {
  const chars = Object.entries(characters).map(([char, hexCode]) => {
    const codePoint = parseInt(hexCode, 16); // 16진수 → 10진수 변환

    return {
      character: char,
      code_point: codePoint,
      category: "유니코드",
      subcategory: "window + " + category,
      name: "UNKNOWN",
      short_name: "UNKNOWN",
      short_names: "UNKNOWN",
      block: "UNKNOWN",
    };
  });

  return { category, characters: chars };
});

const windowChar = window.flatMap(({ category, characters }) => {
  const cc = [];
  for (let i = 0; i < characters.length; i++) {
    cc.push(characters[i]);
  }

  return cc;
});

const mergeData = [...windowChar, ...windowsUpdateData, ...emojiData];

//console.log("windowChar", mergeData);

const subgrouped = mergeData.reduce((acc, emoji, index) => {
  if (!emoji) return acc; // null 또는 undefined인 경우 건너뜀
  const category = emoji.category || "Other";
  const subcategory = emoji.subcategory || "Unknown";

  // 카테고리가 없다면 카테고리 추가
  if (!acc[category]) acc[category] = { subcategories: {}, count: 0 };

  // 서브카테고리가 없다면 서브카테고리 추가
  if (!acc[category].subcategories[subcategory]) {
    acc[category].subcategories[subcategory] = {
      position: [0, 0], // 초기 위치 (각 서브카테고리 위치)
      emojis: [], // 서브카테고리에 해당하는 이모지들
    };
  }
  // `emoji.unified`가 있으면 변환, 없으면 `emoji.character` 사용
  const emojiCode = emoji.unified
    ? String.fromCodePoint(
        ...emoji.unified.split("-").map((codePoint) => parseInt(codePoint, 16))
      )
    : emoji.character;

  if (emojiCode !== undefined) {
    acc[category].subcategories[subcategory].emojis.push({
      emoji_code: emojiCode,
      category: category,
      subcategory: subcategory,
      name: emoji.name,
      short_name: emoji.short_name,
      short_names: emoji.short_names,
      x: 0,
      y: 0,
    });
  } else {
    //console.log("emoji", emoji);
  }

  // 카테고리 및 서브카테고리 별 개수 증가
  acc[category].count += 1;

  return acc;
}, {});

// 🔹 JSON 파일로 저장
const outputPath = path.join(__dirname, "subgrouped234.json");
fs.writeFileSync(outputPath, JSON.stringify(subgrouped, null, 2), "utf-8");

console.log("---------------------");
// console.log(JSON.stringify(parsedChars, null, 2));
// console.log(
//   "✅ 유니코드 문자 + 블록 JSON 파일 생성 완료: unicode_with_blocks.json"
// );

/*
ㄱ	문장 부호 (기본 기호)	부호/기호 [ㄱ + Rctrl]
ㄲ	확장된 라틴 문자 (Æ, Ð, Ø...)	라틴확장문자 [ㄲ + Rctrl]
ㄴ	괄호 및 인용 부호	   괄호/인용부호 [ㄴ + Rctrl]
ㄷ	수학 기호, 논리 기호 	 수학/논리기호 [ㄷ + Rctrl]
ㄸ	일본어 히라가나	히라가나 [ㄸ + Rctrl]
ㄹ	화폐 기호, 단위 기호	화폐/단위기호 [ㄹ + Rctrl]
ㅁ	별, 도형, 화살표 등 기호	도형/아이콘 [ㅁ + Rctrl]
ㅂ	괘선 문자 (박스 및 테두리)	괘선문자 [ㅂ + Rctrl]
ㅃ	일본어 가타카나	가타카나 [ㅃ + Rctrl]
ㅅ	원형 문자, 숫자 기호	원/괄호문자(한글) [ㅅ + Rctrl]
ㅇ	원형 알파벳 및 숫자 기호	원/괄호문자(영/숫자) [ㅇ + Rctrl]
ㅈ	로마 숫자 (Ⅰ, Ⅱ...)	전각숫자(아라비아/로마) [ㅈ + Rctrl]
ㅊ	분수 및 첨자 숫자 (½, ⅔...)	전각숫자(분수/첨자) [ㅊ + Rctrl]
ㅋ	한글 자모 문자	한글낱자(현대) [ㅋ + Rctrl]
ㅌ	확장된 한글 문자 한글낱자(고어) [ㅌ + Rctrl]
ㅍ	전각 영문 대소문자	전각로마자 [ㅍ + Rctrl]
ㅎ	그리스 문자 (Α, Β, Ω...)	그리스문자 [ㅎ + Rctrl]
*/
