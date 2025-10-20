// DrawWorker.js
// DrawWorker.js
self.onmessage = async (e) => {
  const { canvas, groupedData, cellSize, pixelRatio } = e.data;
  if (!canvas) return;
  const offscreenCtx = canvas.getContext("2d");
  if (!offscreenCtx) return;

  // 전역 오프셋 (global offset)
  const globalOffsetX = cellSize;
  const globalOffsetY = cellSize;

  const totalGroups = groupedData.length;
  const groupsPerRow = 5;
  const groupSpacing = cellSize;
  const subgroupSpacing = cellSize * 2;
  const emojiSize = cellSize / 2;
  const groupPadding = 0;
  const customFont = new FontFace(
    "CustomEmojiFont",
    "url(/Noto_Color_Emoji/NotoColorEmoji-Regular.ttf)"
  );
  await customFont.load();
  self.fonts.add(customFont); // 폰트 등록

  const getOptimalLayout = (numEmojis) => {
    const cols = 8;
    const rows = Math.ceil(numEmojis / cols);
    return { cols, rows };
  };
  function splitTextByBrackets(text) {
    // 정규식: `[]`로 감싸진 부분과 일반 텍스트를 분리
    const parts = text.split(/(\[[^\]]+\])/g).filter(Boolean);
    return parts;
  }

  const groupHeights = groupedData.map((group) => {
    let totalSubgroupHeight = 0;
    for (let i = 0; i < group.subgroups.length; i += 2) {
      const subgroup1 = group.subgroups[i];
      const { rows: rows1 } = getOptimalLayout(subgroup1.emojis.length);
      const subgroup1Height = rows1 * cellSize + cellSize * 2;
      let subgroup2Height = 0;
      if (i + 1 < group.subgroups.length) {
        const subgroup2 = group.subgroups[i + 1];
        const { rows: rows2 } = getOptimalLayout(subgroup2.emojis.length);
        subgroup2Height = rows2 * cellSize + cellSize * 2;
      }
      const rowHeight = Math.min(subgroup1Height, subgroup2Height);
      totalSubgroupHeight += rowHeight;
      if (i + 2 < group.subgroups.length) {
        totalSubgroupHeight += subgroupSpacing;
      }
    }
    return totalSubgroupHeight;
  });
  const dynamicGroupWidth = cellSize * 30;
  const totalWidth =
    groupsPerRow * (dynamicGroupWidth + groupSpacing) - groupSpacing;
  let totalHeight = cellSize * 3;
  let rowHeights = [];
  for (let i = 0; i < Math.ceil(totalGroups / groupsPerRow); i++) {
    const rowMaxHeight = Math.max(
      ...groupHeights.slice(i * groupsPerRow, (i + 1) * groupsPerRow)
    );
    rowHeights.push(rowMaxHeight);
    totalHeight += rowMaxHeight + groupSpacing;
  }

  // OffscreenCanvas에는 style 프로퍼티가 없으므로, width/height만 설정합니다.
  canvas.width = totalWidth * pixelRatio;
  canvas.height = totalHeight * pixelRatio;

  offscreenCtx.resetTransform && offscreenCtx.resetTransform();
  offscreenCtx.setTransform(1, 0, 0, 1, 0, 0);
  offscreenCtx.clearRect(0, 0, canvas.width, canvas.height);
  offscreenCtx.scale(pixelRatio, pixelRatio);

  offscreenCtx.translate(globalOffsetX, globalOffsetY);

  const groupsPerRowArray = [5, 4, 1, 1];
  let currentGroupIndex = 0;
  let rowStartY = cellSize * 3;
  let dData = [];
  let groupCenters = [];

  groupsPerRowArray.forEach((groupsInRow) => {
    // 현재 행에 배치될 그룹들의 최대 높이를 구하기 위한 배열 (미리 계산해둔 groupHeights 사용)
    const rowHeightsThisRow = groupHeights.slice(
      currentGroupIndex,
      currentGroupIndex + groupsInRow
    );
    const isLastTwoGroups = currentGroupIndex >= totalGroups - 2;

    // 일반적인 경우는 기존 로직 유지
    let rowMaxHeight = Math.max(...rowHeightsThisRow);

    // 마지막 두 개 그룹일 경우, 최대 높이 제한 (예: 기존보다 80% 크기 제한)
    if (isLastTwoGroups) {
      rowMaxHeight = Math.min(rowMaxHeight, cellSize * 35); // 적절한 최대값으로 제한
    }

    // 현재 행의 각 그룹을 순회합니다.
    for (let i = 0; i < groupsInRow; i++) {
      if (currentGroupIndex >= totalGroups) break; // 그룹이 더 이상 없으면 종료

      const group = groupedData[currentGroupIndex];

      // 마지막 그룹인지 여부 판단
      const isLastGroup =
        currentGroupIndex === totalGroups - 1 ||
        currentGroupIndex === totalGroups - 2;
      // 마지막 그룹이면 별도의 width/spacing 적용, 아니면 기본값 사용
      const localDynamicGroupWidth = isLastGroup
        ? cellSize * 8 * group.subgroups.length
        : dynamicGroupWidth;

      // xOffset 계산 시 localDynamicGroupWidth와 localGroupSpacing을 사용
      const xOffset = i * (localDynamicGroupWidth + groupSpacing);
      let yOffset = rowStartY;

      // 그룹 중심 정보 저장
      groupCenters.push({
        color: "rgba(255, 87, 51, 0.3)",
        clickFlag: false,
        name: group.category,
        x: xOffset,
        y: yOffset,
      });

      // 그룹 제목 그리기
      offscreenCtx.fillStyle = "black";
      offscreenCtx.font = "bold " + cellSize + "px Arial";
      offscreenCtx.fillText(
        group.category,
        xOffset + groupPadding,
        yOffset + groupPadding
      );
      yOffset += cellSize * 2 + groupPadding * 2;

      // 서브그룹 배치는 기존 로직 그대로 사용 (여기서는 예시로 3개씩 배치)
      // 마지막 그룹이면 서브그룹을 한 행에 6개씩, 아니면 기본 3개씩 배치
      const subgroupsPerRow =
        currentGroupIndex === totalGroups - 1 ||
        currentGroupIndex === totalGroups - 2
          ? 9
          : 3;
      let subgroupRowYOffset = yOffset;
      for (let j = 0; j < group.subgroups.length; j += subgroupsPerRow) {
        const currentRowSubgroups = group.subgroups.slice(
          j,
          j + subgroupsPerRow
        );
        const subgroupHeights = currentRowSubgroups.map((subgroup) => {
          const { rows } = getOptimalLayout(subgroup.emojis.length);
          return rows * cellSize + cellSize * 2;
        });
        const rowHeight = Math.max(...subgroupHeights);
        currentRowSubgroups.forEach((subgroup, idx) => {
          // 기본 간격
          let adjustedXSpacing = localDynamicGroupWidth / subgroupsPerRow;

          // 마지막 두 개 그룹이면 간격 조절
          // if (
          //   currentGroupIndex === totalGroups - 1 ||
          //   currentGroupIndex === totalGroups - 2
          // ) {
          //   adjustedXSpacing += 1; // 값을 늘려서 간격을 넓힘 (1.2배)
          // }
          if (isLastTwoGroups) {
            adjustedXSpacing *= 0.8; // 간격을 80%로 줄이기 (값 조절 가능)
          }

          const subgroupXOffset = xOffset + adjustedXSpacing * idx;

          // const subgroupXOffset =
          //   xOffset + (localDynamicGroupWidth / subgroupsPerRow) * idx;
          const subgroupYOffset = subgroupRowYOffset;
          offscreenCtx.save();
          offscreenCtx.fillStyle = "gray";
          if (currentGroupIndex === totalGroups - 2) {
            const subName = splitTextByBrackets(subgroup.name);

            let currentX = subgroupXOffset + groupPadding; // 시작 X 위치
            const currentY = subgroupYOffset + groupPadding; // Y 위치는 동일

            // 첫 번째 텍스트 (한글 낱자 부분) 그리기
            if (subName[0]) {
              offscreenCtx.font = `${cellSize * 0.8}px Arial`;
              offscreenCtx.fillText(subName[0], currentX, currentY);

              // 첫 번째 텍스트 너비 측정 후 X 위치 업데이트
              currentX += offscreenCtx.measureText(subName[0]).width;
            }

            // 두 번째 텍스트 ([] 포함된 부분) 그리기
            if (subName[1]) {
              offscreenCtx.font = `${cellSize * 0.5}px Arial`;
              offscreenCtx.fillText(subName[1], currentX, currentY);
            }
          } else {
            offscreenCtx.font = cellSize * 0.8 + "px Arial";
            offscreenCtx.fillText(
              subgroup.name,
              subgroupXOffset + groupPadding,
              subgroupYOffset + groupPadding
            );
          }

          const { cols } = getOptimalLayout(subgroup.emojis.length);
          let emojiX = subgroupXOffset + groupPadding;
          let emojiY = subgroupYOffset + groupPadding + cellSize;
          subgroup.emojis.forEach((emoji, emojiIdx) => {
            if (emojiIdx % cols === 0 && emojiIdx !== 0) {
              emojiX = subgroupXOffset + groupPadding;
              emojiY += cellSize;
            }
            const cellLeft = emojiX;
            const cellTop = emojiY;
            const cellCenterX = cellLeft + cellSize / 2;
            const cellCenterY = cellTop + cellSize / 2;

            offscreenCtx.save();
            offscreenCtx.fillStyle = "#ffffff";
            offscreenCtx.fillRect(cellLeft, cellTop, cellSize, cellSize);
            offscreenCtx.strokeStyle = "#dedede";
            offscreenCtx.lineWidth = 0.5;
            offscreenCtx.strokeRect(cellLeft, cellTop, cellSize, cellSize);

            offscreenCtx.font = emojiSize + "px CustomEmojiFont";
            offscreenCtx.textAlign = "center";
            offscreenCtx.textBaseline = "middle";
            offscreenCtx.fillStyle = "#000000";
            offscreenCtx.fillText(emoji.emoji, cellCenterX, cellCenterY);
            offscreenCtx.restore();

            dData.push({
              emoji: emoji.emoji,
              name: emoji.name,
              short_name: emoji.short_name,
              category: emoji.category,
              subcategory: subgroup.name,
              x: cellCenterX - cellSize,
              y: cellCenterY - cellSize,
            });
            emojiX += cellSize;
          });
          offscreenCtx.restore();
        });
        subgroupRowYOffset += rowHeight + subgroupSpacing;
      }

      currentGroupIndex++;
    }

    // 다음 행의 시작 y 좌표는 현재 행의 최대 높이와 그룹 간 간격을 더하여 갱신합니다.
    rowStartY += rowMaxHeight + groupSpacing;

    offscreenCtx.restore();
  });

  const bitmap = canvas.transferToImageBitmap();
  self.postMessage({ status: "done", bitmap, dData, groupCenters }, [bitmap]);
};
