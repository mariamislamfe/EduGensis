"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowDown, Download, PanelTopClose, PanelTopOpen } from "lucide-react";
import SlideView from "@/components/SlideView";
import { useRoomStream } from "@/hooks/useRoomStream";
import { useStoredState } from "@/hooks/useStoredState";
import { cn } from "@/lib/cn";
import { slideLabel } from "@/lib/speech/announcements";
import { downloadTranscript } from "@/lib/transcript";
import DisplaySettings, { TEXT_SIZES, useDisplaySettings } from "./DisplaySettings";
import RoomHeader from "./RoomHeader";
import RoomMessage from "./RoomMessage";
import { roomStatus } from "./roomStatus";

const STICK_TO_BOTTOM_THRESHOLD = 80;

export default function CaptionsRoom({ code }: { code: string }) {
  const { room, status } = useRoomStream(code);
  const display = useDisplaySettings();
  const [showSlide, setShowSlide] = useStoredState("captions.showSlide", true);

  const feedRef = useRef<HTMLDivElement>(null);
  const [following, setFollowing] = useState(true);

  const captionCount = room?.captions.length ?? 0;
  const interim = room?.interim ?? "";

  // Keep the newest line in view unless the student scrolled up to re-read.
  useEffect(() => {
    const feed = feedRef.current;
    if (feed && following) feed.scrollTop = feed.scrollHeight;
  }, [captionCount, interim, following, display.size]);

  function handleScroll() {
    const feed = feedRef.current;
    if (!feed) return;
    const distance = feed.scrollHeight - feed.scrollTop - feed.clientHeight;
    setFollowing(distance < STICK_TO_BOTTOM_THRESHOLD);
  }

  if (status === "not-found") {
    return <RoomMessage title="الحصة دي مش موجودة" body="ممكن تكون خلصت أو الكود غلط." />;
  }
  if (!room) return <RoomMessage title="بنتصل بالحصة…" loading />;

  const { slide } = room;

  return (
    <div data-theme={display.theme} className="flex h-screen flex-col bg-canvas text-ink">
      <RoomHeader title={room.title} status={roomStatus(room, status)}>
        {slide && (
          <button
            type="button"
            onClick={() => setShowSlide(!showSlide)}
            aria-pressed={showSlide}
            className="btn-ghost"
          >
            {showSlide ? <PanelTopClose size={18} aria-hidden="true" /> : <PanelTopOpen size={18} aria-hidden="true" />}
            <span className="hidden sm:inline">{showSlide ? "اخفي الشريحة" : "اظهر الشريحة"}</span>
          </button>
        )}
        <DisplaySettings {...display} />
        <button
          type="button"
          onClick={() => downloadTranscript(room.title, room.captions)}
          disabled={captionCount === 0}
          className="btn-ghost"
          aria-label="نزّل نص الحصة"
        >
          <Download size={18} aria-hidden="true" />
        </button>
      </RoomHeader>

      <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
        {slide && showSlide && (
          <aside className="shrink-0 border-b border-line bg-sunken p-3 lg:w-[40%] lg:border-b-0 lg:border-e lg:p-5">
            <SlideView
              text={slide.text}
              image={slide.image}
              label={slideLabel(slide)}
              className="mx-auto max-h-[30vh] max-w-[calc(30vh*16/9)] lg:max-h-none lg:max-w-none"
            />
            <p className="mt-2 text-center text-sm text-muted">{slideLabel(slide)}</p>
          </aside>
        )}

        <section className="relative min-h-0 flex-1" aria-label="كلام المدرس">
          <div
            ref={feedRef}
            onScroll={handleScroll}
            role="log"
            className={cn(
              "h-full overflow-y-auto px-5 py-6 font-semibold leading-relaxed sm:px-10",
              TEXT_SIZES[display.size],
            )}
          >
            {captionCount === 0 && !interim ? (
              <p className="text-center text-base font-normal text-muted">
                {room.ended
                  ? "الحصة خلصت."
                  : room.live
                    ? "المدرس بيتكلم… الكلام هيظهر هنا."
                    : "مستنيين المدرس يبدأ الشرح."}
              </p>
            ) : (
              <div className="mx-auto max-w-4xl space-y-4">
                {room.captions.map((caption) => (
                  <p key={caption.id} dir="auto">
                    {caption.text}
                  </p>
                ))}
                {interim && (
                  <p dir="auto" className="text-muted">
                    {interim}
                  </p>
                )}
              </div>
            )}
          </div>

          {!following && (
            <button
              type="button"
              onClick={() => setFollowing(true)}
              className="btn-primary absolute inset-x-0 bottom-5 mx-auto w-fit shadow-card"
            >
              <ArrowDown size={16} aria-hidden="true" />
              آخر كلام
            </button>
          )}
        </section>
      </div>
    </div>
  );
}
