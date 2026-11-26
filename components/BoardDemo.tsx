"use client";

import { useEffect, useState } from "react";
import { Pause, Play, Volume2 } from "lucide-react";

const SCENES = [
  {
    title: "الخلية",
    lines: ["أصغر وحدة حية في الجسم", "ليها غشاء ونواة وسيتوبلازم"],
    said: "بصّوا معايا، الخلية دي أصغر حاجة عايشة جوانا، وكل واحد فينا فيه ملايين منها.",
  },
  {
    title: "قانون نيوتن الأول",
    lines: ["الجسم الساكن يفضل ساكن", "إلا لو أثرت عليه قوة"],
    said: "يعني الكتاب ده هيفضل مكانه على الترابيزة لحد ما حد فيكم يزقّه.",
  },
  {
    title: "Present Simple",
    lines: ["I walk to school every day.", "She reads before bed."],
    said: "خدوا بالكم، أي حاجة بنعملها كل يوم كعادة بنقولها بالمضارع البسيط.",
  },
];

const WORD_MS = 240;
const HOLD_MS = 2600;

/** The hero: a slide on the board, and the teacher's words appearing under it as they're said. */
export default function BoardDemo() {
  const [scene, setScene] = useState(0);
  const [shown, setShown] = useState(0);
  const [paused, setPaused] = useState(false);
  const [still, setStill] = useState(false);

  const { title, lines, said } = SCENES[scene];
  const words = said.split(" ");

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) setStill(true);
  }, []);

  useEffect(() => {
    if (paused || still) return;
    const done = shown >= words.length;
    const timer = setTimeout(
      () => {
        if (done) {
          setScene((current) => (current + 1) % SCENES.length);
          setShown(0);
        } else {
          setShown((count) => count + 1);
        }
      },
      done ? HOLD_MS : WORD_MS,
    );
    return () => clearTimeout(timer);
  }, [shown, words.length, paused, still]);

  const visible = still ? words.length : shown;
  const spoken = words.slice(0, Math.max(visible - 3, 0)).join(" ");
  const fresh = words.slice(Math.max(visible - 3, 0), visible).join(" ");

  return (
    <figure className="relative">
      <div className="rounded-[1.75rem] bg-[#6b4a32] p-2.5 shadow-[0_30px_60px_-30px_rgb(29_58_50/0.55)] sm:p-3">
        <div className="relative overflow-hidden rounded-[1.25rem] bg-board px-5 pb-5 pt-6 text-chalk sm:px-8 sm:pb-7 sm:pt-8">
          <div aria-hidden="true">
            <p className="flex items-center gap-4 text-xs text-chalk/60">
              <span>
                شريحة {scene + 1} من {SCENES.length}
              </span>
              <span className="inline-flex items-center gap-1.5 text-chalk/80">
                <Volume2 size={14} />
                بتتقري بصوت
              </span>
            </p>
            <div className="mt-5 min-h-[8.5rem]">
              <p dir="auto" className="font-display text-3xl font-semibold sm:text-4xl">
                {title}
              </p>
              <ul className="mt-3 space-y-1 text-base text-chalk/80 sm:text-lg">
                {lines.map((line) => (
                  <li key={line} dir="auto">
                    {line}
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-6 rounded-xl bg-black/35 px-4 py-3 sm:px-5">
              <p className="text-xs text-chalk/60">المدرس بيقول دلوقتي</p>
              <p className="mt-1 min-h-[3.6em] text-lg leading-relaxed sm:text-xl">
                {spoken && <span>{spoken} </span>}
                <span className="marked text-white">{fresh}</span>
                {!still && visible < words.length && (
                  <span className="ms-0.5 inline-block h-[1.1em] w-0.5 translate-y-1 animate-caret bg-marker" />
                )}
              </p>
            </div>
          </div>

          <p className="sr-only">
            مثال: المدرس عارض شريحة عن الخلية، وكلامه بيظهر مكتوب تحتها وهو بيتقال.
          </p>

          {!still && (
            <button
              type="button"
              onClick={() => setPaused(!paused)}
              className="absolute end-2 top-2 inline-flex h-11 w-11 items-center justify-center rounded-full text-chalk/50 hover:bg-white/10 hover:text-chalk"
              aria-label={paused ? "شغّل المثال" : "وقّف المثال"}
            >
              {paused ? <Play size={16} aria-hidden="true" /> : <Pause size={16} aria-hidden="true" />}
            </button>
          )}
        </div>
      </div>
      <div aria-hidden="true" className="mx-auto h-2.5 w-[86%] rounded-b-lg bg-[#5a3e2a]">
        <span className="relative -top-1 ms-[12%] inline-block h-1.5 w-9 rounded-full bg-chalk" />
      </div>
    </figure>
  );
}
