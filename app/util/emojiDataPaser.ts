export function emojiNameParser(emojiData: any) {
  return emojiData.map((emoji: any) => ({
    name: emoji.name,
    short_name: emoji.short_name,
    short_names: emoji.short_names || [],
    category: emoji.category,
    subcategory: emoji.subcategory,
    unified: emoji.unified,
  }));

  //   return emojiData.slice(0, 1000).map((emoji: any) => ({
  //     name: emoji.name,
  //     short_name: emoji.short_name,
  //     short_names: emoji.short_names || [],
  //     category: emoji.category,
  //     subcategory: emoji.subcategory,
  //     unified: emoji.unified,
  //   }));
}

/*
//나중에 고쳐 쓸일이 있으려나.. ㅎㅎ 
  const downloadTranslatedData = () => {
    // 페이지 내에서 번역된 데이터 가져오기
    const translatedElements = document.querySelectorAll("#jsonDisplay");

    const translatedData: any[] = [];

    translatedElements.forEach((div) => {
      const jsonObj: { [key: string]: string } = {};

      // 각 div에서 "translate='yes'"를 가진 span 태그들만 찾기
      const translatedTextElements = div.querySelectorAll(
        "span[translate='yes']"
      );

      translatedTextElements.forEach((spanElement) => {
        // span 내부의 텍스트만 추출 (여기서 불필요한 HTML 태그를 제거)
        const translatedValue = spanElement.textContent?.trim();

        // 텍스트가 비어있지 않으면 추가
        if (translatedValue) {
          const key = spanElement.previousElementSibling?.textContent
            ?.replace(":", "")
            .trim();
          if (key) {
            jsonObj[key] = translatedValue; // Key는 그대로 두고, Value만 번역된 값을 저장
          }
        }
      });

      translatedData.push(jsonObj);
    });

    // JSON 파일로 저장
    const blob = new Blob([JSON.stringify(translatedData, null, 2)], {
      type: "application/json",
    });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "translated_emoji.json";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };
*/
