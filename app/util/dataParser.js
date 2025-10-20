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
console.log("windowsUpdateData", windowsUpdateData[0]);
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
/*
const unicodeRanges = [
  { category: "문장부호", start: 0x3000, end: 0x303f },
  { category: "조합 분음 기호(악센트)", start: 0x0300, end: 0x036f },
  { category: "괄호", start: 0x3008, end: 0x3011 },
  { category: "수학기호", start: 0x2200, end: 0x22ff },
  { category: "단위기호", start: 0x2100, end: 0x214f },
  { category: "도형문자", start: 0x25a0, end: 0x25ff },
  { category: "괘선문자", start: 0x2500, end: 0x257f },
  { category: "원문자 괄호문자(한글)", start: 0x3200, end: 0x321e },
  { category: "원문자 괄호문자(영/숫자)", start: 0x2460, end: 0x24ff },
  { category: "숫자 (아라비아)", start: 0xff10, end: 0xff19 },
  { category: "숫자 (분수/첨자)", start: 0x2150, end: 0x218f },
  { category: "로마 숫자 (대문자)", start: 0x2160, end: 0x216f },
  { category: "로마 숫자 (소문자)", start: 0x2170, end: 0x217f },
  { category: "추가 로마 숫자", start: 0x2180, end: 0x2188 },
  { category: "전각로마자", start: 0xff21, end: 0xff5e },
  { category: "히라가나", start: 0x3040, end: 0x309f },
  { category: "가타카나", start: 0x30a0, end: 0x30ff },
  { category: "화살표", start: 0x2190, end: 0x21ff },
];
*/

const unicodeRanges = [
  {
    category: "유니코드-부호",
    subcategory: "문장부호",
    start: 0x3000,
    end: 0x303f,
  },
  {
    category: "유니코드-부호",
    subcategory: "화살표",
    start: 0x2190,
    end: 0x21ff,
  },
  {
    category: "유니코드-부호",
    subcategory: "괄호",
    start: 0x3008,
    end: 0x3011,
  },
  {
    category: "유니코드-부호",
    subcategory: "수학기호",
    start: 0x2200,
    end: 0x22ff,
  },
  {
    category: "유니코드-부호",
    subcategory: "단위기호",
    start: 0x2100,
    end: 0x214f,
  },
  {
    category: "유니코드-기호",
    subcategory: "조합 분음 기호(악센트)",
    start: 0x0300,
    end: 0x036f,
  },
  {
    category: "유니코드-숫자",
    subcategory: "원문자 괄호문자(영/숫자)",
    start: 0x2460,
    end: 0x24ff,
  },
  {
    category: "유니코드-숫자",
    subcategory: "숫자 (아라비아)",
    start: 0xff10,
    end: 0xff19,
  },
  {
    category: "유니코드-숫자",
    subcategory: "숫자 (분수/첨자)",
    start: 0x2150,
    end: 0x218f,
  },
  {
    category: "유니코드-숫자",
    subcategory: "로마 숫자 (대문자)",
    start: 0x2160,
    end: 0x216f,
  },
  {
    category: "유니코드-숫자",
    subcategory: "로마 숫자 (소문자)",
    start: 0x2170,
    end: 0x217f,
  },
  {
    category: "유니코드-숫자",
    subcategory: "추가 로마 숫자",
    start: 0x2180,
    end: 0x2188,
  },
  {
    category: "유니코드-문자",
    subcategory: "원문자 괄호문자(한글)",
    start: 0x3200,
    end: 0x321e,
  },
  {
    category: "유니코드-문자",
    subcategory: "전각로마자",
    start: 0xff21,
    end: 0xff5e,
  },
  {
    category: "유니코드-문자",
    subcategory: "히라가나",
    start: 0x3040,
    end: 0x309f,
  },
  {
    category: "유니코드-문자",
    subcategory: "가타카나",
    start: 0x30a0,
    end: 0x30ff,
  },
  {
    category: "유니코드-문자",
    subcategory: "도형문자",
    start: 0x25a0,
    end: 0x25ff,
  },
  {
    category: "유니코드-문자",
    subcategory: "괘선문자",
    start: 0x2500,
    end: 0x257f,
  },
];

//https://www.unicode.org/Public/UCD/latest/ucd/Blocks.txt => block_info
// 🔹 유니코드 데이터 파싱
// 🔹 기존 extractedChars를 parsedChars 형식으로 변환
// const parsedChars = unicodeRanges.map(({ category, start, end }) => {
//   const chars = [];

//   for (let i = start; i <= end; i++) {
//     const unicodeInfo = unicodeMap[i] || {
//       name: "UNKNOWN",
//       category: "UNKNOWN",
//     };
//     chars.push({
//       character: String.fromCodePoint(i),
//       code_point: `U+${i.toString(16).toUpperCase()}`,
//       category: category,
//       subcategory: category,
//       name: unicodeInfo.name,
//       short_name: unicodeInfo.name,
//       short_names: unicodeInfo.name,
//       block: getBlockName(i),
//     });
//   }
//   return { category, characters: chars };
// });

//console.log("windowsData", JSON.stringify(windowsData));
// const window = Object.entries(windowsData).map(([key, value]) => {
//   //console.log(key, value);
//   const chars = Object.entries(key).map(([subkey, subvalue]) => {
//     return {
//       character: subvalue,
//       code_point: subvalue, // "0xFF07" 형식
//       category: "유니코드", // "ㄱ", "ㄴ", "ㄷ" 등
//       subcategory: "window +" + key,
//       name: "UNKNOWN",
//       short_name: "UNKNOWN",
//       short_names: "UNKNOWN",
//       block: "UNKNOWN",
//     };
//   });
//   return { category: key, characters: chars };
// });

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

//console.log("window", window);

const windowChar = window.flatMap(({ category, characters }) => {
  const cc = [];
  for (let i = 0; i < characters.length; i++) {
    cc.push(characters[i]);
  }

  return cc;
});

const parsedChars = unicodeRanges.flatMap(
  ({ category, subcategory, start, end }) => {
    const chars = [];
    for (let i = start; i <= end; i++) {
      const unicodeInfo = unicodeMap[i] || {
        name: "UNKNOWN",
        category: "UNKNOWN",
      };
      chars.push({
        character: String.fromCodePoint(i),
        code_point: i,
        category: category,
        subcategory: subcategory,
        name: unicodeInfo.name,
        short_name: unicodeInfo.name,
        short_names: unicodeInfo.name,
        block: getBlockName(i),
      });
    }
    return chars; // `chars` 배열만 반환해서 평탄화됨
  }
);

const mergeData = [[...windowChar, ...windowsUpdateData], ...emojiData];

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

  //let emojiCode;

  // if (emoji.unified) {
  //   if (emoji.unified.split("-").length <= 2) {
  //     emojiCode = String.fromCodePoint(
  //       ...emoji.unified.split("-").map((codePoint) => parseInt(codePoint, 16))
  //     );
  //   }
  // } else {
  //   emojiCode = emoji.character;
  // }
  // 서브카테고리 내에서 위치 조정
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
    console.log("emoji", emoji);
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
