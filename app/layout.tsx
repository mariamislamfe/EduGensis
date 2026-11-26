import type { Metadata, Viewport } from "next";
import { Alexandria, IBM_Plex_Sans_Arabic } from "next/font/google";
import "./globals.css";

const plex = IBM_Plex_Sans_Arabic({
  subsets: ["arabic", "latin"],
  weight: ["400", "600", "700"],
  variable: "--font-body",
  display: "swap",
});

const display = Alexandria({
  subsets: ["arabic", "latin"],
  weight: ["500", "600", "700"],
  variable: "--font-display",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "EduGensis",
    template: "%s · EduGensis",
  },
  description:
    "المدرس بيشرح عادي، وكلامه بيظهر مكتوب للطالب اللي مش سامع، والمكتوب على الشرايح بيتقري بصوت للطالب اللي مش شايف.",
};

export const viewport: Viewport = {
  themeColor: "#1d3a32",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ar" dir="rtl" className={`${plex.variable} ${display.variable}`}>
      <body className="min-h-screen font-sans antialiased">{children}</body>
    </html>
  );
}
