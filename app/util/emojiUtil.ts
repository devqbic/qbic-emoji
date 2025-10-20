export const transferUTF16 = (unified: string): string => {
  return String.fromCodePoint(
    ...unified.split("-").map((codePoint: string) => parseInt(codePoint, 16))
  );
};

export const rgbToHsv = (r: number, g: number, b: number) => {
  let max = Math.max(r, g, b),
    min = Math.min(r, g, b);
  let h: number = 0,
    s: number = 0,
    v: number = max;

  let delta = max - min;
  s = max === 0 ? 0 : delta / max;

  if (max !== min) {
    if (max === r) {
      h = ((g - b) / delta + (g < b ? 6 : 0)) * 60;
    } else if (max === g) {
      h = ((b - r) / delta + 2) * 60;
    } else {
      h = ((r - g) / delta + 4) * 60;
    }
  }

  return { h, s, v: v / 255 };
};

export const extractSimilarColorsFromImage = (
  pixels: Uint8ClampedArray,
  width: number,
  height: number,
  cellSize: number,
  hueStep: number = 20, // 색상(Hue) 그룹화 단계 (값이 클수록 그룹이 커짐)
  saturationThreshold: number = 0.2, // 채도가 낮으면 무채색(회색) 처리
  valueThreshold: number = 0.2 // 밝기가 너무 낮으면 검정 처리
) => {
  const colorGroups: Record<string, { x: number; y: number }[]> = {};

  for (let y = 0; y < height; y += cellSize) {
    for (let x = 0; x < width; x += cellSize) {
      const index = (y * width + x) * 4;
      const r = pixels[index];
      const g = pixels[index + 1];
      const b = pixels[index + 2];
      const alpha = pixels[index + 3];

      if (alpha > 0) {
        // ✅ RGB -> HSV 변환
        const { h, s, v } = rgbToHsv(r, g, b);

        // ✅ 흰색(White) 또는 회색(Grey) 필터링
        if (s < saturationThreshold && v > 0.9) continue;
        //if (s < saturationThreshold && v < valueThreshold) continue;

        // ✅ 비슷한 색상으로 그룹화 (Hue 값을 hueStep 단위로 정리)
        const roundedH = Math.round(h / hueStep) * hueStep;
        const colorKey = `hue(${roundedH})`;

        if (!colorGroups[colorKey]) {
          colorGroups[colorKey] = [];
        }

        // 좌표 저장
        colorGroups[colorKey].push({
          x: x + cellSize / 2,
          y: y + cellSize / 2,
        });
      }
    }
  }

  // ✅ 길이 필터
  const filteredColorGroups = Object.fromEntries(
    Object.entries(colorGroups).filter(
      ([_, positions]) => positions.length > 50
    )
  );

  return filteredColorGroups;
};

export const extractGridCoordinates = (
  pixels: Uint8ClampedArray,
  width: number,
  height: number,
  cellSize: number
) => {
  const coordinates = [];

  for (let y = 0; y < height; y += cellSize) {
    for (let x = 0; x < width; x += cellSize) {
      const index = (y * width + x) * 4;
      const alpha = pixels[index + 3]; // 투명도 값

      if (alpha > 0) {
        // ✅ 픽셀이 존재하는 경우 x, y 좌표 저장
        coordinates.push({ x: x + cellSize / 2, y: y + cellSize / 2 });
      }
    }
  }

  return coordinates;
};

export const extractNonWhitePixels = (
  pixels: Uint8ClampedArray,
  width: number,
  height: number,
  cellSize: number,
  saturationThreshold: number = 0.2, // 채도가 낮으면 무채색(회색) 처리
  valueThreshold: number = 0.9 // 밝기가 너무 높은 경우(흰색) 제외
) => {
  const coordinates: { x: number; y: number }[] = [];

  for (let y = 0; y < height; y += cellSize) {
    for (let x = 0; x < width; x += cellSize) {
      const index = (y * width + x) * 4;
      const r = pixels[index];
      const g = pixels[index + 1];
      const b = pixels[index + 2];
      const alpha = pixels[index + 3];

      if (alpha > 0) {
        // ✅ RGB -> HSV 변환
        const { h, s, v } = rgbToHsv(r, g, b);

        // ✅ 흰색(White) 필터링: 채도가 낮고 밝기가 높은 경우 제외
        if (s < saturationThreshold && v > valueThreshold) continue;

        // ✅ x, y 좌표만 저장
        coordinates.push({
          x: x + cellSize / 2,
          y: y + cellSize / 2,
        });
      }
    }
  }

  return coordinates;
};

export const drawGrid = (ctx: any, width: any, height: any, cellSize: any) => {
  ctx.strokeStyle = "rgba(0, 0, 0, 1)"; // 검은색, 투명도 30%
  ctx.lineWidth = 0.7;

  // 가로선 그리기
  for (let y = 0; y <= height; y += cellSize) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
    ctx.stroke();
  }

  // 세로선 그리기
  for (let x = 0; x <= width; x += cellSize) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, height);
    ctx.stroke();
  }
};

export const loadImage = (src: string): Promise<HTMLImageElement> => {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.src = src;
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = (e) => reject(e);
  });
};

export const calculateAspectFit = (
  imgWidth: number,
  imgHeight: number,
  maxWidth: number,
  maxHeight: number
) => {
  const imgRatio = imgWidth / imgHeight;
  const canvasRatio = maxWidth / maxHeight;

  let drawWidth = maxWidth;
  let drawHeight = maxHeight;

  if (imgRatio > canvasRatio) {
    // 이미지가 더 넓을 경우 → 가로를 꽉 채우고 세로를 비율에 맞춤
    drawHeight = maxWidth / imgRatio;
  } else {
    // 이미지가 더 길 경우 → 세로를 꽉 채우고 가로를 비율에 맞춤
    drawWidth = maxHeight * imgRatio;
  }

  return { drawWidth, drawHeight };
};

// ✅ 디바운스 함수 생성
export const debounce = (func: Function, delay: number) => {
  let timer: NodeJS.Timeout;
  return (...args: any[]) => {
    clearTimeout(timer);
    timer = setTimeout(() => {
      func(...args);
    }, delay);
  };
};

import earcut from "earcut";

export interface Point {
  coordinates: [number, number];
}

/**
 * Ray-casting 알고리즘으로 주어진 점이 다각형(outerRing) 내부에 있는지 판별합니다.
 */
export function pointInPolygon(
  point: [number, number],
  outerRing: [number, number][]
): boolean {
  const [x, y] = point;
  let inside = false;
  for (let i = 0, j = outerRing.length - 1; i < outerRing.length; j = i++) {
    const xi = outerRing[i][0],
      yi = outerRing[i][1];
    const xj = outerRing[j][0],
      yj = outerRing[j][1];
    const intersect =
      yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

/**
 * Shoelace 공식으로 단순 다각형(outerRing)의 면적을 계산합니다.
 */
export function polygonArea(outerRing: [number, number][]): number {
  let area = 0;
  for (let i = 0; i < outerRing.length; i++) {
    const j = (i + 1) % outerRing.length;
    area +=
      outerRing[i][0] * outerRing[j][1] - outerRing[j][0] * outerRing[i][1];
  }
  return Math.abs(area) / 2;
}

/**
 * Poisson Disk Sampling 알고리즘을 이용해 다각형 내부에 포인트들을 생성합니다.
 * @param outerRing 다각형의 외곽 링 (Polygon의 좌표 배열)
 * @param radius 각 포인트 사이에 보장할 최소 거리 (좌표 단위)
 * @param k 후보 포인트 생성 시도 횟수 (기본값: 30)
 * @returns 생성된 포인트 배열
 */
export function generatePointsPoissonDisk(
  outerRing: [number, number][],
  radius: number,
  k: number = 30
): Point[] {
  // 다각형의 바운딩 박스 계산
  const xs = outerRing.map((coord) => coord[0]);
  const ys = outerRing.map((coord) => coord[1]);
  const minX = Math.min(...xs);
  const maxX = Math.max(...xs);
  const minY = Math.min(...ys);
  const maxY = Math.max(...ys);
  const width = maxX - minX;
  const height = maxY - minY;

  // Poisson Disk Sampling을 위한 격자 설정
  const cellSize = radius / Math.SQRT2;
  const gridWidth = Math.ceil(width / cellSize);
  const gridHeight = Math.ceil(height / cellSize);
  const grid: (Point | null)[] = new Array(gridWidth * gridHeight).fill(null);

  const samplePoints: Point[] = [];
  const processList: Point[] = [];

  // 격자 인덱스 계산 함수
  function gridIndex(x: number, y: number): number {
    const col = Math.floor((x - minX) / cellSize);
    const row = Math.floor((y - minY) / cellSize);
    return row * gridWidth + col;
  }

  // 주변 포인트들과 최소 거리 조건을 만족하는지 검사
  function isValidPoint(x: number, y: number): boolean {
    const gridX = Math.floor((x - minX) / cellSize);
    const gridY = Math.floor((y - minY) / cellSize);
    for (
      let i = Math.max(0, gridX - 2);
      i <= Math.min(gridWidth - 1, gridX + 2);
      i++
    ) {
      for (
        let j = Math.max(0, gridY - 2);
        j <= Math.min(gridHeight - 1, gridY + 2);
        j++
      ) {
        const neighbor = grid[j * gridWidth + i];
        if (neighbor) {
          const dx = neighbor.coordinates[0] - x;
          const dy = neighbor.coordinates[1] - y;
          if (dx * dx + dy * dy < radius * radius) {
            return false;
          }
        }
      }
    }
    return true;
  }

  // 초기 포인트 생성: 바운딩 박스 내에서 무작위 포인트 선택 후 다각형 내부 확인
  let initialPoint: Point | null = null;
  let attempts = 0;
  while (!initialPoint && attempts < 1000) {
    const x = minX + Math.random() * width;
    const y = minY + Math.random() * height;
    if (pointInPolygon([x, y], outerRing)) {
      initialPoint = { coordinates: [x, y] };
      samplePoints.push(initialPoint);
      processList.push(initialPoint);
      grid[gridIndex(x, y)] = initialPoint;
    }
    attempts++;
  }
  if (!initialPoint) {
    console.warn("다각형 내부에서 초기 포인트를 찾지 못했습니다.");
    return samplePoints;
  }

  // 후보 리스트에서 무작위로 선택해 주변에 새로운 포인트 생성
  while (processList.length > 0) {
    const idx = Math.floor(Math.random() * processList.length);
    const point = processList[idx];
    let found = false;
    for (let i = 0; i < k; i++) {
      const angle = Math.random() * 2 * Math.PI;
      const distance = radius * (1 + Math.random()); // [radius, 2*radius] 범위
      const newX = point.coordinates[0] + Math.cos(angle) * distance;
      const newY = point.coordinates[1] + Math.sin(angle) * distance;
      if (newX < minX || newX > maxX || newY < minY || newY > maxY) continue;
      if (!pointInPolygon([newX, newY], outerRing)) continue;
      if (!isValidPoint(newX, newY)) continue;

      const newPoint: Point = { coordinates: [newX, newY] };
      samplePoints.push(newPoint);
      processList.push(newPoint);
      grid[gridIndex(newX, newY)] = newPoint;
      found = true;
    }
    if (!found) {
      processList.splice(idx, 1);
    }
  }
  return samplePoints;
}

/**
 * MultiPolygon Feature에 대해 면적 기반으로 포인트 배분을 조정하여,
 * 작은 다각형(예: 섬, 경계선)의 영향이 적도록 Poisson Disk Sampling을 적용합니다.
 *
 * @param feature GeoJSON Feature (MultiPolygon)
 * @param desiredCount 전체로 생성할 포인트 수
 * @param radius Poisson Disk Sampling의 최소 간격 (좌표 단위)
 * @param areaThresholdRatio (옵션) 전체 면적 대비 폴리곤 면적이 이 비율보다 작으면 무시 (예: 0.01이면 1% 미만은 제외)
 * @returns {Point[]} 생성된 포인트 배열
 */
// export function generatePointsForMultiPolygonBalanced(
//   feature: any,
//   desiredCount: number,
//   radius: number,
//   areaThresholdRatio: number = 0.01
// ): Point[] {
//   const polygons: [number, number][][] = feature.geometry.coordinates;
//   // 각 다각형의 외곽 링 면적 계산
//   const areas = polygons.map((poly: any) => polygonArea(poly[0]));
//   const totalArea = areas.reduce((acc, a) => acc + a, 0);

//   // 면적이 너무 작은 폴리곤(섬 등)은 옵션으로 제외
//   const filtered = polygons
//     .map((poly, index) => ({
//       poly,
//       area: areas[index],
//       index,
//     }))
//     .filter((item) => item.area / totalArea >= areaThresholdRatio);

//   if (filtered.length === 0) {
//     console.warn("조건에 맞는 다각형이 없습니다.");
//     return [];
//   }

//   const filteredTotalArea = filtered.reduce((acc, item) => acc + item.area, 0);
//   // 각 폴리곤에 할당할 포인트 개수를 면적 비례로 결정
//   let allocatedCounts = filtered.map((item) =>
//     Math.round((item.area / filteredTotalArea) * desiredCount)
//   );
//   let sumAllocated = allocatedCounts.reduce((acc, count) => acc + count, 0);

//   // 할당 총합이 desiredCount와 일치하도록 보정
//   while (sumAllocated < desiredCount) {
//     // 가장 큰 면적을 가진 폴리곤에 추가
//     const maxIdx = filtered.reduce(
//       (maxI, item, i) => (item.area > filtered[maxI].area ? i : maxI),
//       0
//     );
//     allocatedCounts[maxIdx]++;
//     sumAllocated++;
//   }
//   while (sumAllocated > desiredCount) {
//     // 0보다 큰 할당 수 중 가장 작은 값을 가진 폴리곤에서 하나 빼기
//     const validIndices = allocatedCounts
//       .map((count, i) => (count > 0 ? i : -1))
//       .filter((i) => i >= 0);
//     if (validIndices.length === 0) break;
//     const minIdx = validIndices.reduce(
//       (minI, i) => (allocatedCounts[i] < allocatedCounts[minI] ? i : minI),
//       validIndices[0]
//     );
//     allocatedCounts[minIdx]--;
//     sumAllocated--;
//   }

//   // 각 필터된 폴리곤에 대해 Poisson Disk Sampling 실행 후 할당된 수만큼 포인트 선택
//   let result: Point[] = [];
//   filtered.forEach((item: any, i: number) => {
//     const pts = generatePointsPoissonDisk(item.poly[0], radius);
//     result = result.concat(pts.slice(0, allocatedCounts[i]));
//   });
//   return result.slice(0, desiredCount);
// }

export function generatePointsPoissonDiskCentered(
  outerRing: [number, number][],
  radius: number,
  desiredCount: number,
  k: number = 30
): Point[] {
  // 다각형 중심 계산
  const centerX =
    outerRing.reduce((sum, p) => sum + p[0], 0) / outerRing.length;
  const centerY =
    outerRing.reduce((sum, p) => sum + p[1], 0) / outerRing.length;
  const center = [centerX, centerY];

  // 기존 Poisson Disk Sampling 적용
  let points = generatePointsPoissonDisk(outerRing, radius, k);

  // 중심에서 가까운 순서대로 정렬하여 선택
  points.sort((a, b) => {
    const distA = Math.hypot(
      a.coordinates[0] - centerX,
      a.coordinates[1] - centerY
    );
    const distB = Math.hypot(
      b.coordinates[0] - centerX,
      b.coordinates[1] - centerY
    );
    return distA - distB; // 중심에서 가까운 순서대로 정렬
  });

  // 🔥 emojiList.length 보다 많은 개수 반환
  return points.slice(0, desiredCount);
}

export function generatePointsForMultiPolygonBalanced(
  feature: any,
  desiredCount: number,
  radius: number,
  areaThresholdRatio: number = 0.01
): Point[] {
  const polygons: [number, number][][] = feature.geometry.coordinates;
  const areas = polygons.map((poly: any) => polygonArea(poly[0]));
  const totalArea = areas.reduce((acc, a) => acc + a, 0);

  // 작은 폴리곤 제외
  const filtered = polygons
    .map((poly, index) => ({ poly, area: areas[index], index }))
    .filter((item) => item.area / totalArea >= areaThresholdRatio);

  if (filtered.length === 0) return [];

  const filteredTotalArea = filtered.reduce((acc, item) => acc + item.area, 0);
  let allocatedCounts = filtered.map(
    (item) => Math.ceil((item.area / filteredTotalArea) * desiredCount * 1.5) // 🔥 초과 개수 적용
  );

  // 개수 조정
  let sumAllocated = allocatedCounts.reduce((acc, count) => acc + count, 0);
  while (sumAllocated < desiredCount) {
    const maxIdx = filtered.reduce(
      (maxI, item, i) => (item.area > filtered[maxI].area ? i : maxI),
      0
    );
    allocatedCounts[maxIdx]++;
    sumAllocated++;
  }

  let result: Point[] = [];
  filtered.forEach((item: any, i: number) => {
    let pts = generatePointsPoissonDiskCentered(
      item.poly[0],
      radius,
      allocatedCounts[i]
    );
    result = result.concat(pts);
  });
  return result.slice(0, desiredCount);
}
