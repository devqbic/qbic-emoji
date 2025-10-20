import { create } from "zustand";

interface CanvasState {
  scale: number;
  offset: { x: number; y: number };
  canvasSize: { width: number; height: number };
  isLoading: boolean;

  setScale: (scale: number) => void;
  setOffset: (x: number, y: number) => void;
  setCanvasSize: (width: number, height: number) => void;
  setLoading: (isLoading: boolean) => void;
}

export const useCanvasStore = create<CanvasState>((set) => ({
  scale: 1,
  offset: { x: 0, y: 0 },
  canvasSize: { width: 0, height: 0 },
  isLoading: true,

  setScale: (scale) => set({ scale }),
  setOffset: (x, y) => set({ offset: { x, y } }),
  setCanvasSize: (width, height) => set({ canvasSize: { width, height } }),
  setLoading: (isLoading) => set({ isLoading }),
}));

export const useCanvasLegend = create<any>((set, get) => {
  const opacity = 0.3;

  return {
    opacity,
    category: [
      {
        color: `rgba(255, 87, 51, ${opacity})`,
        clickFlag: false,
        name: null,
        x: null,
        y: null,
      },
      {
        color: `rgba(255, 141, 26, ${opacity})`,
        clickFlag: false,
        name: null,
        x: null,
        y: null,
      },
      {
        color: `rgba(255, 195, 0, ${opacity})`,
        clickFlag: false,
        name: null,
        x: null,
        y: null,
      },
      {
        color: `rgba(218, 247, 166, ${opacity})`,
        clickFlag: false,
        name: null,
        x: null,
        y: null,
      },
      {
        color: `rgba(51, 255, 87, ${opacity})`,
        clickFlag: false,
        name: null,
        x: null,
        y: null,
      },
      {
        color: `rgba(26, 255, 141, ${opacity})`,
        clickFlag: false,
        name: null,
        x: null,
        y: null,
      },
      {
        color: `rgba(0, 255, 255, ${opacity})`,
        clickFlag: false,
        name: null,
        x: null,
        y: null,
      },
      {
        color: `rgba(51, 153, 255, ${opacity})`,
        clickFlag: false,
        name: null,
        x: null,
        y: null,
      },
      {
        color: `rgba(144, 12, 63, ${opacity})`,
        clickFlag: false,
        name: null,
        x: null,
        y: null,
      },
    ],

    //category: null,
    // ✅ category를 업데이트하는 함수 추가
    setCategory: (newCategory: any) => set({ category: newCategory }),
  };
});

export const useCanvasDrawData = create<any>((set, get) => ({
  canvasDrawData: null,
  copySearchData: null,

  recentSearchData: null,

  setRecentSearchData: (searchdata: any) =>
    set({ recentSearchData: searchdata }),
  setCopySearchData: (sdata: any) => set({ copySearchData: sdata }),
  setCanvasDrawData: (data: any) => set({ canvasDrawData: data }),
}));
