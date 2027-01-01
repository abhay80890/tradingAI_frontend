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
  BarChart3,
  Newspaper,
  Bot,
  Download,
} from "lucide-react";
import Link from "next/link";
import PortfolioAreaChart from "@/components/spatial/PortfolioAreaChart";
import SpatialRightPanel from "@/components/spatial/SpatialRightPanel";
import TradingViewCanvas from "@/components/spatial/TradingViewCanvas";
import { AUTH_CHANGED_EVENT, getStoredAuth } from "@/lib/auth";

// ─── Types ───────────────────────────────────────────────────────────────────
type Stock = { symbol: string; exchange: string; name: string };
type WatchItem = Stock & { price: number; change: number; isUp: boolean };
type Report = {
  id: string | number;
  symbol: string;
  date: string;
  title: string;
  risk: "Low" | "Medium" | "High";
  pdfUrl?: string;
};
type LiveHoldingRow = {
  symbol: string;
  shares: number;
  avgCost: string;
  marketVal: string;
  allocation: string;
  pnl: string;
  up: boolean;
};
type ActivityItem = { id: number; title: string; detail: string; time: string; category: "alerts" | "swarm"; tone: "emerald" | "cyan" };
type DashboardTab = "summary" | "financials" | "news" | "report";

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
  { id: 3, title: "TSLA Volatility Watch", detail: "Drawdown approaching 8% trailing stop",      time: "42m ago", category: "alerts", tone: "cyan"    },
  { id: 4, title: "RAG Filing Indexed",    detail: "Q3 earnings call vectors updated",           time: "1h ago",  category: "swarm",  tone: "cyan"    },
];

const FINANCIAL_SNAPSHOT = [
  { symbol: "MSFT", shares: 25, avgCost: "$400.00", marketVal: "$10,253.00", allocation: "52.4%", pnl: "+$253.00", up: true },
  { symbol: "AAPL", shares: 50, avgCost: "$145.20", marketVal: "$7,512.50",  allocation: "38.4%", pnl: "+$252.50", up: true },
  { symbol: "TSLA", shares: 10, avgCost: "$200.00", marketVal: "$1,805.00",  allocation: "9.2%",  pnl: "-$195.00", up: false },
];

const RISK_CLASSES: Record<Report["risk"], string> = {
  Low:    "border-[#20DDA0]/35 text-[#20DDA0] bg-[#20DDA0]/12",
  Medium: "border-[#35C9E8]/35 text-[#35C9E8] bg-[#35C9E8]/12",
  High:   "border-[#F06464]/35 text-[#F06464] bg-[#F06464]/12",
};

const DASHBOARD_TABS: Array<{
  id: DashboardTab;
  label: string;
  subtitle: string;
  icon: React.ElementType;
}> = [
  { id: "summary",    label: "AI Summary Report",  subtitle: "Live Market Canvas & Watchlist",    icon: Bot },
  { id: "financials", label: "Raw Financials",     subtitle: "Portfolio Curve & Allocation",      icon: BarChart3 },
  { id: "news",       label: "News and Sentiment", subtitle: "Live Alerts & Swarm Signals",       icon: Newspaper },
  { id: "report",     label: "Investment Report",  subtitle: "8-Agent Briefings & PDF Reports",   icon: FileText },
];

// ─── Hooks ───────────────────────────────────────────────────────────────────
function useCounter(target: number, duration = 1400) {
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

// ─── Isolated Animated Liquidity Ribbon ──────────────────────────────────────
function LiquidityRibbon({
  totalEquityTarget,
  cashTarget,
  pnlTarget,
}: {
  totalEquityTarget: number;
  cashTarget: number;
  pnlTarget: number;
}) {
  const portfolioValue = useCounter(totalEquityTarget);
  const cashAvailable  = useCounter(cashTarget);
  const totalPnL       = useCounter(Math.abs(pnlTarget));
  const pnlPositive    = pnlTarget >= 0;
  const pnlPct         = totalEquityTarget > 0 ? ((pnlTarget / 100000) * 100).toFixed(2) : "0.00";

  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
      <div className="flex items-center gap-3 px-4 py-3 rounded-xl bg-[#191F22] border border-[rgba(244,247,246,0.08)]">
        <div className="h-9 w-9 rounded-lg bg-[#20DDA0]/15 border border-[#20DDA0]/30 flex items-center justify-center shrink-0">
          <Wallet className="h-4 w-4 text-[#20DDA0]" />
        </div>
        <div>
          <p className="text-[10px] uppercase tracking-wider text-[#929B9D]">Simulated Equity</p>
          <p className="text-base font-bold font-mono text-[#F4F7F6]">
            ${portfolioValue.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-3 px-4 py-3 rounded-xl bg-[#191F22] border border-[rgba(244,247,246,0.08)]">
        <div className="h-9 w-9 rounded-lg bg-[#35C9E8]/15 border border-[#35C9E8]/30 flex items-center justify-center shrink-0">
          <Activity className="h-4 w-4 text-[#35C9E8]" />
        </div>
        <div>
          <p className="text-[10px] uppercase tracking-wider text-[#929B9D]">Dry Powder Cash</p>
          <p className="text-base font-bold font-mono text-[#F4F7F6]">
            ${cashAvailable.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </p>
        </div>
      </div>

      <div className="flex items-center justify-between px-4 py-3 rounded-xl bg-[#20DDA0]/10 border border-[#20DDA0]/25">
        <div>
          <p className="text-[10px] uppercase tracking-wider text-[#20DDA0]">Net P&amp;L Return</p>
          <p className={`text-base font-bold font-mono ${pnlPositive ? "text-[#20DDA0]" : "text-[#F06464]"}`}>
            {pnlPositive ? "+" : "-"}${totalPnL.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </p>
        </div>
        <div className={`flex items-center gap-1 text-xs font-mono font-semibold bg-[#0B0D0F]/60 px-2.5 py-1 rounded-full ${pnlPositive ? "text-[#20DDA0]" : "text-[#F06464]"}`}>
          <TrendingUp className="h-3.5 w-3.5" />
          {pnlPositive ? "+" : ""}{pnlPct}%
        </div>
      </div>
    </div>
  );
}

// ─── Dashboard ───────────────────────────────────────────────────────────────
export default function Dashboard() {
  const [activeTab,       setActiveTab]       = useState<DashboardTab>("summary");
  const [activeSymbol,    setActiveSymbol]    = useState("NASDAQ:MSFT");
  const [searchInput,     setSearchInput]     = useState("");
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [feedFilter,      setFeedFilter]      = useState<"all" | "alerts" | "swarm">("all");
  const [equityMetrics,   setEquityMetrics]   = useState({ totalEquity: 105200.5, cash: 80740.0, pnl: 5200.5 });
  const [financialRows,   setFinancialRows]   = useState<LiveHoldingRow[]>(FINANCIAL_SNAPSHOT);
  const [reportsList,     setReportsList]     = useState<Report[]>(RECENT_REPORTS);
  const [watchlistItems,  setWatchlistItems]  = useState<WatchItem[]>(WATCHLIST);
  const [traderName,      setTraderName]      = useState("Trader");
  const searchRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const syncName = () => {
      const { token, user } = getStoredAuth();
      setTraderName(token && user?.name ? user.name.split(" ")[0] : "Trader");
    };
    const syncDefaultTicker = () => {
      try {
        const saved = localStorage.getItem("finpilot_default_ticker");
        if (saved && saved.trim()) {
          const clean = saved.trim().toUpperCase();
          const match = STOCK_DB.find((s) => s.symbol === clean);
          setActiveSymbol(match ? `${match.exchange}:${match.symbol}` : `NASDAQ:${clean}`);
        }
      } catch {
        // Ignore storage restrictions
      }
    };
    syncName();
    syncDefaultTicker();
    window.addEventListener(AUTH_CHANGED_EVENT, syncName);
    window.addEventListener("finpilot-settings-changed", syncDefaultTicker);
    return () => {
      window.removeEventListener(AUTH_CHANGED_EVENT, syncName);
      window.removeEventListener("finpilot-settings-changed", syncDefaultTicker);
    };
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function hydrateWorkspaceTelemetry() {
      try {
        const [tradingRes, reportsRes] = await Promise.all([
          fetch("/api/backend/v1/workspace/trading/state", { cache: "no-store" }),
          fetch("/api/backend/v1/workspace/reports", { cache: "no-store" }),
        ]);

        if (cancelled) return;

        if (tradingRes.ok) {
          const tradingJson = await tradingRes.json();
          if (!cancelled && tradingJson.status === "success" && tradingJson.data) {
            const { cash, totalEquity, holdingsValue, holdings } = tradingJson.data;
            setEquityMetrics({
              totalEquity: Number(totalEquity) || 100000,
              cash: Number(cash) || 0,
              pnl: Number((totalEquity - 100000).toFixed(2)),
            });

            if (Array.isArray(holdings) && holdings.length > 0) {
              const denom = holdingsValue > 0 ? holdingsValue : 1;
              setFinancialRows(
                holdings.map((h: {
                  symbol: string;
                  shares: number;
                  avgPrice: number;
                  totalValue: number;
                  pnl: string;
                  isPositive?: boolean;
                }) => ({
                  symbol: h.symbol,
                  shares: h.shares,
                  avgCost: `$${Number(h.avgPrice).toFixed(2)}`,
                  marketVal: `$${Number(h.totalValue).toLocaleString("en-US", { minimumFractionDigits: 2 })}`,
                  allocation: `${((Number(h.totalValue) / denom) * 100).toFixed(1)}%`,
                  pnl: h.pnl,
                  up: h.isPositive ?? h.pnl.startsWith("+"),
                }))
              );

              // Update matching watchlist prices cleanly from live holdings
              const livePriceMap = new Map<string, number>();
              for (const h of holdings as Array<{ symbol: string; currentPrice: number }>) {
                livePriceMap.set(h.symbol, Number(h.currentPrice));
              }
              setWatchlistItems((prev) =>
                prev.map((w) => {
                  const p = livePriceMap.get(w.symbol);
                  return p ? { ...w, price: p } : w;
                })
              );
            }
          }
        }

        if (reportsRes.ok) {
          const reportsJson = await reportsRes.json();
          if (!cancelled && reportsJson.status === "success" && Array.isArray(reportsJson.data) && reportsJson.data.length > 0) {
            const mapped: Report[] = reportsJson.data.slice(0, 6).map((r: {
              id: string;
              symbol: string;
              date: string;
              title: string;
              pdfUrl: string;
            }) => ({
              id: r.id,
              symbol: r.symbol,
              date: r.date,
              title: r.title,
              risk: "Medium",
              pdfUrl: r.pdfUrl,
            }));
            setReportsList(mapped);
          }
        }
      } catch {
        // Preserve baseline fallback state cleanly when offline
      }
    }

    void hydrateWorkspaceTelemetry();
    return () => {
      cancelled = true;
    };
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
    <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_360px] gap-5 items-start">
      {/* ─── MAIN WORKSPACE CONTAINER ───────────────────────────────────── */}
      <section className="min-w-0 spatial-glass rounded-2xl p-5 sm:p-6 space-y-5">
        {/* Header + Search + Liquidity Strip */}
        <div className="flex flex-col gap-4 pb-5 border-b border-[rgba(244,247,246,0.08)]">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#191F22] border border-[rgba(244,247,246,0.08)] text-[11px] font-medium text-[#20DDA0] mb-2">
                <Sparkles className="h-3 w-3" />
                FinPilot Institutional Desk · Markets Live
              </div>
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#F4F7F6]">
                Welcome back, {traderName}
              </h1>
              <p className="text-xs sm:text-sm text-[#929B9D] mt-0.5">
                Navigate between live market synthesis, financial telemetry, sentiment signals, and AI reports.
              </p>
            </div>

            {/* Global Ticker Search */}
            <div className="relative w-full md:w-72 shrink-0" ref={searchRef}>
              <form onSubmit={handleSearchSubmit}>
                <Search
                  className={`h-4 w-4 absolute left-3.5 top-1/2 -translate-y-1/2 transition-colors ${
                    isSearchFocused ? "text-[#20DDA0]" : "text-[#929B9D]"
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
                  aria-label="Search stock ticker or company"
                  className="w-full rounded-xl bg-[#191F22] border border-[rgba(244,247,246,0.12)] pl-10 pr-4 py-2.5 text-xs text-[#F4F7F6] placeholder:text-[#929B9D]/70 focus:outline-none focus:border-[#20DDA0] transition-colors"
                />
              </form>

              <AnimatePresence>
                {isSearchFocused && searchInput.trim().length > 0 && (
                  <motion.div
                    initial={{ opacity: 0, y: -6, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -6, scale: 0.98 }}
                    transition={{ duration: 0.14 }}
                    className="absolute top-[calc(100%+8px)] left-0 w-full rounded-xl bg-[#121619] border border-[rgba(244,247,246,0.14)] shadow-2xl overflow-hidden z-50"
                  >
                    {filteredStocks.length > 0 ? (
                      <div className="py-1.5">
                        {filteredStocks.map((stock) => (
                          <button
                            key={stock.symbol}
                            type="button"
                            onClick={() => selectStock(stock.symbol, stock.exchange)}
                            className="w-full text-left px-4 py-2.5 hover:bg-[#191F22] transition-colors flex items-center justify-between"
                          >
                            <span className="text-xs text-[#F4F7F6] truncate pr-3">{stock.name}</span>
                            <span className="text-[10px] font-mono text-[#20DDA0] bg-[#20DDA0]/15 px-2 py-0.5 rounded-md shrink-0">
                              {stock.exchange}:{stock.symbol}
                            </span>
                          </button>
                        ))}
                      </div>
                    ) : (
                      <p className="px-4 py-3 text-xs text-[#929B9D] text-center">
                        No local matches. Press Enter to load NASDAQ:{searchInput.trim().toUpperCase()}.
                      </p>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

          <LiquidityRibbon
            totalEquityTarget={equityMetrics.totalEquity}
            cashTarget={equityMetrics.cash}
            pnlTarget={equityMetrics.pnl}
          />
        </div>

        {/* ─── MULTI-ROW GRID NAVIGATION BAR ────────────────────────────── */}
        <nav
          aria-label="Dashboard sections"
          className="grid grid-cols-1 sm:grid-cols-2 gap-2.5"
        >
          {DASHBOARD_TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                aria-pressed={isActive}
                onClick={() => setActiveTab(tab.id)}
                className={`text-left flex items-center justify-between gap-3 px-4 py-3 rounded-xl border transition-colors ${
                  isActive
                    ? "bg-[#191F22] border-[#20DDA0]/45 text-[#F4F7F6]"
                    : "bg-[#121619]/70 border-[rgba(244,247,246,0.08)] text-[#929B9D] hover:text-[#F4F7F6] hover:bg-[#191F22]/70"
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className={`h-9 w-9 rounded-lg flex items-center justify-center shrink-0 border ${
                      isActive
                        ? "bg-[#20DDA0]/15 border-[#20DDA0]/35 text-[#20DDA0]"
                        : "bg-[#0B0D0F] border-[rgba(244,247,246,0.08)] text-[#929B9D]"
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs sm:text-sm font-semibold truncate">{tab.label}</p>
                    <p className="text-[11px] text-[#929B9D] truncate">{tab.subtitle}</p>
                  </div>
                </div>
                <span
                  className={`h-2 w-2 rounded-full shrink-0 ${
                    isActive ? "bg-[#20DDA0]" : "bg-transparent"
                  }`}
                />
              </button>
            );
          })}
        </nav>

        {/* ─── DYNAMIC MAIN VIEW AREA ───────────────────────────────────── */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.18 }}
          >
            {/* TAB 1: AI Summary Report */}
            {activeTab === "summary" && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                <div className="lg:col-span-8 spatial-glass-soft rounded-2xl p-4 sm:p-5 flex flex-col">
                  <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
                    <div className="flex items-center gap-2.5">
                      <span className="text-sm font-semibold text-[#F4F7F6]">Market Canvas</span>
                      <span className="text-[11px] font-mono px-2.5 py-0.5 rounded-md bg-[#0B0D0F] text-[#20DDA0] border border-[rgba(244,247,246,0.1)]">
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
                            className={`px-2.5 py-1 rounded-lg text-[11px] font-mono transition-colors ${
                              active
                                ? "bg-[#20DDA0]/15 text-[#20DDA0] border border-[#20DDA0]/40"
                                : "bg-[#0B0D0F]/70 text-[#929B9D] border border-[rgba(244,247,246,0.08)] hover:text-[#F4F7F6]"
                            }`}
                          >
                            {quick.symbol}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="h-[340px] w-full rounded-xl overflow-hidden border border-[rgba(244,247,246,0.08)] bg-[#0B0D0F]">
                    <TradingViewCanvas symbol={activeSymbol} />
                  </div>
                </div>

                {/* Interactive Watchlist */}
                <div className="lg:col-span-4 spatial-glass-soft rounded-2xl p-4 sm:p-5 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <div>
                        <h3 className="text-sm font-semibold text-[#F4F7F6]">Watchlist</h3>
                        <p className="text-[11px] text-[#929B9D]">Click ticker to switch chart</p>
                      </div>
                      <Link
                        href="/trading"
                        className="text-[11px] font-semibold px-2.5 py-1 rounded-lg bg-[#35C9E8]/15 text-[#35C9E8] border border-[#35C9E8]/30 hover:bg-[#35C9E8]/25 transition-colors"
                      >
                        Trade
                      </Link>
                    </div>

                    <div className="space-y-2">
                      {watchlistItems.map((stock) => {
                        const full = `${stock.exchange}:${stock.symbol}`;
                        const isActive = activeSymbol === full;
                        return (
                          <button
                            key={stock.symbol}
                            type="button"
                            onClick={() => selectStock(stock.symbol, stock.exchange)}
                            className={`w-full text-left flex items-center justify-between px-3 py-2.5 rounded-xl border transition-colors ${
                              isActive
                                ? "bg-[#20DDA0]/12 border-[#20DDA0]/35"
                                : "bg-[#0B0D0F]/60 border-[rgba(244,247,246,0.07)] hover:bg-[#191F22]"
                            }`}
                          >
                            <div className="flex items-center gap-2.5 min-w-0">
                              <div className="h-8 w-8 rounded-lg bg-[#191F22] flex items-center justify-center text-[10px] font-mono font-bold text-[#F4F7F6] shrink-0">
                                {stock.symbol.slice(0, 2)}
                              </div>
                              <div className="min-w-0">
                                <p className="text-xs font-semibold text-[#F4F7F6]">{stock.symbol}</p>
                                <p className="text-[10px] text-[#929B9D] truncate">{stock.name}</p>
                              </div>
                            </div>

                            <div className="text-right shrink-0">
                              <p className="text-xs font-mono font-semibold text-[#F4F7F6]">
                                ${stock.price.toFixed(2)}
                              </p>
                              <p
                                className={`inline-flex items-center justify-end gap-0.5 text-[10px] font-mono ${
                                  stock.isUp ? "text-[#20DDA0]" : "text-[#F06464]"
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
            )}

            {/* TAB 2: Raw Financials */}
            {activeTab === "financials" && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                <div className="lg:col-span-7 min-w-0">
                  <PortfolioAreaChart liveEquity={equityMetrics.totalEquity} />
                </div>

                <div className="lg:col-span-5 min-w-0 spatial-glass-soft rounded-2xl p-5 space-y-3">
                  <div className="flex items-center justify-between gap-2 pb-3 border-b border-[rgba(244,247,246,0.08)]">
                    <div className="min-w-0">
                      <h3 className="text-sm font-semibold text-[#F4F7F6]">Holdings &amp; Cost Basis</h3>
                      <p className="text-[11px] text-[#929B9D]">Simulated portfolio allocation</p>
                    </div>
                    <Link href="/trading" className="text-xs text-[#35C9E8] hover:underline whitespace-nowrap shrink-0">
                      Open Ledger →
                    </Link>
                  </div>

                  <div className="space-y-2.5">
                    {financialRows.map((row) => (
                      <div
                        key={row.symbol}
                        className="p-3.5 rounded-xl bg-[#0B0D0F]/65 border border-[rgba(244,247,246,0.08)] flex items-center justify-between gap-3"
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-xs font-mono font-bold text-[#F4F7F6]">{row.symbol}</span>
                            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#191F22] text-[#929B9D] whitespace-nowrap shrink-0">
                              {row.shares} sh · {row.allocation}
                            </span>
                          </div>
                          <p className="text-[11px] text-[#929B9D] mt-1 font-mono whitespace-nowrap">
                            Avg {row.avgCost} · Val {row.marketVal}
                          </p>
                        </div>
                        <span
                          className={`text-xs font-mono font-semibold whitespace-nowrap shrink-0 ${
                            row.up ? "text-[#20DDA0]" : "text-[#F06464]"
                          }`}
                        >
                          {row.pnl}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* TAB 3: News and Sentiment */}
            {activeTab === "news" && (
              <div className="spatial-glass-soft rounded-2xl p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[rgba(244,247,246,0.08)]">
                  <div className="flex items-center gap-2">
                    <Bell className="h-4 w-4 text-[#35C9E8]" />
                    <div>
                      <h3 className="text-sm font-semibold text-[#F4F7F6]">
                        Signals, News &amp; Sentiment Stream
                      </h3>
                      <p className="text-[11px] text-[#929B9D]">
                        Tracking {activeSymbol} and active watchlist alerts
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1 bg-[#0B0D0F] rounded-xl p-1 border border-[rgba(244,247,246,0.08)]">
                    {(["all", "alerts", "swarm"] as const).map((tab) => (
                      <button
                        key={tab}
                        type="button"
                        onClick={() => setFeedFilter(tab)}
                        className={`px-3 py-1 rounded-lg text-xs font-medium capitalize transition-colors ${
                          feedFilter === tab
                            ? "bg-[#191F22] text-[#20DDA0]"
                            : "text-[#929B9D] hover:text-[#F4F7F6]"
                        }`}
                      >
                        {tab}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {visibleFeed.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-start justify-between gap-3 p-4 rounded-xl bg-[#0B0D0F]/65 border border-[rgba(244,247,246,0.08)] spatial-hover"
                    >
                      <div className="flex items-start gap-2.5 min-w-0">
                        <span
                          className={`mt-1.5 h-2 w-2 rounded-full shrink-0 ${
                            item.tone === "emerald" ? "bg-[#20DDA0]" : "bg-[#35C9E8]"
                          }`}
                        />
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-[#F4F7F6]">{item.title}</p>
                          <p className="text-xs text-[#929B9D] mt-0.5 leading-relaxed">{item.detail}</p>
                        </div>
                      </div>
                      <span className="text-[10px] font-mono text-[#929B9D] shrink-0">{item.time}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* TAB 4: Investment Report */}
            {activeTab === "report" && (
              <div className="spatial-glass-soft rounded-2xl p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[rgba(244,247,246,0.08)]">
                  <div>
                    <h3 className="text-sm font-semibold text-[#F4F7F6]">
                      Recent AI Investment Reports
                    </h3>
                    <p className="text-[11px] text-[#929B9D]">
                      Synthesized by the 8-agent LangGraph research swarm
                    </p>
                  </div>
                  <Link
                    href="/research"
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-[#20DDA0] hover:bg-[#3ee8b2] text-[#071913] transition-colors"
                  >
                    Launch Full AI Research →
                  </Link>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {reportsList.map((report) => (
                    <div
                      key={report.id}
                      className="flex flex-col justify-between gap-3 p-4 rounded-xl bg-[#0B0D0F]/65 border border-[rgba(244,247,246,0.08)] spatial-hover group"
                    >
                      <div className="flex items-center justify-between">
                        <div className="h-8 w-8 rounded-lg bg-[#191F22] flex items-center justify-center">
                          <FileText className="h-4 w-4 text-[#20DDA0]" />
                        </div>
                        <span
                          className={`text-[10px] font-mono uppercase tracking-wider px-2.5 py-0.5 rounded-full border ${RISK_CLASSES[report.risk]}`}
                        >
                          {report.risk} Risk
                        </span>
                      </div>
                      <Link href={`/research?symbol=${encodeURIComponent(report.symbol)}`} className="block">
                        <p className="text-xs font-semibold text-[#F4F7F6] group-hover:text-[#20DDA0] transition-colors">
                          {report.symbol} — {report.title}
                        </p>
                        <p className="text-[10px] text-[#929B9D] font-mono mt-1">{report.date}</p>
                      </Link>
                      {report.pdfUrl && (
                        <a
                          href={report.pdfUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[#35C9E8] hover:text-[#20DDA0] transition-colors pt-1 border-t border-[rgba(244,247,246,0.06)]"
                        >
                          <Download className="h-3.5 w-3.5" />
                          Download PDF Report
                        </a>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </section>

      {/* ─── INDEPENDENT RIGHT FLOATING PANEL ──────────────────────────── */}
      <SpatialRightPanel />
    </div>
  );
}
