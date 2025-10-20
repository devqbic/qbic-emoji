import { ReactNode } from "react";
import EmojiHeader from "../component/layout/Header";
import EmojiFooter from "../component/layout/Footet";
export default function Layout({ children }: { children: ReactNode }) {
  return (
    // <div className="flex flex-col h-screen bg-gray-100">
    //   {/* Header (최상단 고정) */}
    //   <div className="h-[5vh] flex-shrink-0 z-10">
    //     <EmojiHeader />
    //   </div>

    //   {/* Main Content W-full */}
    //   <div className="flex-1 bg-white overflow-hidden px-20">{children}</div>
    //   {/* Main Content (스크롤 X) */}
    //   {/* <div className="flex-1 overflow-hidden mx-auto">{children}</div> */}

    //   {/* Main Content (스크롤 O) */}
    //   {/* <div className="flex-1 overflow-y-auto mx-auto">{children}</div> */}

    //   <Script>(adsbygoogle = window.adsbygoogle || []).push({});</Script>
    //   {/* Footer (최하단 고정) */}
    //   <div className="h-[2.7vh] flex-shrink-0 z-10">
    //     <EmojiFooter />
    //   </div>
    // </div>

    <div className="flex flex-col h-screen">
      <div className="mx-auto h-auto w-full border-b">
        <EmojiHeader />
      </div>

      {/* min-h-0 추가하여 내부 컨텐츠가 부모보다 커지지 않도록 설정 */}
      <div className="flex flex-grow min-h-0 w-full overflow-hidden">
        {/* 컨텐츠 영역 (자동 확장) */}
        <div className="flex-grow">{children}</div>

        {/* 광고 공간 (오른쪽 고정) */}
        {/* <div className="w-[320px] flex-shrink-0 bg-gray-100 border-l">
          <GoogleAd />
        </div> */}
      </div>

      <div className="mx-auto h-auto w-full border-t">
        <EmojiFooter />
      </div>
    </div>
  );
}
