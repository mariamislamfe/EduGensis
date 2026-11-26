"use client";

import Link from "next/link";
import { Download } from "lucide-react";
import Logo from "@/components/Logo";
import SiteFooter from "@/components/SiteFooter";
import type { Caption } from "@/lib/rooms/types";
import { downloadTranscript } from "@/lib/transcript";

export default function SessionEnded({ title, captions }: { title: string; captions: Caption[] }) {
  return (
    <div className="flex min-h-screen flex-col">
      <header className="mx-auto w-full max-w-6xl px-5 py-5">
        <Logo />
      </header>
      <main className="flex flex-1 items-start justify-center px-5 py-10">
        <div className="card w-full max-w-md p-8 text-center">
          <h1 className="display text-3xl">الحصة خلصت</h1>
          <p className="mt-2 text-muted">
            {captions.length > 0
              ? `اتسجل ${captions.length} جملة من الشرح. تقدر تنزّلهم كملف نصي.`
              : "مفيش كلام اتسجل في الحصة دي."}
          </p>
          <div className="mt-6 flex flex-col gap-3">
            {captions.length > 0 && (
              <button type="button" onClick={() => downloadTranscript(title, captions)} className="btn-primary h-12">
                <Download size={18} aria-hidden="true" />
                نزّل نص الحصة
              </button>
            )}
            <button type="button" onClick={() => window.location.reload()} className="btn-outline h-12">
              ابدأ حصة جديدة
            </button>
            <Link href="/" className="btn-ghost h-12">
              الصفحة الرئيسية
            </Link>
          </div>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
