import type { Metadata } from "next";
import "./globals.css";
import SpatialDock from "@/components/spatial/SpatialDock";
import SpatialControlBar from "@/components/spatial/SpatialControlBar";

export const metadata: Metadata = {
  title: "FinPilot AI | Institutional Research Terminal",
  description: "AI-powered multi-agent investment research and paper trading terminal.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <head>
        <link
          href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=IBM+Plex+Mono:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="antialiased relative min-h-screen spatial-canvas text-[#F4F7F6] overflow-x-hidden">
        {/* Institutional Workspace Shell */}
        <div className="relative z-10 flex flex-col lg:flex-row w-full max-w-[1680px] mx-auto px-3 sm:px-5 pt-4 sm:pt-5 pb-24 lg:pb-24 gap-5 items-stretch">
          <SpatialDock />
          <main className="flex-1 min-w-0">
            {children}
          </main>
        </div>

        {/* Fixed Bottom Execution Dock */}
        <SpatialControlBar />
      </body>
    </html>
  );
}
