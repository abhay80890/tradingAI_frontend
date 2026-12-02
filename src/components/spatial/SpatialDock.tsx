"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "motion/react";
import {
  LayoutDashboard,
  Search,
  CandlestickChart,
  FileText,
  Zap,
  PanelLeftOpen,
  PanelLeftClose,
} from "lucide-react";

type NavItem = {
  href: string;
  label: string;
  subtitle: string;
  icon: React.ElementType;
};

const NAV_ITEMS: NavItem[] = [
  { href: "/",          label: "Workspace", subtitle: "Market & Overview", icon: LayoutDashboard },
  { href: "/research",  label: "AI Swarm",  subtitle: "8-Agent Analysis",  icon: Search },
  { href: "/trading",   label: "Trade",     subtitle: "Paper Execution",   icon: CandlestickChart },
  { href: "/documents", label: "Library",   subtitle: "RAG Knowledge",     icon: FileText },
];

export default function SpatialDock() {
  const pathname = usePathname();
  const [expanded, setExpanded] = useState(false);
  const [hoveredHref, setHoveredHref] = useState<string | null>(null);

  return (
    <>
      {/* ─── Desktop Floating Vertical Dock (Left Side) ─────────────────── */}
      <motion.aside
        initial={{ x: -32, opacity: 0 }}
        animate={{ x: 0, opacity: 1, width: expanded ? 204 : 74 }}
        transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
        className="hidden lg:flex flex-col justify-between shrink-0 py-4 px-3 rounded-[28px] spatial-glass relative z-30 select-none self-center max-h-[calc(100vh-112px)]"
        aria-label="Primary spatial navigation"
      >
        {/* Brand Emblem */}
        <div className="flex flex-col items-center gap-3 pb-4 border-b border-white/15">
          <Link
            href="/"
            className="flex items-center gap-3 w-full justify-center group"
            aria-label="FinPilot AI Home"
          >
            <div className="h-11 w-11 shrink-0 rounded-2xl bg-[#34d399]/20 border border-[#34d399]/40 flex items-center justify-center shadow-[0_0_24px_rgba(52,211,153,0.18)] group-hover:scale-105 transition-transform">
              <Zap className="h-5 w-5 text-[#34d399]" strokeWidth={2.2} />
            </div>

            <AnimatePresence initial={false}>
              {expanded && (
                <motion.div
                  initial={{ opacity: 0, width: 0 }}
                  animate={{ opacity: 1, width: "auto" }}
                  exit={{ opacity: 0, width: 0 }}
                  transition={{ duration: 0.2 }}
                  className="overflow-hidden whitespace-nowrap pr-2"
                >
                  <p className="text-sm font-semibold tracking-tight text-white">
                    Fin<span className="text-[#34d399]">Pilot</span>
                  </p>
                  <p className="text-[10px] uppercase tracking-[0.18em] text-white/60">
                    Spatial OS
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </Link>
        </div>

        {/* Navigation Icons */}
        <nav className="flex flex-col gap-2 py-5">
          {NAV_ITEMS.map((item) => {
            const isActive = pathname === item.href;
            const Icon = item.icon;
            const showTooltip = !expanded && hoveredHref === item.href;

            return (
              <div
                key={item.href}
                className="relative"
                onMouseEnter={() => setHoveredHref(item.href)}
                onMouseLeave={() => setHoveredHref(null)}
              >
                <Link
                  href={item.href}
                  aria-label={item.label}
                  className={`relative flex items-center gap-3 rounded-2xl px-3 py-3 transition-colors duration-200 ${
                    expanded ? "justify-start" : "justify-center"
                  } ${
                    isActive
                      ? "text-white"
                      : "text-white/65 hover:text-white hover:bg-white/10"
                  }`}
                >
                  {isActive && (
                    <motion.div
                      layoutId="spatialDockActive"
                      transition={{ type: "spring", stiffness: 360, damping: 28 }}
                      className="absolute inset-0 rounded-2xl bg-white/[0.12] border border-white/18 shadow-[0_8px_24px_rgba(0,0,0,0.35)]"
                    />
                  )}

                  {/* Emerald Active Indicator Dot */}
                  {isActive && (
                    <span className="absolute -left-1.5 top-1/2 -translate-y-1/2 h-5 w-1 rounded-full bg-[#34d399] shadow-[0_0_10px_#34d399]" />
                  )}

                  <Icon
                    className={`relative z-10 h-5 w-5 shrink-0 transition-transform duration-200 ${
                      isActive ? "text-[#34d399] scale-105" : "group-hover:scale-105"
                    }`}
                  />

                  <AnimatePresence initial={false}>
                    {expanded && (
                      <motion.div
                        initial={{ opacity: 0, x: -6 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -6 }}
                        transition={{ duration: 0.18 }}
                        className="relative z-10 overflow-hidden whitespace-nowrap"
                      >
                        <p className="text-xs font-semibold leading-none">{item.label}</p>
                        <p className="text-[10px] text-white/55 mt-1">{item.subtitle}</p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </Link>

                {/* Floating Glass Hover Label (collapsed mode) */}
                <AnimatePresence>
                  {showTooltip && (
                    <motion.div
                      initial={{ opacity: 0, x: -6, scale: 0.96 }}
                      animate={{ opacity: 1, x: 0, scale: 1 }}
                      exit={{ opacity: 0, x: -6, scale: 0.96 }}
                      transition={{ duration: 0.16 }}
                      className="pointer-events-none absolute left-[calc(100%+14px)] top-1/2 -translate-y-1/2 z-50 px-3 py-1.5 rounded-xl spatial-glass-elevated whitespace-nowrap"
                    >
                      <p className="text-xs font-semibold text-white">{item.label}</p>
                      <p className="text-[10px] text-white/65">{item.subtitle}</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </nav>

        {/* Bottom Dock Controls: Live Agent Status + Expand Toggle */}
        <div className="flex flex-col items-center gap-2.5 pt-4 border-t border-white/15">
          <div
            className={`flex items-center gap-2.5 rounded-2xl bg-white/10 border border-white/15 px-3 py-2 w-full ${
              expanded ? "justify-start" : "justify-center"
            }`}
            title="8 LangGraph Agents Online"
          >
            <span className="h-2 w-2 rounded-full bg-[#34d399] animate-pulse shrink-0 shadow-[0_0_8px_#34d399]" />
            {expanded && (
              <span className="text-[11px] font-medium text-white/80 whitespace-nowrap">
                8 Agents Ready
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={() => setExpanded((prev) => !prev)}
            aria-label={expanded ? "Collapse navigation dock" : "Expand navigation dock"}
            className={`flex items-center gap-2.5 rounded-2xl px-3 py-2.5 w-full text-white/70 hover:text-white hover:bg-white/12 transition-colors ${
              expanded ? "justify-start" : "justify-center"
            }`}
          >
            {expanded ? (
              <PanelLeftClose className="h-4 w-4 shrink-0" />
            ) : (
              <PanelLeftOpen className="h-4 w-4 shrink-0" />
            )}
            {expanded && (
              <span className="text-xs font-medium whitespace-nowrap">Collapse</span>
            )}
          </button>
        </div>
      </motion.aside>

      {/* ─── Tablet / Mobile Top Compact Floating Nav ───────────────────── */}
      <nav
        aria-label="Mobile spatial navigation"
        className="lg:hidden flex items-center justify-between gap-2 px-3 py-2 rounded-2xl spatial-glass mb-3"
      >
        <Link href="/" className="flex items-center gap-2 pr-2">
          <div className="h-8 w-8 rounded-xl bg-[#34d399]/20 border border-[#34d399]/40 flex items-center justify-center">
            <Zap className="h-4 w-4 text-[#34d399]" />
          </div>
          <span className="text-sm font-semibold text-white hidden sm:inline">
            Fin<span className="text-[#34d399]">Pilot</span>
          </span>
        </Link>

        <div className="flex items-center gap-1 overflow-x-auto">
          {NAV_ITEMS.map((item) => {
            const isActive = pathname === item.href;
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium whitespace-nowrap transition-colors ${
                  isActive
                    ? "bg-white/20 text-white border border-white/25"
                    : "text-white/70 hover:text-white hover:bg-white/10"
                }`}
              >
                <Icon className={`h-4 w-4 ${isActive ? "text-[#34d399]" : ""}`} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </>
  );
}
