import Link from "next/link";
import { Loader2 } from "lucide-react";
import Logo from "@/components/Logo";

interface RoomMessageProps {
  title: string;
  body?: string;
  loading?: boolean;
}

/** Full-page state shown while connecting or when a room can't be found. */
export default function RoomMessage({ title, body, loading }: RoomMessageProps) {
  return (
    <div className="flex min-h-screen flex-col">
      <header className="px-5 py-5">
        <Logo />
      </header>
      <main className="flex flex-1 flex-col items-center justify-center gap-3 px-5 pb-24 text-center" role="status">
        {loading && <Loader2 size={28} className="animate-spin text-muted" aria-hidden="true" />}
        <h1 className="display text-2xl">{title}</h1>
        {body && <p className="max-w-sm text-muted">{body}</p>}
        {!loading && (
          <Link href="/join" className="btn-outline mt-3">
            ادخل كود تاني
          </Link>
        )}
      </main>
    </div>
  );
}
