import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { Sidebar } from "@/components/layout/Sidebar";
import { AppScroll } from "@/components/layout/AppScroll";
import { TrackerStateProvider } from "@/lib/hooks/useTrackerState";

const zhongsong = localFont({
  src: "./fonts/STZHONGS.ttf",
  variable: "--font-zhongsong",
  display: "swap",
});

export const metadata: Metadata = {
  title: "UTTU Gallery",
  description:
    "Track your Reverse: 1999 arcanist collection, portraits, resonance, and pull priority.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${zhongsong.variable} antialiased`}>
        <TrackerStateProvider>
          <div className="flex h-dvh flex-col overflow-hidden md:h-auto md:min-h-screen md:flex-row md:overflow-visible">
            <Sidebar />
            <AppScroll>{children}</AppScroll>
          </div>
        </TrackerStateProvider>
      </body>
    </html>
  );
}
