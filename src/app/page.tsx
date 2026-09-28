"use client";

import { useEffect, useState, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { DollarSign, TrendingUp, Activity, FileText, ArrowUpRight, ArrowDownRight, Sparkles, Search } from "lucide-react";
import Link from "next/link";
import { AdvancedRealTimeChart } from "react-ts-tradingview-widgets";

// Animated counter hook
function useCounter(target: number, duration: number = 2000) {
  const [count, setCount] = useState(0);
  useEffect(() => {
    let start = 0;
    const step = target / (duration / 16);
    const timer = setInterval(() => {
      start += step;
      if (start >= target) { setCount(target); clearInterval(timer); }
      else { setCount(Math.floor(start * 100) / 100); }
    }, 16);
    return () => clearInterval(timer);
  }, [target, duration]);
  return count;
}

// Extended mock database for search auto-complete
const STOCK_DATABASE = [
  { symbol: "AAPL", exchange: "NASDAQ", name: "Apple Inc." },
  { symbol: "MSFT", exchange: "NASDAQ", name: "Microsoft Corporation" },
  { symbol: "TSLA", exchange: "NASDAQ", name: "Tesla Inc." },
  { symbol: "NVDA", exchange: "NASDAQ", name: "NVIDIA Corporation" },
  { symbol: "AMZN", exchange: "NASDAQ", name: "Amazon.com Inc." },
  { symbol: "GOOGL", exchange: "NASDAQ", name: "Alphabet Inc. (Google)" },
  { symbol: "META", exchange: "NASDAQ", name: "Meta Platforms Inc." },
  { symbol: "NFLX", exchange: "NASDAQ", name: "Netflix Inc." },
  { symbol: "AMD", exchange: "NASDAQ", name: "Advanced Micro Devices" },
  { symbol: "INTC", exchange: "NASDAQ", name: "Intel Corporation" },
  { symbol: "CRM", exchange: "NYSE", name: "Salesforce Inc." },
  { symbol: "UBER", exchange: "NYSE", name: "Uber Technologies" },
  { symbol: "PLTR", exchange: "NYSE", name: "Palantir Technologies" },
  { symbol: "COIN", exchange: "NASDAQ", name: "Coinbase Global" },
  { symbol: "SNOW", exchange: "NYSE", name: "Snowflake Inc." },
];

const WATCHLIST = [
  { symbol: "AAPL", exchange: "NASDAQ", name: "Apple Inc.", price: 150.25, change: +1.2, isUp: true },
  { symbol: "MSFT", exchange: "NASDAQ", name: "Microsoft", price: 410.12, change: +0.8, isUp: true },
  { symbol: "TSLA", exchange: "NASDAQ", name: "Tesla Inc.", price: 180.50, change: -2.4, isUp: false },
  { symbol: "NVDA", exchange: "NASDAQ", name: "NVIDIA", price: 950.00, change: +3.5, isUp: true },
  { symbol: "AMZN", exchange: "NASDAQ", name: "Amazon", price: 185.30, change: +1.1, isUp: true },
];

const RECENT_REPORTS = [
  { id: 1, symbol: "MSFT", date: "2026-09-12", title: "Q3 AI Infrastructure Dominance", risk: "Low" },
  { id: 2, symbol: "TSLA", date: "2026-09-11", title: "Margin Contraction & Headwinds", risk: "High" },
  { id: 3, symbol: "AAPL", date: "2026-09-10", title: "Vision Pro International Rollout", risk: "Medium" },
];

const containerVariants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.08 } },
};

const itemVariants = {
  hidden: { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.16, 1, 0.3, 1] } },
};

export default function Dashboard() {
  const portfolioValue = useCounter(105200.50);
  const cashAvailable = useCounter(15000.00);
  const totalPnL = useCounter(5200.50);
  
  // State to control which stock is showing on the chart (includes exchange e.g. "NASDAQ:MSFT")
  const [activeSymbol, setActiveSymbol] = useState("NASDAQ:MSFT");
  const [searchInput, setSearchInput] = useState("");
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setIsSearchFocused(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Filter stocks based on input (matching symbol OR name)
  const filteredStocks = STOCK_DATABASE.filter(stock => 
    stock.symbol.toLowerCase().includes(searchInput.toLowerCase()) ||
    stock.name.toLowerCase().includes(searchInput.toLowerCase())
  ).slice(0, 5); // Limit to 5 suggestions

  const handleSelectStock = (symbol: string, exchange: string) => {
    setActiveSymbol(`${exchange}:${symbol}`);
    setSearchInput("");
    setIsSearchFocused(false);
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchInput.trim()) {
      // If there's an exact match in our DB, use it. Otherwise assume NASDAQ as fallback
      const match = STOCK_DATABASE.find(s => s.symbol.toLowerCase() === searchInput.toLowerCase());
      if (match) {
        setActiveSymbol(`${match.exchange}:${match.symbol}`);
      } else {
        setActiveSymbol(`NASDAQ:${searchInput.trim().toUpperCase()}`);
      }
      setSearchInput("");
      setIsSearchFocused(false);
    }
  };

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="space-y-8 max-w-7xl mx-auto pb-12"
    >
      {/* Header */}
      <motion.div variants={itemVariants} className="flex items-end justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight text-white">
            Dashboard
          </h2>
          <p className="text-[#6b7280] mt-1">Welcome back. Here is your portfolio overview.</p>
        </div>
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-full glass text-[11px] text-[#00e5ff] uppercase tracking-wider font-medium">
          <Sparkles className="h-3 w-3" />
          Live Data
        </div>
      </motion.div>

      {/* Top Metrics */}
      <div className="grid gap-5 md:grid-cols-3">
        {[
          { title: "Portfolio Value", value: portfolioValue, prefix: "$", icon: DollarSign, color: "#00e5ff", subtitle: "Simulated Account" },
          { title: "Cash Available", value: cashAvailable, prefix: "$", icon: Activity, color: "#ffd700", subtitle: "Ready to deploy" },
          { title: "Total P&L", value: totalPnL, prefix: "+$", icon: TrendingUp, color: "#00ff88", subtitle: "+5.2% All time", isProfit: true },
        ].map((metric, i) => (
          <motion.div key={metric.title} variants={itemVariants}>
            <div className="group glass gradient-border rounded-xl p-5 hover:bg-[#1a1a2850] transition-all duration-500 cursor-default">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-medium text-[#6b7280] uppercase tracking-wider">{metric.title}</span>
                <div
                  className="h-8 w-8 rounded-lg flex items-center justify-center transition-all duration-300 group-hover:scale-110"
                  style={{ backgroundColor: `${metric.color}15` }}
                >
                  <metric.icon className="h-4 w-4" style={{ color: metric.color }} />
                </div>
              </div>
              <p className="text-2xl font-bold font-mono text-white tracking-tight" style={metric.isProfit ? { color: metric.color } : undefined}>
                {metric.prefix}{metric.value.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </p>
              <p className="text-xs mt-1" style={{ color: metric.isProfit ? metric.color : "#6b7280" }}>
                {metric.subtitle}
              </p>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Middle Row: Chart & Watchlist */}
      <div className="grid gap-5 lg:grid-cols-7">

        {/* Chart */}
        <motion.div variants={itemVariants} className="lg:col-span-4">
          <div className="glass gradient-border rounded-xl overflow-visible h-full flex flex-col relative z-10">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between px-5 py-4 border-b border-[#1e1e2e] gap-4">
              <div>
                <h3 className="text-sm font-semibold text-white">Market Overview</h3>
                <div className="flex items-center gap-2 mt-0.5">
                  <p className="text-[11px] text-[#6b7280] font-mono">{activeSymbol}</p>
                  <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-[#00ff8810] text-[#00ff88]">
                    <div className="h-1 w-1 rounded-full bg-[#00ff88] animate-pulse" />
                    <span className="text-[9px] font-mono font-medium uppercase tracking-wider">Live</span>
                  </div>
                </div>
              </div>
              
              {/* Intelligent Search Box */}
              <div className="relative w-full sm:w-64" ref={searchRef}>
                <form onSubmit={handleSearchSubmit}>
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Search className={`h-3.5 w-3.5 transition-colors ${isSearchFocused ? 'text-[#00e5ff]' : 'text-[#6b7280]'}`} />
                  </div>
                  <input
                    type="text"
                    value={searchInput}
                    onChange={(e) => {
                      setSearchInput(e.target.value);
                      setIsSearchFocused(true);
                    }}
                    onFocus={() => setIsSearchFocused(true)}
                    placeholder="Search by name or ticker..."
                    className="w-full bg-[#0a0a0f] border border-[#1e1e2e] text-white text-xs rounded-lg pl-9 pr-3 py-2.5 focus:outline-none focus:border-[#00e5ff] focus:ring-1 focus:ring-[#00e5ff] transition-all placeholder:text-[#6b7280]"
                  />
                </form>

                {/* Auto-complete Dropdown */}
                <AnimatePresence>
                  {isSearchFocused && searchInput.trim().length > 0 && (
                    <motion.div
                      initial={{ opacity: 0, y: -10, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -10, scale: 0.95 }}
                      transition={{ duration: 0.2 }}
                      className="absolute top-[calc(100%+8px)] left-0 w-full glass border border-[#1e1e2e] rounded-lg shadow-2xl overflow-hidden z-50"
                    >
                      {filteredStocks.length > 0 ? (
                        <div className="py-1">
                          {filteredStocks.map((stock) => (
                            <button
                              key={stock.symbol}
                              onClick={() => handleSelectStock(stock.symbol, stock.exchange)}
                              className="w-full text-left px-4 py-2.5 hover:bg-[#1a1a2e] transition-colors flex items-center justify-between group"
                            >
                              <span className="text-xs text-[#e8e8ed] group-hover:text-white truncate pr-4">{stock.name}</span>
                              <span className="text-[10px] font-mono text-[#00e5ff] bg-[#00e5ff10] px-1.5 py-0.5 rounded flex gap-1 items-center">
                                <span className="text-[#6b7280]">{stock.exchange}:</span>{stock.symbol}
                              </span>
                            </button>
                          ))}
                        </div>
                      ) : (
                        <div className="px-4 py-3 text-xs text-[#6b7280] text-center">
                          No local matches. Press Enter to search NASDAQ directly.
                        </div>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
            
            {/* Chart Container */}
            <div className="h-[400px] w-full flex-1">
              <AdvancedRealTimeChart
                key={activeSymbol}
                theme="dark"
                symbol={activeSymbol}
                autosize
                hide_side_toolbar={true}
                hide_top_toolbar={false}
              />
            </div>
          </div>
        </motion.div>

        {/* Watchlist */}
        <motion.div variants={itemVariants} className="lg:col-span-3">
          <div className="glass gradient-border rounded-xl h-full relative z-0">
            <div className="px-5 py-4 border-b border-[#1e1e2e]">
              <h3 className="text-sm font-semibold text-white">Watchlist</h3>
              <p className="text-[11px] text-[#6b7280] mt-0.5">Click a row to view chart</p>
            </div>
            <div className="p-3">
              {WATCHLIST.map((stock, index) => {
                const fullSymbol = `${stock.exchange}:${stock.symbol}`;
                const isActive = activeSymbol === fullSymbol;
                return (
                  <motion.div
                    key={stock.symbol}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.6 + index * 0.08, duration: 0.4, ease: "easeOut" }}
                    onClick={() => handleSelectStock(stock.symbol, stock.exchange)}
                    className={`flex items-center justify-between px-3 py-3 rounded-lg cursor-pointer transition-all duration-300 group ${
                      isActive ? "bg-[#00e5ff15] border border-[#00e5ff30]" : "hover:bg-[#1a1a2e50] border border-transparent"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className={`h-8 w-8 rounded-lg flex items-center justify-center text-[10px] font-bold font-mono transition-colors ${
                        isActive ? "bg-[#00e5ff30] text-[#00e5ff]" : "bg-[#1a1a2e] text-[#00e5ff] group-hover:bg-[#00e5ff15]"
                      }`}>
                        {stock.symbol.slice(0, 2)}
                      </div>
                      <div>
                        <p className={`text-sm font-medium ${isActive ? "text-[#00e5ff]" : "text-white"}`}>{stock.symbol}</p>
                        <p className="text-[11px] text-[#6b7280]">{stock.name}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className={`text-sm font-mono font-medium ${isActive ? "text-[#00e5ff]" : "text-white"}`}>
                        ${stock.price.toFixed(2)}
                      </p>
                      <div className={`flex items-center justify-end gap-0.5 text-[11px] font-mono font-medium ${stock.isUp ? "text-[#00ff88]" : "text-[#ff3366]"}`}>
                        {stock.isUp ? <ArrowUpRight className="h-3 w-3" /> : <ArrowDownRight className="h-3 w-3" />}
                        {stock.change > 0 ? "+" : ""}{stock.change}%
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </motion.div>
      </div>

      {/* Recent Reports */}
      <motion.div variants={itemVariants}>
        <div className="glass gradient-border rounded-xl relative z-0">
          <div className="px-5 py-4 border-b border-[#1e1e2e]">
            <h3 className="text-sm font-semibold text-white">Recent AI Research</h3>
            <p className="text-[11px] text-[#6b7280] mt-0.5">Generated by the LangGraph swarm</p>
          </div>
          <div className="p-3 space-y-1">
            {RECENT_REPORTS.map((report, index) => (
              <motion.div
                key={report.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.8 + index * 0.1, duration: 0.4 }}
              >
                <Link
                  href={`/research`}
                  className="flex items-center justify-between p-4 rounded-lg hover:bg-[#1a1a2e50] transition-all duration-300 group"
                >
                  <div className="flex items-center gap-4">
                    <div className="h-10 w-10 rounded-lg bg-[#00e5ff10] flex items-center justify-center group-hover:bg-[#00e5ff20] transition-colors">
                      <FileText className="h-5 w-5 text-[#00e5ff]" />
                    </div>
                    <div>
                      <h4 className="text-sm font-medium text-white group-hover:text-[#00e5ff] transition-colors">
                        {report.symbol} — {report.title}
                      </h4>
                      <p className="text-[11px] text-[#6b7280] mt-0.5">Generated on {report.date}</p>
                    </div>
                  </div>
                  <Badge
                    className={`text-[10px] font-mono uppercase tracking-wider border ${
                      report.risk === "Low"
                        ? "border-[#00ff88] text-[#00ff88] bg-[#00ff8810]"
                        : report.risk === "High"
                        ? "border-[#ff3366] text-[#ff3366] bg-[#ff336610]"
                        : "border-[#ffd700] text-[#ffd700] bg-[#ffd70010]"
                    } hover:bg-transparent`}
                  >
                    {report.risk} Risk
                  </Badge>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
