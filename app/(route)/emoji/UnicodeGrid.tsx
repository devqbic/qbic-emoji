"use client";

import CanvasLegend from "@/app/component/emoji/CanvasLegend";
import CanvasSearch from "@/app/component/emoji/CanvasSearch";
import UnicodeMain from "@/app/component/unicode/UnicodeMain";
import Draggable from "react-draggable";
import { useRef } from "react";

export default function UnicodeGrid() {
  const legendRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLDivElement>(null);

  return (
    <div className="w-full h-full relative">
      {/* 월드맵 그리드 */}
      <UnicodeMain />
      {/* @ts-ignore: Draggable의 nodeRef 타입 에러 무시 */}
      <Draggable nodeRef={legendRef}>
        <div ref={legendRef} className="absolute top-0 left-0">
          <CanvasLegend />
        </div>
      </Draggable>

      {/* @ts-ignore: Draggable의 nodeRef 타입 에러 무시 */}
      <Draggable nodeRef={searchRef}>
        <div ref={searchRef} className="absolute top-0 right-0">
          <CanvasSearch />
        </div>
      </Draggable>
    </div>
  );
}
