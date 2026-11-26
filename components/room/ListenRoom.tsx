"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronDown, ChevronUp, Headphones, Radio, RotateCcw, Square } from "lucide-react";
import { useRoomStream } from "@/hooks/useRoomStream";
import { useSpeaker } from "@/hooks/useSpeaker";
import { useStoredState } from "@/hooks/useStoredState";
import { playSlideCue, unlockAudio } from "@/lib/audio-cue";
import { cn } from "@/lib/cn";
import type { SlideState, StreamMessage } from "@/lib/rooms/types";
import { slideLabel, slideSpeech } from "@/lib/speech/announcements";
import { INTERFACE_LANGUAGE } from "@/lib/speech/languages";
import DisplaySettings, { TEXT_SIZES, useDisplaySettings } from "./DisplaySettings";
import RoomHeader from "./RoomHeader";
import RoomMessage from "./RoomMessage";
import { roomStatus } from "./roomStatus";

const RATES = [0.75, 1, 1.25, 1.5, 1.75];

const SHORTCUTS = [
  ["Space / R", "إعادة قراءة الشريحة"],
  ["Esc / S", "إيقاف القراءة"],
  ["↑ / ↓", "الشريحة السابقة / التالية"],
  ["L", "الرجوع للشريحة الحالية"],
];

export default function ListenRoom({ code }: { code: string }) {
  const display = useDisplaySettings();
  const { speak, cancel, speaking, supported, voices } = useSpeaker();

  const [started, setStarted] = useState(false);
  const [slides, setSlides] = useState<Record<number, SlideState>>({});
  const [viewing, setViewing] = useState<number | null>(null);
  const [announcement, setAnnouncement] = useState("");

  const [autoRead, setAutoRead] = useStoredState("listen.autoRead", true);
  const [useVoice, setUseVoice] = useStoredState("listen.voice", true);
  const [rate, setRate] = useStoredState("listen.rate", 1);
  const [voiceId, setVoiceId] = useStoredState("listen.voiceId", "");

  const languageRef = useRef(INTERFACE_LANGUAGE);

  const present = useCallback(
    (slide: SlideState, { cue }: { cue: boolean }) => {
      const segments = slideSpeech(slide, languageRef.current);
      setAnnouncement(segments.map((segment) => segment.text).join(" "));

      if (cue) playSlideCue();
      if (useVoice) speak(segments, { rate, voiceId: voiceId || undefined });
    },
    [speak, useVoice, rate, voiceId],
  );

  const handleMessage = (message: StreamMessage) => {
    const incoming = message.type === "snapshot" ? message.room.slide : message.type === "slide" ? message.slide : null;
    if (message.type === "snapshot") languageRef.current = message.room.language;
    if (!incoming) return;

    setSlides((current) => ({ ...current, [incoming.index]: incoming }));

    if (message.type !== "slide" || !started) return;

    // While browsing older slides, only signal that the teacher moved on.
    if (viewing === null && autoRead) present(incoming, { cue: true });
    else playSlideCue();
  };

  const { room, status } = useRoomStream(code, handleMessage);

  const liveSlide = room?.slide ?? null;
  const shown = viewing !== null ? (slides[viewing] ?? liveSlide) : liveSlide;

  const showSlide = useCallback(
    (index: number) => {
      const slide = slides[index];
      if (!slide) return;
      setViewing(index === liveSlide?.index ? null : index);
      present(slide, { cue: false });
    },
    [slides, liveSlide, present],
  );

  const seenIndexes = Object.keys(slides).map(Number).sort((a, b) => a - b);
  const position = shown ? seenIndexes.indexOf(shown.index) : -1;
  const previousIndex = position > 0 ? seenIndexes[position - 1] : undefined;
  const nextIndex = position >= 0 && position < seenIndexes.length - 1 ? seenIndexes[position + 1] : undefined;

  function start() {
    unlockAudio();
    setStarted(true);
    if (liveSlide) present(liveSlide, { cue: false });
    else setAnnouncement("مستنيين المدرس يعرض أول شريحة.");
  }

  function backToLive() {
    if (!liveSlide) return;
    setViewing(null);
    present(liveSlide, { cue: false });
  }

  useEffect(() => {
    if (!started) return;

    function handleKey(event: KeyboardEvent) {
      if ((event.target as HTMLElement).closest("input, select, textarea, button")) {
        if (event.code === "Space") return;
      }

      // event.code is layout independent, so shortcuts also work on an Arabic keyboard.
      const actions: Record<string, (() => void) | undefined> = {
        Space: () => shown && present(shown, { cue: false }),
        KeyR: () => shown && present(shown, { cue: false }),
        Escape: cancel,
        KeyS: cancel,
        ArrowUp: previousIndex !== undefined ? () => showSlide(previousIndex) : undefined,
        PageUp: previousIndex !== undefined ? () => showSlide(previousIndex) : undefined,
        ArrowDown: nextIndex !== undefined ? () => showSlide(nextIndex) : undefined,
        PageDown: nextIndex !== undefined ? () => showSlide(nextIndex) : undefined,
        KeyL: backToLive,
      };

      const action = actions[event.code];
      if (action) {
        event.preventDefault();
        action();
      }
    }

    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  });

  if (status === "not-found") {
    return <RoomMessage title="الحصة دي مش موجودة" body="ممكن تكون خلصت أو الكود غلط." />;
  }
  if (!room) return <RoomMessage title="بنتصل بالحصة…" loading />;

  const relevantVoices = voices.filter((voice) =>
    [INTERFACE_LANGUAGE, room.language].some((language) => voice.language.startsWith(language.split("-")[0])),
  );
  const hasArabicVoice = voices.some((voice) => voice.language.startsWith("ar"));

  return (
    <div data-theme={display.theme} className="flex min-h-screen flex-col bg-canvas text-ink">
      <RoomHeader title={room.title} status={roomStatus(room, status)}>
        <DisplaySettings {...display} />
      </RoomHeader>

      <p className="sr-only" aria-live="polite">
        {useVoice ? "" : announcement}
      </p>

      <main className="mx-auto w-full max-w-3xl flex-1 px-5 py-8">
        {!started ? (
          <div className="flex flex-col items-center gap-6 py-10 text-center">
            <Headphones size={48} className="text-accent" aria-hidden="true" />
            <div>
              <h2 className="display text-3xl">{room.title || "الحصة جاهزة"}</h2>
              <p className="mt-2 text-muted">
                أول ما المدرس يعرض شريحة جديدة هتسمع نغمة، وبعدها هتتقري لك. البس السماعة واضغط ابدأ.
              </p>
            </div>
            <button type="button" onClick={start} autoFocus className="btn-primary h-16 w-full max-w-sm text-xl">
              ابدأ الاستماع
            </button>
            {!supported && (
              <p role="alert" className="font-semibold text-live">
                المتصفح ده مش بيدعم القراءة بصوت. شغّل قارئ الشاشة أو جرّب متصفح تاني.
              </p>
            )}
          </div>
        ) : (
          <>
            <section aria-labelledby="slide-heading">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 id="slide-heading" className="text-lg font-bold">
                  {shown ? slideLabel(shown) : "مفيش شريحة لسه"}
                </h2>
                {viewing !== null && (
                  <button type="button" onClick={backToLive} className="btn-outline">
                    <Radio size={16} aria-hidden="true" />
                    ارجع للشريحة الحالية
                  </button>
                )}
              </div>

              <div
                className={cn(
                  "mt-4 min-h-40 rounded-2xl border border-line bg-surface p-6 font-semibold leading-relaxed",
                  TEXT_SIZES[display.size],
                )}
              >
                {shown ? (
                  shown.text ? (
                    shown.text.split("\n").map((line, index) => (
                      <p key={index} dir="auto">
                        {line}
                      </p>
                    ))
                  ) : (
                    <p className="text-muted">الشريحة دي مفيهاش كلام مكتوب.</p>
                  )
                ) : (
                  <p className="text-muted">مستنيين المدرس يعرض أول شريحة.</p>
                )}
              </div>
            </section>

            <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
              <button type="button" onClick={() => previousIndex !== undefined && showSlide(previousIndex)} disabled={previousIndex === undefined} className="btn-outline h-14">
                <ChevronUp size={20} aria-hidden="true" />
                السابقة
              </button>
              <button type="button" onClick={() => shown && present(shown, { cue: false })} disabled={!shown} className="btn-primary h-14">
                <RotateCcw size={18} aria-hidden="true" />
                اقرأ تاني
              </button>
              <button type="button" onClick={cancel} disabled={!speaking} className="btn-outline h-14">
                <Square size={16} aria-hidden="true" />
                إيقاف
              </button>
              <button type="button" onClick={() => nextIndex !== undefined && showSlide(nextIndex)} disabled={nextIndex === undefined} className="btn-outline h-14">
                <ChevronDown size={20} aria-hidden="true" />
                التالية
              </button>
            </div>

            <section aria-labelledby="settings-heading" className="mt-10 rounded-2xl border border-line p-5">
              <h2 id="settings-heading" className="font-bold">
                إعدادات الصوت
              </h2>

              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <label className="flex items-center gap-3">
                  <input type="checkbox" checked={autoRead} onChange={(event) => setAutoRead(event.target.checked)} className="h-5 w-5" />
                  اقرأ الشرائح الجديدة تلقائيًا
                </label>
                <label className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    checked={!useVoice}
                    onChange={(event) => {
                      if (event.target.checked) cancel();
                      setUseVoice(!event.target.checked);
                    }}
                    className="h-5 w-5"
                  />
                  أنا بستخدم قارئ الشاشة بتاعي
                </label>

                <div>
                  <label htmlFor="rate" className="text-sm font-bold">
                    سرعة القراءة
                  </label>
                  <select id="rate" value={rate} onChange={(event) => setRate(Number(event.target.value))} className="field mt-2" disabled={!useVoice}>
                    {RATES.map((value) => (
                      <option key={value} value={value}>
                        {value}×
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="voice" className="text-sm font-bold">
                    الصوت
                  </label>
                  <select id="voice" value={voiceId} onChange={(event) => setVoiceId(event.target.value)} className="field mt-2" disabled={!useVoice}>
                    <option value="">تلقائي</option>
                    {relevantVoices.map((voice) => (
                      <option key={voice.id} value={voice.id}>
                        {voice.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {voices.length > 0 && !hasArabicVoice && (
                <p className="mt-4 text-sm text-live">
                  مفيش صوت عربي متثبت على الجهاز ده، فالقراءة بالعربي ممكن تكون مش واضحة. ثبّت اللغة العربية من إعدادات الجهاز أو استخدم Microsoft Edge.
                </p>
              )}

              <h3 className="mt-6 text-sm font-bold">اختصارات الكيبورد</h3>
              <dl className="mt-2 grid gap-x-6 gap-y-1 text-sm text-muted sm:grid-cols-2">
                {SHORTCUTS.map(([keys, action]) => (
                  <div key={keys} className="flex gap-2">
                    <dt className="font-bold text-ink" dir="ltr">
                      {keys}
                    </dt>
                    <dd>{action}</dd>
                  </div>
                ))}
              </dl>
            </section>
          </>
        )}
      </main>
    </div>
  );
}
