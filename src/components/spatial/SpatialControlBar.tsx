"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Play, CandlestickChart, Activity } from "lucide-react";

export default function SpatialControlBar() {
  const pathname = usePathname();
  const [clock, setClock] = useState("--:--");
  const [showMarketBadge, setShowMarketBadge] = useState(true);
  const [swarmOnline, setSwarmOnline] = useState(true);
  const [liveTick, setLiveTick] = useState<{ symbol: string; price: number | null; mode: "ws" | "http" }>({
    symbol: "QQQ",
    price: null,
    mode: "http",
  });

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

    const syncSettings = () => {
      try {
        const flag = localStorage.getItem("finpilot_auto_stream");
        if (flag !== null) setShowMarketBadge(flag === "true");
      } catch {
        // Ignore storage restrictions
      }
    };
    syncSettings();
    window.addEventListener("finpilot-settings-changed", syncSettings);

    // Lightweight backend heartbeat + initial QQQ quote via proxy
    fetch("/api/backend/v1/workspace/trading/quote?symbol=QQQ", { cache: "no-store" })
      .then((res) => {
        setSwarmOnline(res.ok);
        return res.ok ? res.json() : null;
      })
      .then((json) => {
        if (json?.status === "success" && json.data?.price) {
          setLiveTick((prev) => ({
            ...prev,
            price: Number(json.data.price),
          }));
        }
      })
      .catch(() => setSwarmOnline(false));

    // Connect live WebSocket ticker stream for QQQ benchmark
    let ws: WebSocket | null = null;
    try {
      const wsBase =
        process.env.NEXT_PUBLIC_WS_URL || "ws://127.0.0.1:8000";
      ws = new WebSocket(`${wsBase}/api/v1/ws/ticker/QQQ`);
      ws.onmessage = (event) => {
        try {
          const msg = JSON.parse(event.data);
          if (msg.event === "ticker_tick" && typeof msg.price === "number") {
            setLiveTick({ symbol: msg.symbol || "QQQ", price: msg.price, mode: "ws" });
            setSwarmOnline(true);
          }
        } catch {
          // Ignore malformed frame
        }
      };
    } catch {
      // Ignore WS unsupported/offline
    }

    return () => {
      clearInterval(id);
      window.removeEventListener("finpilot-settings-changed", syncSettings);
      ws?.close();
    };
  }, []);

  const isResearch = pathname === "/research";
  const isTrading = pathname === "/trading";

  return (
    <footer
      aria-label="Execution Dock"
      className="fixed bottom-3 left-1/2 -translate-x-1/2 z-40 w-[calc(100%-24px)] max-w-[1440px]"
    >
      <div className="spatial-glass-elevated rounded-2xl px-3.5 sm:px-5 py-2.5 flex items-center justify-between gap-2 sm:gap-4">
        {/* LEFT: Swarm Connection Status & Active Agents */}
        <div className="flex items-center gap-2.5 min-w-0 shrink-0">
          <span className="inline-flex items-center gap-2 text-xs font-medium text-[#F4F7F6]">
            <span
              className={`h-2 w-2 rounded-full shrink-0 ${
                swarmOnline ? "bg-[#20DDA0]" : "bg-[#F06464]"
              }`}
            />
            <span className="hidden sm:inline">
              {swarmOnline ? "Swarm Connected" : "Backend Offline"}
            </span>
            <span className="sm:hidden">{swarmOnline ? "Swarm" : "Offline"}</span>
          </span>
          <span className="hidden md:inline text-[#929B9D]/40">|</span>
          <span className="hidden md:inline-flex items-center gap-1.5 text-xs font-mono text-[#929B9D]">
            <Activity className="h-3.5 w-3.5 text-[#35C9E8]" />
            8 Active Agents
          </span>
        </div>

        {/* CENTER: Run Swarm & Paper Trade Actions */}
        <div className="flex items-center gap-2 shrink-0">
          <Link
            href="/research"
            className={`inline-flex items-center gap-1.5 px-3 sm:px-4 py-1.5 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap ${
              isResearch
                ? "bg-[#20DDA0] text-[#071913]"
                : "bg-[#20DDA0]/15 text-[#20DDA0] border border-[#20DDA0]/35 hover:bg-[#20DDA0]/25"
            }`}
          >
            <Play className="h-3.5 w-3.5 shrink-0" />
            <span>Run Swarm</span>
          </Link>

          <Link
            href="/trading"
            className={`inline-flex items-center gap-1.5 px-3 sm:px-4 py-1.5 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap ${
              isTrading
                ? "bg-[#35C9E8] text-[#06181E]"
                : "bg-[#191F22] text-[#F4F7F6] border border-[rgba(244,247,246,0.12)] hover:border-[#35C9E8]/40 hover:text-[#35C9E8]"
            }`}
          >
            <CandlestickChart className="h-3.5 w-3.5 shrink-0" />
            <span>Paper Trade</span>
          </Link>
        </div>

        {/* RIGHT: Live Market Benchmark Ticker & Execution Clock */}
        <div className="flex items-center gap-2.5 shrink-0">
          {showMarketBadge && (
            <div className="hidden sm:flex items-center gap-2 px-2.5 py-1 rounded-lg bg-[#191F22] border border-[rgba(244,247,246,0.08)]">
              <span className="text-[11px] font-medium text-[#929B9D]">{liveTick.symbol}</span>
              <span className="text-[11px] font-mono font-semibold text-[#20DDA0]">
                {liveTick.price !== null ? `$${liveTick.price.toFixed(2)}` : "Live"}
              </span>
              {liveTick.mode === "ws" && (
                <span className="text-[9px] font-mono uppercase text-[#35C9E8]">WS</span>
              )}
            </div>
          )}
          <span className="text-xs font-mono text-[#929B9D] tabular-nums hidden xs:inline sm:inline">
            {clock} UTC
          </span>
        </div>
      </div>
    </footer>
  );
}
