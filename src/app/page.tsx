"use client";

import { useEffect, useState, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  FileText,
  ArrowUpRight,
  ArrowDownRight,
  Search,
  Bell,
  Sparkles,
  Wallet,
  TrendingUp,
  Activity,
} from "lucide-react";
import Link from "next/link";
import dynamic from "next/dynamic";
import PortfolioAreaChart from "@/components/spatial/PortfolioAreaChart";
import SpatialRightPanel from "@/components/spatial/SpatialRightPanel";

const AdvancedRealTimeChart = dynamic(
  () => import("react-ts-tradingview-widgets").then((mod) => mod.AdvancedRealTimeChart),
  {
    ssr: false,
    loading: () => (
      <div className="h-full w-full flex items-center justify-center bg-black/25 rounded-2xl text-xs text-white/60">
        Loading Market Chart...
      </div>
    ),
  }
);

// ─── Types ───────────────────────────────────────────────────────────────────
type Stock = { symbol: string; exchange: string; name: string };
type WatchItem = Stock & { price: number; change: number; isUp: boolean };
type Report = { id: number; symbol: string; date: string; title: string; risk: "Low" | "Medium" | "High" };
type ActivityItem = { id: number; title: string; detail: string; time: string; category: "alerts" | "swarm"; tone: "emerald" | "orange" };

// ─── Static Data (Preserved) ─────────────────────────────────────────────────
const STOCK_DB: Stock[] = [
  { symbol: "AAPL", exchange: "NASDAQ", name: "Apple Inc." },
  { symbol: "MSFT", exchange: "NASDAQ", name: "Microsoft Corporation" },
  { symbol: "TSLA", exchange: "NASDAQ", name: "Tesla Inc." },
  { symbol: "NVDA", exchange: "NASDAQ", name: "NVIDIA Corporation" },
  { symbol: "AMZN", exchange: "NASDAQ", name: "Amazon.com Inc." },
  { symbol: "GOOGL", exchange: "NASDAQ", name: "Alphabet Inc. (Google)" },
  { symbol: "META", exchange: "NASDAQ", name: "Meta Platforms Inc." },
  { symbol: "NFLX", exchange: "NASDAQ", name: "Netflix Inc." },
  { symbol: "AMD",  exchange: "NASDAQ", name: "Advanced Micro Devices" },
  { symbol: "INTC", exchange: "NASDAQ", name: "Intel Corporation" },
  { symbol: "CRM",  exchange: "NYSE",   name: "Salesforce Inc." },
  { symbol: "UBER", exchange: "NYSE",   name: "Uber Technologies" },
  { symbol: "PLTR", exchange: "NYSE",   name: "Palantir Technologies" },
  { symbol: "COIN", exchange: "NASDAQ", name: "Coinbase Global" },
  { symbol: "SNOW", exchange: "NYSE",   name: "Snowflake Inc." },
];

const WATCHLIST: WatchItem[] = [
  { symbol: "AAPL", exchange: "NASDAQ", name: "Apple Inc.",  price: 150.25, change: +1.2, isUp: true  },
  { symbol: "MSFT", exchange: "NASDAQ", name: "Microsoft",   price: 410.12, change: +0.8, isUp: true  },
  { symbol: "TSLA", exchange: "NASDAQ", name: "Tesla Inc.",  price: 180.50, change: -2.4, isUp: false },
  { symbol: "NVDA", exchange: "NASDAQ", name: "NVIDIA",      price: 950.00, change: +3.5, isUp: true  },
  { symbol: "AMZN", exchange: "NASDAQ", name: "Amazon",      price: 185.30, change: +1.1, isUp: true  },
];

const RECENT_REPORTS: Report[] = [
  { id: 1, symbol: "MSFT", date: "2026-09-12", title: "Q3 AI Infrastructure Dominance",   risk: "Low"    },
  { id: 2, symbol: "TSLA", date: "2026-09-11", title: "Margin Contraction & Headwinds",   risk: "High"   },
  { id: 3, symbol: "AAPL", date: "2026-09-10", title: "Vision Pro International Rollout", risk: "Medium" },
];

const ACTIVITY_FEED: ActivityItem[] = [
  { id: 1, title: "NVDA Breakout Signal",  detail: "Momentum crossed +3.5% intraday volume avg", time: "3m ago",  category: "alerts", tone: "emerald" },
  { id: 2, title: "Swarm Briefing Ready",  detail: "8-agent synthesis completed for MSFT",       time: "18m ago", category: "swarm",  tone: "emerald" },
  { id: 3, title: "TSLA Volatility Watch", detail: "Drawdown approaching 8% trailing stop",      time: "42m ago", category: "alerts", tone: "orange"  },
  { id: 4, title: "RAG Filing Indexed",    detail: "Q3 earnings call vectors updated",           time: "1h ago",  category: "swarm",  tone: "orange"  },
];

const RISK_CLASSES: Record<Report["risk"], string> = {
  Low:    "border-[#34d399]/40 text-[#6ee7b7] bg-[#34d399]/15",
  Medium: "border-[#e8945a]/45 text-[#f6b88e] bg-[#e8945a]/15",
  High:   "border-[#f87171]/45 text-[#fca5a5] bg-[#f87171]/15",
};

// ─── Hooks ───────────────────────────────────────────────────────────────────
function useCounter(target: number, duration = 1600) {
  const [count, setCount] = useState(0);
  useEffect(() => {
    const step = target / (duration / 16);
    let cur = 0;
    const id = setInterval(() => {
      cur += step;
      if (cur >= target) {
        setCount(target);
        clearInterval(id);
      } else {
        setCount(Math.floor(cur * 100) / 100);
      }
    }, 16);
    return () => clearInterval(id);
  }, [target, duration]);
  return count;
}

// ─── Dashboard ───────────────────────────────────────────────────────────────
export default function Dashboard() {
  const [mounted, setMounted] = useState(false);
  const portfolioValue = useCounter(105200.50);
  const cashAvailable  = useCounter(15000.00);
  const totalPnL       = useCounter(5200.50);

  const [activeSymbol,    setActiveSymbol]    = useState("NASDAQ:MSFT");
  const [searchInput,     setSearchInput]     = useState("");
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [feedFilter,      setFeedFilter]      = useState<"all" | "alerts" | "swarm">("all");
  const searchRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setIsSearchFocused(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const filteredStocks = STOCK_DB.filter(
    (s) =>
      s.symbol.toLowerCase().includes(searchInput.toLowerCase()) ||
      s.name.toLowerCase().includes(searchInput.toLowerCase())
  ).slice(0, 5);

  const visibleFeed = ACTIVITY_FEED.filter((item) =>
    feedFilter === "all" ? true : item.category === feedFilter
  );

  const selectStock = useCallback((symbol: string, exchange: string) => {
    setActiveSymbol(`${exchange}:${symbol}`);
    setSearchInput("");
    setIsSearchFocused(false);
  }, []);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchInput.trim()) return;
    const match = STOCK_DB.find((s) => s.symbol.toLowerCase() === searchInput.toLowerCase());
    setActiveSymbol(match ? `${match.exchange}:${match.symbol}` : `NASDAQ:${searchInput.trim().toUpperCase()}`);
    setSearchInput("");
    setIsSearchFocused(false);
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-start pb-8">
      {/* ─── MAIN FLOATING WORKSPACE CONTAINER ─────────────────────────── */}
      <motion.section
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
        className="xl:col-span-8 spatial-glass rounded-[30px] p-5 sm:p-6 space-y-5"
      >
        {/* Top Spatial Header: Welcome + Asymmetric Portfolio Strip + Search */}
        <div className="flex flex-col gap-4 pb-4 border-b border-white/15">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/[0.06] border border-white/12 text-[11px] font-medium text-[#6ee7b7] mb-2">
                <Sparkles className="h-3 w-3" />
                FinPilot Spatial Desk · Markets Live
              </div>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
                Welcome back, Trader
              </h2>
              <p className="text-xs sm:text-sm text-white/60 mt-0.5">
                Monitor live liquidity, multi-agent signals, and market momentum in one spatial frame.
              </p>
            </div>

            {/* Global Ticker Search Pill */}
            <div className="relative w-full md:w-72 shrink-0" ref={searchRef}>
              <form onSubmit={handleSearchSubmit}>
                <Search
                  className={`h-4 w-4 absolute left-3.5 top-1/2 -translate-y-1/2 transition-colors ${
                    isSearchFocused ? "text-[#34d399]" : "text-white/50"
                  }`}
                />
                <input
                  type="text"
                  value={searchInput}
                  onChange={(e) => {
                    setSearchInput(e.target.value);
                    setIsSearchFocused(true);
                  }}
                  onFocus={() => setIsSearchFocused(true)}
                  placeholder="Search ticker or company..."
                  className="w-full rounded-2xl bg-black/30 border border-white/15 pl-10 pr-4 py-2.5 text-xs text-white placeholder:text-white/45 focus:outline-none focus:border-[#34d399] focus:bg-black/45 transition-all"
                />
              </form>

              <AnimatePresence>
                {isSearchFocused && searchInput.trim().length > 0 && (
                  <motion.div
                    initial={{ opacity: 0, y: -8, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -8, scale: 0.97 }}
                    transition={{ duration: 0.16 }}
                    className="absolute top-[calc(100%+8px)] left-0 w-full rounded-2xl bg-[#121216]/95 backdrop-blur-2xl border border-white/15 shadow-2xl overflow-hidden z-50"
                  >
                    {filteredStocks.length > 0 ? (
                      <div className="py-1.5">
                        {filteredStocks.map((stock) => (
                          <button
                            key={stock.symbol}
                            type="button"
                            onClick={() => selectStock(stock.symbol, stock.exchange)}
                            className="w-full text-left px-4 py-2.5 hover:bg-white/[0.08] transition-colors flex items-center justify-between"
                          >
                            <span className="text-xs text-white/90 truncate pr-3">{stock.name}</span>
                            <span className="text-[10px] font-mono text-[#6ee7b7] bg-[#34d399]/15 px-2 py-0.5 rounded-full shrink-0">
                              {stock.exchange}:{stock.symbol}
                            </span>
                          </button>
                        ))}
                      </div>
                    ) : (
                      <p className="px-4 py-3 text-xs text-white/55 text-center">
                        No local matches. Press Enter to load NASDAQ:{searchInput.trim().toUpperCase()}.
                      </p>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

          {/* Unified Asymmetric Liquidity Ribbon (Replaces uniform KPI cards) */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="sm:col-span-1 flex items-center gap-3 px-4 py-3 rounded-2xl bg-white/[0.05] border border-white/[0.10]">
              <div className="h-9 w-9 rounded-xl bg-[#34d399]/16 border border-[#34d399]/30 flex items-center justify-center shrink-0">
                <Wallet className="h-4 w-4 text-[#34d399]" />
              </div>
              <div>
                <p className="text-[10px] uppercase tracking-wider text-white/55">Simulated Equity</p>
                <p className="text-base font-bold font-mono text-white">
                  ${portfolioValue.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 px-4 py-3 rounded-2xl bg-white/[0.04] border border-white/[0.09]">
              <div className="h-9 w-9 rounded-xl bg-[#e8945a]/16 border border-[#e8945a]/30 flex items-center justify-center shrink-0">
                <Activity className="h-4 w-4 text-[#e8945a]" />
              </div>
              <div>
                <p className="text-[10px] uppercase tracking-wider text-white/55">Dry Powder Cash</p>
                <p className="text-base font-bold font-mono text-white">
                  ${cashAvailable.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </p>
              </div>
            </div>

            <div className="flex items-center justify-between px-4 py-3 rounded-2xl bg-[#34d399]/[0.10] border border-[#34d399]/25">
              <div>
                <p className="text-[10px] uppercase tracking-wider text-[#a7f3d0]">Net P&amp;L Return</p>
                <p className="text-base font-bold font-mono text-[#6ee7b7]">
                  +${totalPnL.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </p>
              </div>
              <div className="flex items-center gap-1 text-xs font-mono font-semibold text-[#6ee7b7] bg-black/25 px-2.5 py-1 rounded-full">
                <TrendingUp className="h-3.5 w-3.5" />
                +5.2%
              </div>
            </div>
          </div>
        </div>

        {/* Row 1 (Asymmetric): Portfolio Area Analytics (7 cols) + Notifications Feed (5 cols) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div className="lg:col-span-7">
            <PortfolioAreaChart />
          </div>

          {/* Recent Activity & Notifications Widget */}
          <div className="lg:col-span-5 spatial-glass-soft rounded-[26px] p-5 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between gap-2 mb-3">
                <div className="flex items-center gap-2">
                  <Bell className="h-4 w-4 text-[#e8945a]" />
                  <h3 className="text-sm font-semibold text-white">Signals &amp; Activity</h3>
                </div>
                <div className="flex items-center gap-1 bg-white/[0.05] rounded-full p-0.5 border border-white/10">
                  {(["all", "alerts", "swarm"] as const).map((tab) => (
                    <button
                      key={tab}
                      type="button"
                      onClick={() => setFeedFilter(tab)}
                      className={`px-2 py-0.5 rounded-full text-[10px] font-medium capitalize transition-colors ${
                        feedFilter === tab
                          ? "bg-white/15 text-white"
                          : "text-white/55 hover:text-white"
                      }`}
                    >
                      {tab}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                {visibleFeed.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-start justify-between gap-3 px-3 py-2.5 rounded-2xl bg-white/[0.04] border border-white/[0.08] spatial-hover"
                  >
                    <div className="flex items-start gap-2.5 min-w-0">
                      <span
                        className={`mt-1.5 h-2 w-2 rounded-full shrink-0 ${
                          item.tone === "emerald" ? "bg-[#34d399]" : "bg-[#e8945a]"
                        }`}
                      />
                      <div className="min-w-0">
                        <p className="text-xs font-medium text-white truncate">{item.title}</p>
                        <p className="text-[11px] text-white/60 truncate">{item.detail}</p>
                      </div>
                    </div>
                    <span className="text-[10px] font-mono text-white/50 shrink-0">{item.time}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-3 mt-3 border-t border-white/15 flex items-center justify-between text-[11px]">
              <span className="text-white/55">4 events today</span>
              <Link href="/research" className="text-[#6ee7b7] hover:underline font-medium">
                Open AI Swarm →
              </Link>
            </div>
          </div>
        </div>

        {/* Row 2 (Asymmetric): TradingView Market Canvas (8 cols) + Watchlist Stream (4 cols) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          {/* Interactive TradingView Chart */}
          <div className="lg:col-span-8 spatial-glass-soft rounded-[26px] p-4 sm:p-5 flex flex-col">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
              <div className="flex items-center gap-2.5">
                <span className="text-sm font-semibold text-white">Market Canvas</span>
                <span className="text-[11px] font-mono px-2.5 py-0.5 rounded-full bg-white/15 text-[#6ee7b7] border border-white/20">
                  {activeSymbol}
                </span>
              </div>

              <div className="flex items-center gap-1.5 flex-wrap">
                {[
                  { symbol: "MSFT", exchange: "NASDAQ" },
                  { symbol: "NVDA", exchange: "NASDAQ" },
                  { symbol: "AAPL", exchange: "NASDAQ" },
                  { symbol: "UBER", exchange: "NYSE" },
                ].map((quick) => {
                  const full = `${quick.exchange}:${quick.symbol}`;
                  const active = activeSymbol === full;
                  return (
                    <button
                      key={quick.symbol}
                      type="button"
                      onClick={() => selectStock(quick.symbol, quick.exchange)}
                      className={`px-2.5 py-1 rounded-full text-[11px] font-mono transition-all ${
                        active
                          ? "bg-[#34d399]/25 text-white border border-[#34d399]/45"
                          : "bg-white/10 text-white/65 border border-white/15 hover:text-white hover:bg-white/18"
                      }`}
                    >
                      {quick.symbol}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="h-[340px] w-full rounded-2xl overflow-hidden border border-white/15 bg-black/30">
              {mounted ? (
                <AdvancedRealTimeChart
                  key={activeSymbol}
                  theme="dark"
                  symbol={activeSymbol}
                  autosize
                  hide_side_toolbar
                  hide_top_toolbar={false}
                />
              ) : (
                <div className="h-full w-full flex items-center justify-center text-xs text-white/60">
                  Loading Chart...
                </div>
              )}
            </div>
          </div>

          {/* Watchlist Stream */}
          <div className="lg:col-span-4 spatial-glass rounded-[24px] p-4 sm:p-5 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-3">
                <div>
                  <h3 className="text-sm font-semibold text-white">Watchlist</h3>
                  <p className="text-[11px] text-white/55">Tap ticker to load chart</p>
                </div>
                <Link
                  href="/trading"
                  className="text-[11px] font-medium px-2.5 py-1 rounded-full bg-[#e8945a]/20 text-[#f6b88e] border border-[#e8945a]/30 hover:bg-[#e8945a]/30 transition-colors"
                >
                  Trade
                </Link>
              </div>

              <div className="space-y-2">
                {WATCHLIST.map((stock) => {
                  const full = `${stock.exchange}:${stock.symbol}`;
                  const isActive = activeSymbol === full;
                  return (
                    <button
                      key={stock.symbol}
                      type="button"
                      onClick={() => selectStock(stock.symbol, stock.exchange)}
                      className={`w-full text-left flex items-center justify-between px-3 py-2.5 rounded-2xl border transition-all ${
                        isActive
                          ? "bg-[#34d399]/16 border-[#34d399]/40 shadow-[0_8px_20px_rgba(52,211,153,0.12)]"
                          : "bg-white/[0.04] border-white/[0.08] hover:bg-white/[0.09]"
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="h-8 w-8 rounded-xl bg-white/[0.08] flex items-center justify-center text-[10px] font-mono font-bold text-white shrink-0">
                          {stock.symbol.slice(0, 2)}
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-white">{stock.symbol}</p>
                          <p className="text-[10px] text-white/55 truncate">{stock.name}</p>
                        </div>
                      </div>

                      <div className="text-right shrink-0">
                        <p className="text-xs font-mono font-semibold text-white">
                          ${stock.price.toFixed(2)}
                        </p>
                        <p
                          className={`inline-flex items-center justify-end gap-0.5 text-[10px] font-mono ${
                            stock.isUp ? "text-[#6ee7b7]" : "text-[#fca5a5]"
                          }`}
                        >
                          {stock.isUp ? (
                            <ArrowUpRight className="h-3 w-3" />
                          ) : (
                            <ArrowDownRight className="h-3 w-3" />
                          )}
                          {stock.change > 0 ? "+" : ""}
                          {stock.change}%
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Row 3: Recent AI Research Briefings */}
        <div className="spatial-glass-soft rounded-[24px] p-4 sm:p-5">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h3 className="text-sm font-semibold text-white">Recent AI Research Briefings</h3>
              <p className="text-[11px] text-white/55">Synthesized by the 8-agent LangGraph pipeline</p>
            </div>
            <Link href="/research" className="text-xs text-[#6ee7b7] hover:underline font-medium">
              View Workspace →
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {RECENT_REPORTS.map((report) => (
              <Link
                key={report.id}
                href="/research"
                className="flex flex-col justify-between gap-3 p-3.5 rounded-2xl bg-white/[0.04] border border-white/[0.08] spatial-hover group"
              >
                <div className="flex items-center justify-between">
                  <div className="h-8 w-8 rounded-xl bg-white/[0.08] flex items-center justify-center">
                    <FileText className="h-4 w-4 text-[#34d399]" />
                  </div>
                  <span
                    className={`text-[10px] font-mono uppercase tracking-wider px-2.5 py-0.5 rounded-full border ${RISK_CLASSES[report.risk]}`}
                  >
                    {report.risk} Risk
                  </span>
                </div>
                <div>
                  <p className="text-xs font-semibold text-white group-hover:text-[#6ee7b7] transition-colors">
                    {report.symbol} — {report.title}
                  </p>
                  <p className="text-[10px] text-white/55 font-mono mt-1">{report.date}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </motion.section>

      {/* ─── INDEPENDENT RIGHT FLOATING PANEL ──────────────────────────── */}
      <div className="xl:col-span-4">
        <SpatialRightPanel />
      </div>
    </div>
  );
}
