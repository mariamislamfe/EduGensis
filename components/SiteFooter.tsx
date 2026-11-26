export default function SiteFooter() {
  return (
    <footer className="border-t border-line">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-5 py-6 text-xs text-muted sm:flex-row">
        <p>© {new Date().getFullYear()} EduGensis</p>
        <p dir="ltr">
          Made by{" "}
          <a
            href="https://www.instagram.com/websity.eg/"
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-ink hover:text-accent"
          >
            Websity
          </a>
        </p>
      </div>
    </footer>
  );
}
