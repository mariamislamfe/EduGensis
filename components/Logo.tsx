import Link from "next/link";

export default function Logo() {
  return (
    <Link href="/" className="inline-flex min-h-11 items-center gap-2 text-ink" dir="ltr">
      <svg width="30" height="30" viewBox="0 0 32 32" aria-hidden="true">
        <rect width="32" height="32" rx="7" className="fill-board" />
        <path
          d="M13 7H7v12h6M7 13h5M24.2 8.8A6 6 0 1 0 26 13h-5"
          fill="none"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="stroke-chalk"
        />
        <rect x="7" y="23" width="19" height="3" rx="1.5" className="fill-marker" />
      </svg>
      <span className="font-display text-lg font-semibold">EduGensis</span>
    </Link>
  );
}
