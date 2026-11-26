"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Captions,
  Maximize,
  Mic,
  MicOff,
  QrCode,
  Volume2,
  VolumeX,
} from "lucide-react";
import Logo from "@/components/Logo";
import SlideView from "@/components/SlideView";
import StatusBadge from "@/components/StatusBadge";
import { useSpeaker } from "@/hooks/useSpeaker";
import { useStoredState } from "@/hooks/useStoredState";
import { useTranscriber } from "@/hooks/useTranscriber";
import { cn } from "@/lib/cn";
import { RoomPublisher } from "@/lib/rooms/client";
import type { Caption, RoomCredentials } from "@/lib/rooms/types";
import type { Deck } from "@/lib/slides";
import { slideLabel, slideSpeech } from "@/lib/speech/announcements";
import type { TranscriberError, TranscriptChunk } from "@/lib/speech/types";
import CaptionTicker from "./CaptionTicker";
import JoinPanel from "./JoinPanel";
import SessionEnded from "./SessionEnded";

interface PresenterProps {
  credentials: RoomCredentials;
  deck: Deck | null;
  title: string;
  language: string;
}

const MIC_ERRORS: Record<TranscriberError, string> = {
  unsupported: "المتصفح ده مش بيدعم تحويل الكلام لكتابة. استخدم Google Chrome أو Microsoft Edge.",
  permission: "لازم تسمح باستخدام المايك من إعدادات المتصفح.",
  network: "خدمة تحويل الكلام مش متاحة دلوقتي، بنحاول تاني…",
  unknown: "حصلت مشكلة في المايك. جرّب توقفه وتشغله تاني.",
};

export default function Presenter({ credentials, deck, title, language }: PresenterProps) {
  const publisher = useMemo(() => new RoomPublisher(credentials), [credentials]);
  const stageRef = useRef<HTMLDivElement>(null);
  const captionCount = useRef(0);

  const slides = deck?.slides ?? [];
  const [index, setIndex] = useState(0);
  const [captions, setCaptions] = useState<Caption[]>([]);
  const [interim, setInterim] = useState("");
  const [joinOpen, setJoinOpen] = useState(true);
  const [ended, setEnded] = useState(false);

  const [showCaptions, setShowCaptions] = useStoredState("presenter.captions", true);
  const [readSlides, setReadSlides] = useStoredState("presenter.readSlides", false);

  const { speak, cancel: cancelSpeech, speaking } = useSpeaker();

  const handleChunk = useCallback(
    ({ text, final }: TranscriptChunk) => {
      const caption: Caption = {
        id: `${Date.now().toString(36)}-${captionCount.current++}`,
        text,
        final,
        at: Date.now(),
      };

      publisher.send({ type: "caption", caption });

      if (!final) {
        setInterim(text);
        return;
      }
      setInterim("");
      setCaptions((current) => [...current, caption]);
    },
    [publisher],
  );

  const mic = useTranscriber(handleChunk);

  useEffect(() => {
    publisher.send({ type: "live", live: mic.listening });
    if (!mic.listening) setInterim("");
  }, [mic.listening, publisher]);

  const slide = slides[index];

  useEffect(() => {
    if (!slide) return;
    publisher.send({
      type: "slide",
      slide: { index, total: slides.length, text: slide.text, image: slide.image },
    });
  }, [index, slide, slides.length, publisher]);

  const readSlide = useCallback(() => {
    if (!slide) return;
    speak(slideSpeech({ index, total: slides.length, text: slide.text }, language));
  }, [index, slide, slides.length, language, speak]);

  useEffect(() => {
    if (readSlides) readSlide();
    // Only read automatically when the slide changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index]);

  const goTo = useCallback(
    (next: number) => setIndex(Math.min(Math.max(next, 0), Math.max(slides.length - 1, 0))),
    [slides.length],
  );

  useEffect(() => {
    function handleKey(event: KeyboardEvent) {
      const target = event.target as HTMLElement;
      if (target.closest("input, select, textarea, dialog")) return;

      const actions: Record<string, () => void> = {
        ArrowRight: () => goTo(index + 1),
        PageDown: () => goTo(index + 1),
        ArrowLeft: () => goTo(index - 1),
        PageUp: () => goTo(index - 1),
        Home: () => goTo(0),
        End: () => goTo(slides.length - 1),
      };

      const action = actions[event.key];
      if (action) {
        event.preventDefault();
        action();
      }
    }

    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [goTo, index, slides.length]);

  useEffect(() => {
    function warnBeforeLeaving(event: BeforeUnloadEvent) {
      event.preventDefault();
    }
    if (!ended) window.addEventListener("beforeunload", warnBeforeLeaving);
    return () => window.removeEventListener("beforeunload", warnBeforeLeaving);
  }, [ended]);

  function toggleMic() {
    if (mic.listening) mic.stop();
    else mic.start(language);
  }

  function endSession() {
    if (!window.confirm("متأكد إنك عايز تنهي الحصة؟")) return;
    mic.stop();
    cancelSpeech();
    publisher.send({ type: "end" });
    setEnded(true);
  }

  if (ended) return <SessionEnded title={title} captions={captions} />;

  return (
    <div className="flex h-screen flex-col">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-line bg-surface px-4 py-3">
        <div className="flex min-w-0 items-center gap-4">
          <Logo />
          {title && (
            <span className="hidden truncate text-sm text-muted sm:inline" dir="auto">
              {title}
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          <StatusBadge status={mic.listening ? "live" : "paused"} />
          <button type="button" onClick={() => setJoinOpen(true)} className="btn-outline">
            <QrCode size={16} aria-hidden="true" />
            <span dir="ltr" className="font-bold tracking-widest">
              {credentials.code}
            </span>
          </button>
          <button type="button" onClick={endSession} className="btn-ghost text-live">
            إنهاء الحصة
          </button>
        </div>
      </header>

      <main ref={stageRef} className="relative flex min-h-0 flex-1 flex-col bg-sunken">
        {slide ? (
          <div className="flex min-h-0 flex-1 items-center justify-center p-4">
            <SlideView
              text={slide.text}
              image={slide.image}
              label={slideLabel({ index, total: slides.length })}
              className="max-h-full max-w-[calc((100vh-12rem)*16/9)] shadow-card"
            />
          </div>
        ) : (
          <div className="flex flex-1 items-center justify-center p-8 text-center text-muted">
            {captions.length === 0 && !interim && (
              <p className="max-w-md text-lg">
                شغّل المايك واتكلم، وكلامك هيظهر هنا وعند الطلاب.
              </p>
            )}
          </div>
        )}

        {(showCaptions || !slide) && (
          <CaptionTicker
            captions={captions}
            interim={interim}
            className={cn(slide ? "absolute inset-x-4 bottom-4" : "absolute inset-x-8 bottom-8")}
            large={!slide}
          />
        )}
      </main>

      {mic.error && (
        <p role="alert" className="bg-live/10 px-4 py-2 text-center text-sm font-semibold text-live">
          {MIC_ERRORS[mic.error]}
        </p>
      )}

      <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-line bg-surface px-4 py-3">
        <button
          type="button"
          onClick={toggleMic}
          aria-pressed={mic.listening}
          className={cn("btn h-12 px-5 text-base", mic.listening ? "bg-live text-white hover:bg-live/90" : "btn-primary")}
        >
          {mic.listening ? <MicOff size={18} aria-hidden="true" /> : <Mic size={18} aria-hidden="true" />}
          {mic.listening ? "وقّف المايك" : "شغّل المايك"}
        </button>

        {slides.length > 0 && (
          <div className="flex items-center gap-2">
            <button type="button" onClick={() => goTo(index - 1)} disabled={index === 0} className="btn-outline" aria-label="الشريحة السابقة">
              <ChevronRight size={20} aria-hidden="true" />
            </button>
            <span className="min-w-20 text-center text-sm font-bold tabular-nums" aria-live="polite">
              {index + 1} من {slides.length}
            </span>
            <button type="button" onClick={() => goTo(index + 1)} disabled={index >= slides.length - 1} className="btn-outline" aria-label="الشريحة التالية">
              <ChevronLeft size={20} aria-hidden="true" />
            </button>
          </div>
        )}

        <div className="flex flex-wrap items-center gap-1">
          {slides.length > 0 && (
            <>
              <button type="button" onClick={speaking ? cancelSpeech : readSlide} className="btn-ghost">
                {speaking ? <VolumeX size={16} aria-hidden="true" /> : <Volume2 size={16} aria-hidden="true" />}
                {speaking ? "إيقاف القراءة" : "اقرأ الشريحة"}
              </button>
              <ToggleButton pressed={readSlides} onChange={setReadSlides}>
                قراءة تلقائية
              </ToggleButton>
              <ToggleButton pressed={showCaptions} onChange={setShowCaptions}>
                <Captions size={16} aria-hidden="true" />
                الترجمة على الشاشة
              </ToggleButton>
            </>
          )}
          <button
            type="button"
            onClick={() => stageRef.current?.requestFullscreen()}
            className="btn-ghost"
            aria-label="ملء الشاشة"
          >
            <Maximize size={16} aria-hidden="true" />
          </button>
        </div>
      </footer>

      <JoinPanel code={credentials.code} open={joinOpen} onClose={() => setJoinOpen(false)} />
    </div>
  );
}

function ToggleButton({
  pressed,
  onChange,
  children,
}: {
  pressed: boolean;
  onChange: (value: boolean) => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      onClick={() => onChange(!pressed)}
      className={cn("btn", pressed ? "bg-accent-soft text-accent" : "text-muted hover:bg-sunken")}
    >
      {children}
    </button>
  );
}
