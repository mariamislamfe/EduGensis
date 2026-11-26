"use client";

import { useRef, useState, type DragEvent, type FormEvent } from "react";
import { FileUp, Loader2, X } from "lucide-react";
import Logo from "@/components/Logo";
import SiteFooter from "@/components/SiteFooter";
import { cn } from "@/lib/cn";
import { createRoom } from "@/lib/rooms/client";
import type { RoomCredentials } from "@/lib/rooms/types";
import { ACCEPTED_DECK_TYPES, UnsupportedDeckError, loadDeck, type Deck } from "@/lib/slides";
import { DEFAULT_LANGUAGE, LECTURE_LANGUAGES } from "@/lib/speech/languages";

interface SessionSetupProps {
  onReady: (session: {
    credentials: RoomCredentials;
    deck: Deck | null;
    title: string;
    language: string;
  }) => void;
}

export default function SessionSetup({ onReady }: SessionSetupProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [title, setTitle] = useState("");
  const [language, setLanguage] = useState(DEFAULT_LANGUAGE);
  const [dragging, setDragging] = useState(false);
  const [progress, setProgress] = useState<{ done: number; total: number } | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  function chooseFile(next: File | undefined) {
    if (!next) return;
    setFile(next);
    setError("");
    if (!title) setTitle(next.name.replace(/\.[^.]+$/, ""));
  }

  function handleDrop(event: DragEvent) {
    event.preventDefault();
    setDragging(false);
    chooseFile(event.dataTransfer.files[0]);
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError("");

    try {
      const deck = file
        ? await loadDeck(file, (done, total) => setProgress({ done, total }))
        : null;

      const sessionTitle = title.trim() || deck?.title || "";
      const credentials = await createRoom({ title: sessionTitle, language });
      onReady({ credentials, deck, title: sessionTitle, language });
    } catch (cause) {
      setError(
        cause instanceof UnsupportedDeckError
          ? "الملف لازم يكون PDF أو PowerPoint (.pptx). لو الملف .ppt قديم احفظه بصيغة أحدث."
          : "مقدرناش نفتح الملف أو نبدأ الحصة. اتأكد إن الملف سليم وجرّب تاني.",
      );
      setBusy(false);
      setProgress(null);
    }
  }

  return (
    <div className="flex min-h-screen flex-col">
      <header className="mx-auto w-full max-w-6xl px-5 py-5">
        <Logo />
      </header>

      <main className="flex flex-1 items-start justify-center px-5 py-8">
        <form onSubmit={handleSubmit} className="card w-full max-w-xl p-6 sm:p-8">
          <h1 className="display text-3xl">حصة جديدة</h1>
          <p className="mt-1 text-muted">
            ارفع ملف الشرح لو معاك. لو مش معاك ابدأ من غيره، وكلامك هيوصل للطلاب مكتوب بس.
          </p>

          <div
            onDragOver={(event) => {
              event.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={handleDrop}
            className={cn(
              "mt-6 rounded-2xl border-2 border-dashed p-6 text-center transition-colors",
              dragging ? "border-accent bg-accent-soft" : "border-line",
            )}
          >
            {file ? (
              <div className="flex items-center justify-between gap-3 text-start">
                <div className="min-w-0">
                  <p className="truncate font-bold" dir="auto">
                    {file.name}
                  </p>
                  <p className="text-sm text-muted">{(file.size / 1024 / 1024).toFixed(1)} MB</p>
                </div>
                <button
                  type="button"
                  onClick={() => setFile(null)}
                  className="btn-ghost"
                  aria-label="شيل الملف"
                  disabled={busy}
                >
                  <X size={18} aria-hidden="true" />
                </button>
              </div>
            ) : (
              <>
                <FileUp size={28} className="mx-auto text-muted" aria-hidden="true" />
                <p className="mt-3 font-bold">اسحب ملف الشرح وسيبه هنا</p>
                <p className="text-sm text-muted">PDF أو PowerPoint (.pptx)</p>
                <button
                  type="button"
                  onClick={() => inputRef.current?.click()}
                  className="btn-outline mt-4"
                >
                  اختار ملف
                </button>
              </>
            )}
            <input
              ref={inputRef}
              type="file"
              accept={ACCEPTED_DECK_TYPES}
              className="sr-only"
              tabIndex={-1}
              onChange={(event) => chooseFile(event.target.files?.[0])}
            />
          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="title" className="text-sm font-bold">
                اسم الحصة
              </label>
              <input
                id="title"
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                maxLength={120}
                className="field mt-2"
                placeholder="مثلًا: أحياء، الخلية"
              />
            </div>
            <div>
              <label htmlFor="language" className="text-sm font-bold">
                لغة الشرح
              </label>
              <select
                id="language"
                value={language}
                onChange={(event) => setLanguage(event.target.value)}
                className="field mt-2"
              >
                {LECTURE_LANGUAGES.map((option) => (
                  <option key={option.code} value={option.code}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {error && (
            <p role="alert" className="mt-4 text-sm font-semibold text-live">
              {error}
            </p>
          )}

          <button type="submit" className="btn-primary mt-6 h-12 w-full text-base" disabled={busy}>
            {busy && <Loader2 size={18} className="animate-spin" aria-hidden="true" />}
            {progress
              ? `بنجهز الشرائح… ${progress.done} من ${progress.total}`
              : busy
                ? "بنجهز الحصة…"
                : "ابدأ الحصة"}
          </button>
        </form>
      </main>

      <SiteFooter />
    </div>
  );
}
