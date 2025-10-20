"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import groupedData from "../../util/data/finalGroupData2.json";
//import data from "../../util/data/subgrouped234.json";
import { debounce } from "@/app/util/emojiUtil";
import {
  useCanvasDrawData,
  useCanvasLegend,
} from "@/app/(route)/hook/canvasMapHook";
import { createPortal } from "react-dom";
import { Loading } from "../common";

export default function UnicodeMain() {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const offscreenCanvasRef = useRef<any>(null);
  const bitmapRef = useRef<ImageBitmap | null>(null);

  // 줌 & 드래그 상태 관리
  const scaleRef = useRef(0.6);
  const offsetRef = useRef({ x: 0, y: 0 });

  const isDraggingRef = useRef(false);
  const lastPointerPosRef = useRef({ x: 0, y: 0 });
  const animationIdRef = useRef<number>(0);

  const cellSize = 20; // 격자 크기
  const [canvasSize, setCanvasSize] = useState({ width: 0, height: 0 });
  const pp = 3;

  const pixelRatio =
    typeof window !== "undefined"
      ? Math.max(pp, window.devicePixelRatio || pp)
      : pp;

  const canvasData = useRef<any>(null);

  const [copyResult, setCopyResult] = useState<{
    emoji: string;
    x: number;
    y: number;
  } | null>(null);

  const [IsLoading, setLoading] = useState<boolean>(true);

  const { setCanvasDrawData, copySearchData } = useCanvasDrawData();
  const { category, setCategory } = useCanvasLegend();

  useEffect(() => {
    if (canvasData.current) {
      setCanvasDrawData(canvasData.current);
    }
  }, [canvasData.current]);

  useEffect(() => {
    // ✅ category가 존재하지 않거나 배열이 아니면 실행 중단
    if (!copySearchData) {
      return;
    }
    if (
      !copySearchData ||
      copySearchData.x === null ||
      copySearchData.y === null
    ) {
      return;
    }

    const parserData = {
      ...copySearchData,
      adjustedX: copySearchData.x * pixelRatio + cellSize * (pp * 2),
      adjustedY: copySearchData.y * pixelRatio + cellSize * (pp * 2),
    };

    // ✅ 정상적인 경우에만 이동 실행
    moveToPosition(
      copySearchData.x * pixelRatio,
      copySearchData.y * pixelRatio,
      1,
      () => drawHoveredEmoji(parserData)
    );
  }, [copySearchData]);

  useEffect(() => {
    // ✅ category가 존재하지 않거나 배열이 아니면 실행 중단

    if (!category || !Array.isArray(category)) {
      return;
    }
    // ✅ clickFlag가 true인 아이템 찾기
    const clickItem = category.find((item: any) => item.clickFlag);

    // ✅ clickItem이 없거나 좌표 값이 null이면 실행하지 않음
    if (!clickItem || clickItem.x === null || clickItem.y === null) {
      return;
    }

    // ✅ 정상적인 경우에만 이동 실행
    moveToGroupPosition(
      clickItem.x * pixelRatio + cellSize * (pp * 2),
      clickItem.y * pixelRatio + cellSize * (pp * 2),
      0.4
    );
  }, [category]);

  useEffect(() => {
    const updateCanvasSize = () => {
      if (containerRef.current) {
        const { clientWidth, clientHeight } = containerRef.current;
        const referenceWidth = 2558;
        const referenceHeight = 1223;

        // 클라이언트의 가로, 세로 크기에 따른 스케일 계산
        const scaleX = clientWidth / referenceWidth;
        const scaleY = clientHeight / referenceHeight;

        // 두 값 중 작은 값을 기본 스케일로 사용한 후, 추가적인 계수를 곱해 축소.
        const baseScale = Math.min(scaleX, scaleY);
        const adjustedScale = baseScale * 0.6; // 여기서 0.8은 추가 축소 비율

        scaleRef.current = adjustedScale;
        setCanvasSize({ width: clientWidth, height: clientHeight });
      }
    };

    // ✅ 디바운싱 적용 (300ms 후 실행)
    const debouncedUpdateCanvasSize = debounce(updateCanvasSize, 300);

    window.addEventListener("resize", debouncedUpdateCanvasSize);
    updateCanvasSize(); // 초기 실행

    return () => {
      window.removeEventListener("resize", debouncedUpdateCanvasSize);
    };
  }, []);

  useEffect(() => {
    if (!canvasRef.current) return;
    // OffscreenCanvas 생성 (display용 canvas와는 별개로 생성)
    if (canvasSize.width !== 0) {
      setLoading(true);

      offscreenCanvasRef.current = new OffscreenCanvas(
        canvasSize.width * pixelRatio,
        canvasSize.height * pixelRatio
      );
      // Worker 생성 및 초기 메시지 전송
      const worker = new Worker(new URL("./DrawWorker.js", import.meta.url));

      // const groupedData = Object.entries(data).map(([category, dataObj]) => ({
      //   category,
      //   //@ts-ignore
      //   subgroups: Object.entries(dataObj.subcategories).map(
      //     ([subgroup, subData]) => ({
      //       name: subgroup,
      //       //@ts-ignore
      //       emojis: subData.emojis.map((emoji) => ({
      //         emoji: emoji.emoji_code,
      //         x: emoji.x,
      //         y: emoji.y,
      //         category: emoji.category,
      //         subcategory: emoji.subcategory,
      //         name: emoji.name,
      //         short_name: emoji.short_name,
      //         short_names: emoji.short_names,
      //       })),
      //     })
      //   ),
      // }));
      // console.log(groupedData);

      worker.postMessage(
        {
          canvas: offscreenCanvasRef.current,
          groupedData,
          cellSize,
          pixelRatio,
        },
        [offscreenCanvasRef.current]
      );
      worker.onmessage = (e) => {
        if (e.data.status === "done") {
          // dData, groupCenters 등의 데이터 업데이트
          canvasData.current = e.data.dData;
          setCategory(e.data.groupCenters);

          // 결과 ImageBitmap를 별도의 ref에 저장
          bitmapRef.current = e.data.bitmap;
          // display canvas에 그림 업데이트
          drawMainCanvas();

          setLoading(false);
        }
      };

      return () => {
        worker.terminate();
      };
    }
  }, [canvasSize]);

  const moveToPosition = (
    targetX: number,
    targetY: number,
    targetScale: number,
    onComplete?: () => void
  ) => {
    if (!canvasRef.current) return;

    if (!canvasRef.current || !canvasData.current) return null; // 데이터가 없으면 중단
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();

    // 📌 현재 스케일 및 오프셋 값 가져오기
    const currentScale = scaleRef.current;
    const currentOffsetX = offsetRef.current.x;
    const currentOffsetY = offsetRef.current.y;

    // 📌 목표 스케일 제한 (최소 1, 최대 8)
    targetScale = Math.max(0.2, Math.min(targetScale, 8));

    // 📌 목표 좌표를 현재 스케일에 맞게 변환
    const worldX = targetX * currentScale;
    const worldY = targetY * currentScale;
    // 📌 화면 중앙에 맞추기 위해 새로운 오프셋 계산
    const newOffsetX = rect.width / 2 - worldX * (targetScale / currentScale);
    const newOffsetY = rect.height / 2 - worldY * (targetScale / currentScale);

    // 📌 부드러운 애니메이션 적용
    let animationFrame: number;
    const duration = 500; // 애니메이션 지속 시간 (ms)
    const startTime = performance.now();

    const animate = (time: number) => {
      const elapsed = time - startTime;
      const t = Math.min(1, elapsed / duration); // 0~1 사이의 값으로 애니메이션 진행률 계산

      // 📌 이징 함수 (부드러운 감속 효과 적용)
      const easeInOutQuad =
        t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;

      // 📌 현재 애니메이션 프레임에서의 값 계산
      scaleRef.current =
        currentScale + (targetScale - currentScale) * easeInOutQuad;
      offsetRef.current.x =
        currentOffsetX + (newOffsetX - currentOffsetX) * easeInOutQuad;
      offsetRef.current.y =
        currentOffsetY + (newOffsetY - currentOffsetY) * easeInOutQuad;

      // 📌 캔버스 다시 그리기
      drawMainCanvas();

      if (t < 1) {
        animationFrame = requestAnimationFrame(animate);
      } else {
        // 📌 애니메이션이 끝났을 때 콜백 실행
        if (onComplete) onComplete();
      }
    };

    animationFrame = requestAnimationFrame(animate);
  };

  const moveToGroupPosition = (
    targetX: number,
    targetY: number,
    targetScale: number,
    onComplete?: () => void
  ) => {
    if (!canvasRef.current || !canvasData.current) return;
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    // 📌 현재 스케일 및 오프셋 값 가져오기
    const currentScale = scaleRef.current;
    const currentOffsetX = offsetRef.current.x;
    const currentOffsetY = offsetRef.current.y;

    // 📌 목표 스케일 제한 (최소 0.2, 최대 8)
    targetScale = Math.max(0.2, Math.min(targetScale, 8));

    // 📌 목표 좌표를 현재 스케일에 맞게 변환
    const worldX = targetX * currentScale;
    const worldY = targetY * currentScale;

    // 📌 화면 중앙에 맞추기 위해 새로운 오프셋 계산
    const newOffsetX = rect.width / 4 - worldX * (targetScale / currentScale);
    const newOffsetY = -worldY * (targetScale / currentScale) + 70;

    // 📌 부드러운 애니메이션 적용
    let animationFrame: number;
    const duration = 500; // 애니메이션 지속 시간 (ms)
    const startTime = performance.now();

    const animate = (time: number) => {
      const elapsed = time - startTime;
      const t = Math.min(1, elapsed / duration); // 0~1 사이의 값으로 애니메이션 진행률 계산

      // 📌 이징 함수 (부드러운 감속 효과 적용)
      const easeInOutQuad =
        t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;

      // 📌 현재 애니메이션 프레임에서의 값 계산
      scaleRef.current =
        currentScale + (targetScale - currentScale) * easeInOutQuad;
      offsetRef.current.x =
        currentOffsetX + (newOffsetX - currentOffsetX) * easeInOutQuad;
      offsetRef.current.y =
        currentOffsetY + (newOffsetY - currentOffsetY) * easeInOutQuad;

      // 📌 캔버스 다시 그리기
      drawMainCanvas();

      if (t < 1) {
        animationFrame = requestAnimationFrame(animate);
      } else {
        // 📌 애니메이션이 끝났을 때 콜백 실행
        if (onComplete) onComplete();
      }
    };

    animationFrame = requestAnimationFrame(animate);
  };

  useEffect(() => {
    if (copyResult) {
      const timer = setTimeout(() => setCopyResult(null), 1000);
      return () => clearTimeout(timer);
    }
  }, [copyResult]);
  const { setRecentSearchData } = useCanvasDrawData();
  const copyToClipboard = async (text: string, x: number, y: number) => {
    if (!document.hasFocus()) {
      return;
    }

    try {
      await navigator.clipboard.writeText(text);
      const storedEmojis = JSON.parse(
        localStorage.getItem("recentEmojis") || "[]"
      );
      const updatedEmojis = [
        text,
        ...storedEmojis.filter((e: any) => e !== text),
      ].slice(0, 10);

      localStorage.setItem("recentEmojis", JSON.stringify(updatedEmojis));
      setRecentSearchData(updatedEmojis);
      setCopyResult({
        emoji: text,
        x: x, // ✅ 화면 기준 X 좌표
        y: y, // ✅ 화면 기준 Y 좌표
      });
    } catch (err) {
      setCopyResult(null);
    }
  };

  /**
   *
   * Draw Start
   */

  const drawMainCanvas = useCallback(() => {
    if (!canvasRef.current || !bitmapRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const { width, height } = canvasSize;
    if (width <= 0 || height <= 0) return;

    // display canvas 크기 업데이트
    canvas.width = width * pixelRatio;
    canvas.height = height * pixelRatio;

    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    ctx.font = "'Noto Color Emoji', Arial";

    ctx.resetTransform?.();
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.scale(pixelRatio, pixelRatio);

    // 사용자 인터랙션 좌표 적용
    ctx.translate(offsetRef.current.x, offsetRef.current.y);
    ctx.scale(scaleRef.current, scaleRef.current);

    // OffscreenCanvas의 내용을 display canvas에 복사
    ctx.drawImage(bitmapRef.current, 0, 0);
  }, [canvasSize, pixelRatio]);
  /**
   *
   * Draw End
   */

  /**
   *
   * Event Start
   */

  const clearHoveredEmoji = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // ✅ 캔버스 다시 그려서 기존 이모지 제거
    drawMainCanvas();
  };

  const handleEmojiDetection = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas || !canvasData.current) return null; // 데이터가 없으면 중단

    const rect = canvas.getBoundingClientRect();

    // 클릭 위치를 캔버스 좌표로 변환 (offset, scale, pixelRatio 적용)
    const posX =
      (clientX - rect.left - offsetRef.current.x) /
      (scaleRef.current * pixelRatio);
    const posY =
      (clientY - rect.top - offsetRef.current.y) /
      (scaleRef.current * pixelRatio);

    let closestEmoji: any = null;
    let minDistance: number = Infinity;
    let foundEmoji = false;

    // 저장된 canvasData.current에서 직접 이모지 찾기

    for (let cell of canvasData.current) {
      // 오프스크린 캔버스에서 그릴 때 이미 보정된 좌표라 가정
      const emojiX = cell.x + cellSize * 2;
      const emojiY = cell.y + cellSize * 2;

      // 클릭한 위치가 이모지 영역 내에 있는지 확인 (cellSize 기준)
      if (
        posX >= emojiX - cellSize / 2 &&
        posX <= emojiX + cellSize / 2 &&
        posY >= emojiY - cellSize / 2 &&
        posY <= emojiY + cellSize / 2
      ) {
        foundEmoji = true;
        const dx = posX - emojiX;
        const dy = posY - emojiY;
        const distance = Math.sqrt(dx * dx + dy * dy);

        if (distance < minDistance) {
          minDistance = distance;
          closestEmoji = {
            ...cell,
            // 반환할 때 실제 그려진 좌표를 사용
            adjustedX: posX * pixelRatio,
            adjustedY: posY * pixelRatio,
          };
        }
      }
    }

    return foundEmoji ? closestEmoji : null;
  };

  const drawHoveredEmoji = (propsHoveredEmoji: any) => {
    let hoveredEmoji;
    if (!propsHoveredEmoji.adjustedX || !propsHoveredEmoji.adjustedY) {
      if (!canvasRef.current || !canvasData.current) return null; // 데이터가 없으면 중단
      const rect = canvasRef.current.getBoundingClientRect();

      // 클릭 위치를 캔버스 좌표로 변환 (offset, scale, pixelRatio 적용)
      const posX =
        (propsHoveredEmoji.x - rect.left - offsetRef.current.x) /
        (scaleRef.current * pixelRatio);
      const posY =
        (propsHoveredEmoji.x - rect.top - offsetRef.current.y) /
        (scaleRef.current * pixelRatio);

      hoveredEmoji = {
        ...propsHoveredEmoji,
        // 반환할 때 실제 그려진 좌표를 사용
        adjustedX: posX * pixelRatio,
        adjustedY: posY * pixelRatio,
      };
    } else {
      hoveredEmoji = propsHoveredEmoji;
    }
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // 기존 캔버스를 다시 그림
    drawMainCanvas();

    ctx.save();
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    // 현재 줌 레벨 가져오기
    const scale = scaleRef.current;

    // // 1. Hover 원 크기 조정
    // const baseCircleSize = 50;
    // const hoverCircleSize = Math.max(
    //   20,
    //   Math.min(60, baseCircleSize / (scale * 0.8))
    // );

    // // 2. 이모지 크기 조정
    // const baseFontSize = 24;
    // const hoverFontSize = Math.max(
    //   12,
    //   Math.min(40, baseFontSize / (scale * 0.7))
    // );

    // // 3. 텍스트 크기 조정
    // const hoverLabelSize = Math.max(10, hoverFontSize * 0.9);

    // 1. Hover 원 크기 조정
    const baseCircleSize = 50;
    const hoverCircleSize = Math.max(
      20,
      Math.max(60, baseCircleSize / (scale * 0.8))
    );

    // 2. 이모지 크기 조정
    const baseFontSize = 24;
    const hoverFontSize = Math.max(
      12,
      Math.max(40, baseFontSize / (scale * 0.7))
    );

    // 3. 텍스트 크기 조정
    const hoverLabelSize = Math.max(10, hoverFontSize * 0.9);

    // 4. Hover 원 배경 적용
    ctx.fillStyle = "rgba(0, 0, 139, 0.2)";
    ctx.beginPath();
    // 여기서도 실제 이모지가 그려진 위치(보정된 좌표)를 사용
    ctx.arc(
      hoveredEmoji.adjustedX,
      hoveredEmoji.adjustedY,
      hoverCircleSize,
      0,
      Math.PI * 2
    );
    ctx.fill();

    // 5. Hover된 이모지 렌더링
    ctx.font = `${hoverFontSize}px "Noto Color Emoji", sans-serif`;
    ctx.fillStyle = "#000";
    ctx.fillText(
      hoveredEmoji.emoji,
      hoveredEmoji.adjustedX,
      hoveredEmoji.adjustedY
    );

    // 6. 대비되는 텍스트 색상 선택
    const textColor = "#333";

    // 7. Hover된 이모지 아래에 이름 표시
    ctx.font = `800 ${hoverLabelSize}px Arial`;
    const textMetrics = ctx.measureText(hoveredEmoji.name);
    const textWidth = textMetrics.width;
    const paddingX = 10;
    const paddingY = 4;
    const totalWidth = textWidth + paddingX * 2;
    const totalHeight = hoverLabelSize + paddingY * 2;

    if (hoveredEmoji.category.split("-")[0] !== "유니코드") {
      ctx.fillStyle = "rgba(255, 255, 255, 0.9)";
      // 배경 사각형도 보정된 좌표를 기준으로 계산
      ctx.fillRect(
        hoveredEmoji.adjustedX - totalWidth / 2,
        hoveredEmoji.adjustedY + hoverCircleSize - 5,
        totalWidth,
        totalHeight
      );

      // 텍스트 그리기
      ctx.fillStyle = textColor;
      ctx.fillText(
        hoveredEmoji.name,
        hoveredEmoji.adjustedX,
        hoveredEmoji.adjustedY + hoverCircleSize - 5 + totalHeight / 2
      );
    }

    ctx.restore();
  };

  const dragDistanceRef = useRef(0); // ✅ 이동 거리 누적 변수 추가
  const hoveredEmojiRef = useRef<any>(null); // ✅ 현재 hover 중인 이모지 저장
  const hoverTimeoutRef = useRef<number | null>(null);

  const handleWheel = useCallback(
    (e: React.WheelEvent<HTMLCanvasElement>) => {
      const zoomIntensity = 0.002;
      const oldScale = scaleRef.current;
      let newScale = oldScale - e.deltaY * zoomIntensity;
      newScale = Math.max(0.3, Math.min(newScale, 2));
      if (newScale === oldScale) return;

      const rect = e.currentTarget.getBoundingClientRect();
      const mouseX = e.clientX - rect.left;
      const mouseY = e.clientY - rect.top;

      // 기존 스케일을 기준으로 월드 좌표 계산
      const worldX = (mouseX - offsetRef.current.x) / oldScale;
      const worldY = (mouseY - offsetRef.current.y) / oldScale;

      // 새로운 스케일 적용 및 마우스 위치가 고정되도록 오프셋 재계산
      scaleRef.current = newScale;
      offsetRef.current.x = mouseX - worldX * newScale;
      offsetRef.current.y = mouseY - worldY * newScale;

      // 그리기 업데이트
      if (animationIdRef.current === 0) {
        animationIdRef.current = requestAnimationFrame(() => {
          drawMainCanvas();
          animationIdRef.current = 0;
        });
      }
    },
    [drawMainCanvas]
  );

  const handlePointerMove = useCallback(
    (e: React.PointerEvent<HTMLCanvasElement>) => {
      if (
        !canvasRef.current ||
        !canvasData.current ||
        canvasData.current.length === 0
      ) {
        return;
      }
      canvasRef.current.classList.remove("cursor-pointer");
      // 드래그 중이 아니면 이모지 처리 등 다른 작업 실행
      if (!isDraggingRef.current) {
        const hoveredEmoji: any = handleEmojiDetection(e.clientX, e.clientY);

        if (hoveredEmojiRef.current !== hoveredEmoji) {
          hoveredEmojiRef.current = hoveredEmoji;
          if (hoverTimeoutRef.current) {
            clearTimeout(hoverTimeoutRef.current);
          }
          if (hoveredEmoji) {
            //canvasRef.current.style.cursor = "pointer";
            canvasRef.current.classList.add("cursor-pointer");
            // canvasRef.current.classList.add(
            //   "cursor-[url(/icons8-커서-48.png),_pointer"
            // );

            hoverTimeoutRef.current = window.setTimeout(() => {
              if (hoveredEmojiRef.current === hoveredEmoji) {
                drawHoveredEmoji(hoveredEmoji);
              }
            }, 0);
          } else {
            clearHoveredEmoji();
          }
        }
        return;
      }
      canvasRef.current.classList.add("cursor-grabbing");
      const dx = e.clientX - lastPointerPosRef.current.x;
      const dy = e.clientY - lastPointerPosRef.current.y;
      if (Math.abs(dx) < 20 && Math.abs(dy) < 20) return;

      const rect = canvasRef.current.getBoundingClientRect();
      const pixelScale = scaleRef.current * pixelRatio;
      const visibleWidthData = rect.width / pixelScale;
      const visibleHeightData = rect.height / pixelScale;

      // 현재 view의 좌측 상단 데이터 좌표 (data space)
      const currentViewStartX = -offsetRef.current.x / pixelScale;
      const currentViewStartY = -offsetRef.current.y / pixelScale;

      // 마우스 이동을 반영한 새로운 view 시작 좌표 (data space)
      const newViewStartX = currentViewStartX - dx / pixelScale;
      const newViewStartY = currentViewStartY - dy / pixelScale;
      const dragPading = 500;

      // 데이터 범위 (마진 포함)
      const dataMinX = canvasData.current[0].x - dragPading;
      const dataMinY = canvasData.current[0].y - dragPading;
      const dataMaxX = canvasData.current[1040].x + dragPading;
      const dataMaxY =
        canvasData.current[canvasData.current.length - 1].y + dragPading;
      // x축: view 시작 좌표는 dataMinX ~ dataMaxX 사이로 clamping
      const clampedViewStartX = Math.min(
        Math.max(newViewStartX, dataMinX),
        dataMaxX - visibleWidthData
      );
      // y축: 기존에는 dataMaxY - visibleHeightData로 clamping했으나,
      // 여유 공간을 더 주기 위해 dataMaxY까지 허용
      const clampedViewStartY = Math.min(
        Math.max(newViewStartY, dataMinY),
        dataMaxY - visibleHeightData
      );

      // clamped된 view 좌표를 다시 픽셀 단위 offset으로 변환
      offsetRef.current.x = -clampedViewStartX * pixelScale;
      offsetRef.current.y = -clampedViewStartY * pixelScale;

      // offsetRef.current.x += dx;
      // offsetRef.current.y += dy;

      //lastPointerPosRef.current = { x: e.clientX, y: e.clientY };
      dragDistanceRef.current += Math.sqrt(dx * dx + dy * dy);
      lastPointerPosRef.current = { x: e.clientX, y: e.clientY };
      if (animationIdRef.current === 0) {
        animationIdRef.current = requestAnimationFrame(() => {
          drawMainCanvas();
          animationIdRef.current = 0;
        });
      }
    },
    [drawMainCanvas]
  );

  const handlePointerDown = useCallback(
    (e: React.PointerEvent<HTMLCanvasElement>) => {
      if (canvasRef.current) {
        canvasRef.current.classList.add("cursor-grabbing");
      }

      isDraggingRef.current = true;
      lastPointerPosRef.current = { x: e.clientX, y: e.clientY };
      dragDistanceRef.current = 0; // ✅ 드래그 거리 초기화
    },
    []
  );

  const handlePointerUp = useCallback(
    (e: React.PointerEvent<HTMLCanvasElement>) => {
      e.preventDefault();
      // ✅ 마우스가 canvas 바깥에서 올라갔는지 체크
      if (e.target !== canvasRef.current) {
        console.log("📌 canvas 외부에서 pointerup 발생 → 무시");
        return;
      }

      isDraggingRef.current = false;
      canvasRef.current.classList.remove("cursor-grabbing");
      if (dragDistanceRef.current > 10) {
        return;
      }

      // 📌 클릭 시 이모지 찾기
      const clickedEmoji = handleEmojiDetection(e.clientX, e.clientY);
      if (clickedEmoji) {
        copyToClipboard(
          clickedEmoji.emoji,
          e.clientX + window.scrollX,
          e.clientY + window.scrollY
        );
      } else {
        console.warn("❌ 클릭한 위치에서 이모지를 찾을 수 없음.");
      }
    },
    []
  );

  const handlePointerLeave = useCallback(
    (e: React.PointerEvent<HTMLCanvasElement>) => {
      // canvas 영역 밖으로 나가면 드래그 상태를 중지합니다.
      isDraggingRef.current = false;
      // pointer capture를 사용중이라면 해제합니다.
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    },
    []
  );

  /**
   *
   * Event end
   */

  return (
    <div
      ref={containerRef}
      style={{ fontFamily: "'Noto Color Emoji', Arial" }} // ✅ 폰트 적용
      className="relative w-full h-full border bg-gray"
    >
      <canvas
        ref={canvasRef}
        className="w-full h-full cursor-grab"
        onWheel={handleWheel}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerLeave={handlePointerLeave}
      />
      {IsLoading && (
        <div className="absolute inset-0 flex items-center justify-center bg-white/60">
          <Loading />
        </div>
      )}
      {copyResult &&
        createPortal(
          <div
            className="flex gap-x-2 fixed bg-black text-white text-sm px-4 py-2 rounded-lg shadow-lg transition-opacity duration-500"
            style={{
              top: `${copyResult.y}px`, // ✅ 마우스 위치
              left: `${copyResult.x}px`, // ✅ 마우스 위치
              transform: "translate(-50%, -50%)", // ✅ 위치 중앙 정렬
              pointerEvents: "none", // ✅ 클릭 방지
              zIndex: 9999, // ✅ 최상위로 배치
            }}
          >
            <span style={{ fontFamily: "'Noto Color Emoji', Arial" }}>
              {copyResult.emoji}
            </span>{" "}
            <span>가 복사되었습니다!</span>
          </div>,
          document.body
        )}
    </div>
  );
}
