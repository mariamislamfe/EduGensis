"use client";

/* eslint-disable @next/next/no-img-element -- the QR code is a generated data URL */
import { useEffect, useRef, useState } from "react";
import QRCode from "qrcode";
import { Copy, X } from "lucide-react";

interface JoinPanelProps {
  code: string;
  open: boolean;
  onClose: () => void;
}

const LOCAL_HOSTS = new Set(["localhost", "127.0.0.1", "[::1]"]);

export default function JoinPanel({ code, open, onClose }: JoinPanelProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [joinUrl, setJoinUrl] = useState("");
  const [qr, setQr] = useState("");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  useEffect(() => {
    let cancelled = false;

    resolveJoinUrl(code).then(async (url) => {
      const image = await QRCode.toDataURL(url, { margin: 1, width: 320 });
      if (cancelled) return;
      setJoinUrl(url);
      setQr(image);
    });

    return () => {
      cancelled = true;
    };
  }, [code]);

  async function copyLink() {
    await navigator.clipboard?.writeText(joinUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  const isLocalOnly = joinUrl && LOCAL_HOSTS.has(new URL(joinUrl).hostname);

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      className="w-[min(92vw,28rem)] rounded-2xl border border-line bg-surface p-0 text-ink shadow-card backdrop:bg-board/70"
      aria-labelledby="join-title"
    >
      <div className="p-6 text-center">
        <div className="flex items-start justify-between">
          <h2 id="join-title" className="text-lg font-bold">
            خلّي الطلاب يدخلوا
          </h2>
          <button type="button" onClick={onClose} className="btn-ghost -m-2" aria-label="قفل">
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        <p className="mt-4 text-sm text-muted">كود الحصة</p>
        <p className="font-display text-5xl font-semibold tracking-[0.3em]" dir="ltr">
          {code}
        </p>

        {qr && <img src={qr} alt="QR للانضمام للحصة" className="mx-auto mt-5 w-56 rounded-lg bg-white p-2" />}

        {joinUrl && (
          <div className="mt-4 flex items-center gap-2 rounded-xl bg-sunken p-2">
            <code className="min-w-0 flex-1 truncate text-sm" dir="ltr">
              {joinUrl}
            </code>
            <button type="button" onClick={copyLink} className="btn-outline min-h-9 px-3">
              <Copy size={14} aria-hidden="true" />
              {copied ? "اتنسخ" : "نسخ"}
            </button>
          </div>
        )}

        {isLocalOnly && (
          <p className="mt-3 text-sm text-live">
            الرابط ده شغال على الجهاز ده بس. وصّل الجهاز بنفس شبكة الطلاب عشان يظهر رابط يفتحوه.
          </p>
        )}

        <p className="mt-4 text-xs text-muted">لازم الطلاب يكونوا متوصلين بنفس شبكة الواي فاي.</p>
      </div>
    </dialog>
  );
}

/**
 * When the app is opened on localhost, students can't use that address, so
 * swap it for this machine's address on the local network.
 */
async function resolveJoinUrl(code: string): Promise<string> {
  const url = new URL(`/join?code=${code}`, window.location.origin);
  if (!LOCAL_HOSTS.has(url.hostname)) return url.toString();

  try {
    const response = await fetch("/api/network");
    const { addresses } = (await response.json()) as { addresses: string[] };
    if (addresses[0]) url.hostname = addresses[0];
  } catch {
    // Fall back to the local address.
  }

  return url.toString();
}
