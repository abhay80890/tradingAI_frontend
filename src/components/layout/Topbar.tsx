"use client";

import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { Bell, Wifi } from "lucide-react";

export default function Topbar() {
  const [time, setTime] = useState("");
  const [date, setDate] = useState("");

  useEffect(() => {
    const tick = () => {
      const now = new Date();
      setTime(now.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false }));
      setDate(now.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" }));
    };
    tick();
    const interval = setInterval(tick, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <motion.header
      initial={{ y: -40, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
      className="h-14 flex items-center justify-between px-8 border-b border-[#1e1e2e] bg-[#0d0d14]/80 backdrop-blur-md relative"
    >
      {/* Scan line effect */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-[#00e5ff10] to-transparent" style={{ animation: "scan-line 8s linear infinite" }} />
      </div>

      {/* Left: Market Status */}
      <div className="flex items-center gap-6">
        <div className="flex items-center gap-2">
          <Wifi className="h-3.5 w-3.5 text-[#00ff88]" />
          <span className="text-[11px] font-medium text-[#6b7280] uppercase tracking-wider">
            Markets Open
          </span>
        </div>
        <div className="h-4 w-[1px] bg-[#1e1e2e]" />
        <div className="flex items-center gap-3 text-[11px] text-[#6b7280]">
          <span>
            S&P 500 <span className="text-[#00ff88] font-mono font-medium">+0.42%</span>
          </span>
          <span>
            NASDAQ <span className="text-[#00ff88] font-mono font-medium">+0.78%</span>
          </span>
          <span>
            DOW <span className="text-[#ff3366] font-mono font-medium">-0.12%</span>
          </span>
        </div>
      </div>

      {/* Right: Clock & Notifications */}
      <div className="flex items-center gap-5">
        <button className="relative p-2 rounded-lg hover:bg-[#1a1a2e] transition-colors">
          <Bell className="h-4 w-4 text-[#6b7280]" />
          <span className="absolute top-1.5 right-1.5 h-1.5 w-1.5 rounded-full bg-[#00e5ff] animate-pulse" />
        </button>
        <div className="h-4 w-[1px] bg-[#1e1e2e]" />
        <div className="text-right">
          <p className="text-sm font-mono font-semibold text-white tracking-wider">{time}</p>
          <p className="text-[10px] text-[#6b7280] uppercase tracking-wider -mt-0.5">{date}</p>
        </div>
      </div>
    </motion.header>
  );
}
