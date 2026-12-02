"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "motion/react";
import {
  Sparkles,
  CandlestickChart,
  FileUp,
  LayoutDashboard,
  Radio,
} from "lucide-react";

type RouteContext = {
  badge: string;
  tone: "emerald" | "orange";
  hint: string;
};

const ROUTE_CONTEXT: Record<string, RouteContext> = {
  "/":          { badge: "Workspace Live",   tone: "emerald", hint: "Market Overview" },
  "/research":  { badge: "Swarm Armed",      tone: "emerald", hint: "8-Agent Pipeline" },
  "/trading":   { badge: "Simulated Mode",   tone: "orange",  hint: "Zero Real Risk" },
  "/documents": { badge: "RAG Vector Ready", tone: "emerald", hint: "PDF Knowledge Base" },
};

export default function SpatialControlBar() {
  const pathname = usePathname();
  const [clock, setClock] = useState("--:--");
  const context = ROUTE_CONTEXT[pathname] ?? ROUTE_CONTEXT["/"];

  useEffect(() => {
    const updateClock = () => {
      const now = new Date();
      setClock(
        now.toLocaleTimeString("en-US", {
          hour: "2-digit",
          minute: "2-digit",
          hour12: false,
        })
      );
    };
    updateClock();
    const id = setInterval(updateClock, 15000);
    return () => clearInterval(id);
  }, []);

  const quickActions = [
    {
      href: "/",
      label: "Overview",
      icon: LayoutDashboard,
      accent: "hover:bg-white/15 text-white/80 hover:text-white",
    },
    {
      href: "/research",
      label: "Run Swarm",
      icon: Sparkles,
      accent:
        "bg-[#34d399]/20 border border-[#34d399]/35 text-[#6ee7b7] hover:bg-[#34d399]/30",
    },
    {
      href: "/trading",
      label: "Paper Trade",
      icon: CandlestickChart,
      accent:
        "bg-[#e8945a]/20 border border-[#e8945a]/35 text-[#f6b88e] hover:bg-[#e8945a]/30",
    },
    {
      href: "/documents",
      label: "Upload PDF",
      icon: FileUp,
      accent: "hover:bg-white/15 text-white/80 hover:text-white",
    },
  ];

  return (
    <motion.div
      initial={{ y: 28, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.45, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
      className="fixed bottom-4 left-1/2 -translate-x-1/2 z-40 w-[calc(100%-24px)] max-w-3xl pointer-events-none"
    >
      <div className="pointer-events-auto spatial-glass-elevated rounded-full px-3 sm:px-4 py-2 flex items-center justify-between gap-2 sm:gap-4">
        {/* Left: Contextual Route Status Pill */}
        <div className="hidden md:flex items-center gap-2.5 pl-2 shrink-0">
          <Radio
            className={`h-3.5 w-3.5 ${
              context.tone === "emerald" ? "text-[#34d399]" : "text-[#e8945a]"
            } animate-pulse`}
          />
          <AnimatePresence mode="wait">
            <motion.div
              key={pathname}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.18 }}
              className="flex items-center gap-2"
            >
              <span
                className={`text-[11px] font-semibold tracking-wide ${
                  context.tone === "emerald" ? "text-[#6ee7b7]" : "text-[#f6b88e]"
                }`}
              >
                {context.badge}
              </span>
              <span className="text-[11px] text-white/45">·</span>
              <span className="text-[11px] text-white/65">{context.hint}</span>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Center: Contextual Quick Actions */}
        <div className="flex items-center gap-1.5 sm:gap-2 flex-1 justify-center md:justify-center overflow-x-auto">
          {quickActions.map((action) => {
            const Icon = action.icon;
            const isCurrent = pathname === action.href;
            return (
              <Link
                key={action.href}
                href={action.href}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-all duration-200 ${
                  action.accent
                } ${isCurrent ? "ring-1 ring-white/40 scale-[1.02]" : ""}`}
              >
                <Icon className="h-3.5 w-3.5 shrink-0" />
                <span className="hidden sm:inline">{action.label}</span>
              </Link>
            );
          })}
        </div>

        {/* Right: Market Pulse & Clock */}
        <div className="flex items-center gap-2.5 pr-2 shrink-0 border-l border-white/15 pl-3">
          <span className="hidden sm:inline text-[11px] font-mono text-[#34d399]">
            NDX +0.78%
          </span>
          <span className="text-xs font-mono font-medium text-white/90 tabular-nums">
            {clock}
          </span>
        </div>
      </div>
    </motion.div>
  );
}
