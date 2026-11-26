import type { Metadata } from "next";
import Logo from "@/components/Logo";
import SiteFooter from "@/components/SiteFooter";
import JoinForm from "@/components/JoinForm";
import { normalizeRoomCode } from "@/lib/rooms/code";

export const metadata: Metadata = { title: "ادخل الحصة" };

export default async function JoinPage({
  searchParams,
}: {
  searchParams: Promise<{ code?: string }>;
}) {
  const { code } = await searchParams;

  return (
    <div className="flex min-h-screen flex-col">
      <header className="mx-auto w-full max-w-6xl px-5 py-5">
        <Logo />
      </header>
      <main className="flex flex-1 items-start justify-center px-5 py-10">
        <JoinForm initialCode={normalizeRoomCode(code ?? "")} />
      </main>
      <SiteFooter />
    </div>
  );
}
