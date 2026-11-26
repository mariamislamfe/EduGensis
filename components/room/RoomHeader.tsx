import Logo from "@/components/Logo";
import StatusBadge, { type Status } from "@/components/StatusBadge";

interface RoomHeaderProps {
  title: string;
  status: Status;
  children?: React.ReactNode;
}

export default function RoomHeader({ title, status, children }: RoomHeaderProps) {
  return (
    <header className="flex flex-wrap items-center justify-between gap-3 border-b border-line bg-surface px-4 py-3">
      <div className="flex min-w-0 items-center gap-3">
        <Logo />
        <StatusBadge status={status} />
        {title && (
          <h1 className="hidden truncate text-sm font-semibold text-muted md:block" dir="auto">
            {title}
          </h1>
        )}
      </div>
      <div className="flex flex-wrap items-center gap-1">{children}</div>
    </header>
  );
}
