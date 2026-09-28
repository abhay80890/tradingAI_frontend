"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "motion/react";
import {
  LayoutDashboard,
  Search,
  CandlestickChart,
  FileText,
  Zap,
} from "lucide-react";

const NAV_ITEMS = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/research", label: "Research", icon: Search },
  { href: "/trading", label: "Trading", icon: CandlestickChart },
  { href: "/documents", label: "Documents", icon: FileText },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <motion.aside
      initial={{ x: -80, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      className="w-[260px] h-full flex flex-col border-r border-[#1e1e2e] bg-[#0d0d14] relative overflow-hidden"
    >
      {/* Subtle animated gradient on the right edge */}
      <div className="absolute right-0 top-0 bottom-0 w-[1px] bg-gradient-to-b from-transparent via-[#00e5ff20] to-transparent animate-breathe" />

      {/* Logo */}
      <div className="px-6 py-6 flex items-center gap-3">
        <motion.div
          initial={{ scale: 0, rotate: -180 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ delay: 0.2, duration: 0.6, type: "spring", stiffness: 200 }}
          className="h-9 w-9 rounded-lg bg-gradient-to-br from-[#00e5ff] to-[#0080ff] flex items-center justify-center shadow-lg shadow-[#00e5ff20]"
        >
          <Zap className="h-5 w-5 text-[#0a0a0f]" strokeWidth={2.5} />
        </motion.div>
        <motion.div
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.4, duration: 0.4 }}
        >
          <h1 className="text-lg font-bold tracking-tight text-white">
            Fin<span className="text-[#00e5ff]">Pilot</span>
          </h1>
          <p className="text-[10px] uppercase tracking-[0.2em] text-[#6b7280] font-medium -mt-0.5">
            AI Trading
          </p>
        </motion.div>
      </div>

      {/* Separator */}
      <div className="mx-4 h-[1px] bg-gradient-to-r from-transparent via-[#1e1e2e] to-transparent" />

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-1">
        {NAV_ITEMS.map((item, index) => {
          const isActive = pathname === item.href;
          const Icon = item.icon;

          return (
            <motion.div
              key={item.href}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3 + index * 0.08, duration: 0.4, ease: "easeOut" }}
            >
              <Link
                href={item.href}
                className={`group relative flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all duration-300 ${
                  isActive
                    ? "text-white bg-[#1a1a2e]"
                    : "text-[#6b7280] hover:text-[#e8e8ed] hover:bg-[#1a1a2e50]"
                }`}
              >
                {/* Active indicator bar */}
                {isActive && (
                  <motion.div
                    layoutId="activeTab"
                    className="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-6 rounded-full bg-[#00e5ff] shadow-[0_0_8px_#00e5ff,0_0_20px_#00e5ff33]"
                    transition={{ type: "spring", stiffness: 380, damping: 30 }}
                  />
                )}

                <Icon
                  className={`h-[18px] w-[18px] transition-all duration-300 ${
                    isActive
                      ? "text-[#00e5ff] drop-shadow-[0_0_6px_#00e5ff80]"
                      : "text-[#6b7280] group-hover:text-[#e8e8ed]"
                  }`}
                />
                <span>{item.label}</span>

                {/* Hover glow */}
                {isActive && (
                  <div className="absolute inset-0 rounded-lg bg-[#00e5ff05] pointer-events-none" />
                )}
              </Link>
            </motion.div>
          );
        })}
      </nav>

      {/* Bottom section */}
      <div className="px-4 pb-5">
        <div className="mx-1 h-[1px] bg-gradient-to-r from-transparent via-[#1e1e2e] to-transparent mb-4" />
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8, duration: 0.4 }}
          className="glass rounded-lg p-3"
        >
          <div className="flex items-center gap-2 mb-2">
            <div className="h-2 w-2 rounded-full bg-[#00ff88] animate-pulse shadow-[0_0_6px_#00ff88]" />
            <span className="text-[11px] font-medium text-[#00ff88] uppercase tracking-wider">System Online</span>
          </div>
          <p className="text-[11px] text-[#6b7280] leading-relaxed">
            8 agents ready · NVIDIA Llama 3.1
          </p>
        </motion.div>
      </div>
    </motion.aside>
  );
}
