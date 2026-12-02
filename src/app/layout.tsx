import type { Metadata } from "next";
import "./globals.css";
import SpatialDock from "@/components/spatial/SpatialDock";
import SpatialControlBar from "@/components/spatial/SpatialControlBar";

export const metadata: Metadata = {
  title: "FinPilot AI | Spatial Trading Workspace",
  description: "AI-powered investment research and paper trading operating system.",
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
          href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@300;400;500;600;700;800&family=IBM+Plex+Mono:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="antialiased relative min-h-screen lg:h-screen lg:overflow-hidden spatial-canvas text-[#f4f4f2]">
        {/* Atmospheric Depth Layer 1: Deep Smoked Ambient Studio Lighting */}
        <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
          <div className="absolute -top-32 -left-24 h-[460px] w-[460px] rounded-full bg-[#e8945a]/7 blur-[130px]" />
          <div className="absolute top-1/3 right-[-80px] h-[520px] w-[520px] rounded-full bg-[#34d399]/6 blur-[150px]" />
          <div className="absolute -bottom-32 left-1/3 h-[420px] w-[420px] rounded-full bg-[#a8a29e]/5 blur-[130px]" />
        </div>

        {/* Atmospheric Depth Layer 2: Subtle Architectural Dot Grid + Noise */}
        <div
          className="pointer-events-none fixed inset-0 z-0 opacity-[0.06]"
          style={{
            backgroundImage:
              "radial-gradient(rgba(255, 255, 255, 0.22) 1px, transparent 1px)",
            backgroundSize: "28px 28px",
          }}
        />
        <div
          className="pointer-events-none fixed inset-0 z-50 opacity-[0.025]"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)'/%3E%3C/svg%3E")`,
            backgroundRepeat: "repeat",
          }}
        />

        {/* Spatial Desktop Shell */}
        <div className="relative z-10 flex flex-col lg:flex-row h-full w-full max-w-[1640px] mx-auto px-3 sm:px-5 pt-3 sm:pt-5 pb-20 lg:pb-20 gap-4">
          <SpatialDock />
          <main className="flex-1 min-w-0 lg:overflow-y-auto lg:pr-1">
            {children}
          </main>
        </div>

        {/* Bottom Floating Contextual Control Bar */}
        <SpatialControlBar />
      </body>
    </html>
  );
}
