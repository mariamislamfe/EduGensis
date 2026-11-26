"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Captions, Ear, Loader2 } from "lucide-react";
import { cn } from "@/lib/cn";
import { ROOM_CODE_LENGTH, isValidRoomCode, normalizeRoomCode } from "@/lib/rooms/code";
import { roomExists } from "@/lib/rooms/client";

type Mode = "captions" | "listen";

const MODES: { value: Mode; title: string; body: string; icon: typeof Captions }[] = [
  {
    value: "captions",
    title: "اقرأ كلام المدرس",
    body: "كل اللي المدرس بيقوله هيظهر قدامك مكتوب.",
    icon: Captions,
  },
  {
    value: "listen",
    title: "اسمع الشرائح",
    body: "كل شريحة جديدة هتتقري لك بصوت أول ما تظهر.",
    icon: Ear,
  },
];

export default function JoinForm({ initialCode }: { initialCode: string }) {
  const router = useRouter();
  const [code, setCode] = useState(initialCode);
  const [mode, setMode] = useState<Mode>("captions");
  const [error, setError] = useState("");
  const [checking, setChecking] = useState(false);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();

    if (!isValidRoomCode(code)) {
      setError(`الكود ${ROOM_CODE_LENGTH} حروف وأرقام، اتأكد منه.`);
      return;
    }

    setChecking(true);
    setError("");

    try {
      if (await roomExists(code)) {
        router.push(`/room/${code}/${mode}`);
        return;
      }
      setError("مفيش حصة شغالة بالكود ده.");
    } catch {
      setError("مش قادرين نوصل للسيرفر، اتأكد إنك على نفس الشبكة.");
    }

    setChecking(false);
  }

  return (
    <form onSubmit={handleSubmit} className="card w-full max-w-md p-6 sm:p-8" noValidate>
      <h1 className="display text-3xl">ادخل الحصة</h1>
      <p className="mt-1 text-muted">الكود مكتوب على شاشة المدرس، 5 حروف وأرقام.</p>

      <label htmlFor="room-code" className="mt-6 block text-sm font-bold">
        كود الحصة
      </label>
      <input
        id="room-code"
        value={code}
        onChange={(event) => setCode(normalizeRoomCode(event.target.value))}
        autoComplete="off"
        autoCapitalize="characters"
        spellCheck={false}
        inputMode="text"
        dir="ltr"
        autoFocus
        aria-invalid={Boolean(error)}
        aria-describedby={error ? "join-error" : undefined}
        className="field mt-2 h-14 text-center text-2xl font-bold tracking-[0.4em]"
        placeholder="ABC12"
      />

      <fieldset className="mt-6">
        <legend className="text-sm font-bold">هتتابع إزاي؟</legend>
        <div className="mt-2 grid gap-3">
          {MODES.map(({ value, title, body, icon: Icon }) => (
            <label
              key={value}
              className={cn(
                "flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition-colors",
                mode === value ? "border-accent bg-accent-soft" : "border-line hover:bg-sunken",
              )}
            >
              <input
                type="radio"
                name="mode"
                value={value}
                checked={mode === value}
                onChange={() => setMode(value)}
                className="mt-1.5 accent-[rgb(var(--accent))]"
              />
              <Icon size={22} className="mt-0.5 shrink-0 text-accent" aria-hidden="true" />
              <span>
                <span className="block font-bold">{title}</span>
                <span className="block text-sm text-muted">{body}</span>
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      {error && (
        <p id="join-error" role="alert" className="mt-4 text-sm font-semibold text-live">
          {error}
        </p>
      )}

      <button type="submit" className="btn-primary mt-6 h-12 w-full text-base" disabled={checking}>
        {checking && <Loader2 size={18} className="animate-spin" aria-hidden="true" />}
        ادخل الحصة
      </button>
    </form>
  );
}
