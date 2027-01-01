"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  AlertCircle,
  AlertTriangle,
  ArrowDownToLine,
  ArrowUpFromLine,
  CandlestickChart,
  CheckCircle2,
  Loader2,
  RotateCcw,
} from "lucide-react";
import PortfolioAreaChart from "@/components/spatial/PortfolioAreaChart";

// ─── Types ───────────────────────────────────────────────────────────────────
type OrderType = "BUY" | "SELL";
type Holding = {
  symbol: string;
  shares: number;
  avgPrice: number;
  currentPrice: number;
  totalValue: number;
  pnl: string;
  pnlPct: string;
  isPositive?: boolean;
};
type Transaction = {
  id: string;
  date: string;
  symbol: string;
  type: OrderType;
  shares: number;
  price: number;
  total: number;
};
type TradingStatePayload = {
  cash: number;
  holdingsValue: number;
  totalEquity: number;
  holdings: Holding[];
  transactions: Transaction[];
};

const WORKSPACE_TRADING_BASE = "/api/backend/v1/workspace/trading";

// ─── Component ───────────────────────────────────────────────────────────────
export default function PaperTrading() {
  const [orderType, setOrderType] = useState<OrderType>("BUY");
  const [symbol, setSymbol] = useState("");
  const [shares, setShares] = useState("");

  const [cash, setCash] = useState<number>(0);
  const [totalEquity, setTotalEquity] = useState<number>(0);
  const [holdings, setHoldings] = useState<Holding[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [isLoadingState, setIsLoadingState] = useState<boolean>(true);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [isResetting, setIsResetting] = useState<boolean>(false);

  const [quotedPrice, setQuotedPrice] = useState<number | null>(null);
  const [quoteSource, setQuoteSource] = useState<string | null>(null);
  const [isQuoting, setIsQuoting] = useState<boolean>(false);

  const [orderFeedback, setOrderFeedback] = useState<{
    kind: "success" | "error";
    text: string;
  } | null>(null);

  const applyTradingState = useCallback((data: TradingStatePayload) => {
    setCash(data.cash);
    setTotalEquity(data.totalEquity);
    setHoldings(data.holdings);
    setTransactions(data.transactions);
  }, []);

  const loadTradingState = useCallback(async () => {
    setIsLoadingState(true);
    try {
      const res = await fetch(`${WORKSPACE_TRADING_BASE}/state`, { cache: "no-store" });
      const json = await res.json();
      if (!res.ok || json.status !== "success") {
        throw new Error(json.message || "Failed to load trading state.");
      }
      applyTradingState(json.data);
    } catch (err) {
      setOrderFeedback({
        kind: "error",
        text: err instanceof Error ? err.message : "Unable to connect to trading API.",
      });
    } finally {
      setIsLoadingState(false);
    }
  }, [applyTradingState]);

  useEffect(() => {
    const param = new URLSearchParams(window.location.search).get("symbol");
    if (param && param.trim()) {
      setSymbol(param.trim().toUpperCase());
    }
    void loadTradingState();
  }, [loadTradingState]);

  // Debounced live quote lookup when typing a ticker symbol
  useEffect(() => {
    const clean = symbol.trim().toUpperCase();
    if (!clean) {
      setQuotedPrice(null);
      setQuoteSource(null);
      return;
    }

    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setIsQuoting(true);
      try {
        const res = await fetch(
          `${WORKSPACE_TRADING_BASE}/quote?symbol=${encodeURIComponent(clean)}`,
          { signal: controller.signal, cache: "no-store" }
        );
        const json = await res.json();
        if (res.ok && json.status === "success") {
          setQuotedPrice(json.data.price);
          setQuoteSource(json.data.source);
        }
      } catch (err) {
        if ((err as Error).name !== "AbortError") {
          setQuotedPrice(null);
        }
      } finally {
        setIsQuoting(false);
      }
    }, 380);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [symbol]);

  const qtyNum = Number(shares) || 0;
  const effectiveUnitPrice = quotedPrice ?? 0;
  const estimatedValue = (qtyNum * effectiveUnitPrice).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

  const handleSubmitOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanSymbol = symbol.trim().toUpperCase();
    if (!cleanSymbol || qtyNum <= 0 || isSubmitting) return;

    setIsSubmitting(true);
    setOrderFeedback(null);

    try {
      const res = await fetch(`${WORKSPACE_TRADING_BASE}/orders`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          symbol: cleanSymbol,
          side: orderType,
          shares: qtyNum,
        }),
      });
      const json = await res.json();
      if (!res.ok || json.status !== "success") {
        throw new Error(json.message || "Order rejected.");
      }

      const { order, state } = json.data;
      applyTradingState(state);
      setOrderFeedback({
        kind: "success",
        text: `Executed ${order.type} ${order.shares} ${order.symbol} @ $${Number(order.price).toFixed(2)} ($${Number(order.total).toLocaleString("en-US", { minimumFractionDigits: 2 })}).`,
      });
      setSymbol("");
      setShares("");
      setQuotedPrice(null);
    } catch (err) {
      setOrderFeedback({
        kind: "error",
        text: err instanceof Error ? err.message : "Failed to submit simulated order.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResetAccount = async () => {
    if (isResetting) return;
    setIsResetting(true);
    setOrderFeedback(null);
    try {
      const res = await fetch(`${WORKSPACE_TRADING_BASE}/reset`, { method: "POST" });
      const json = await res.json();
      if (!res.ok || json.status !== "success") {
        throw new Error(json.message || "Unable to reset account.");
      }
      applyTradingState(json.data);
      setOrderFeedback({
        kind: "success",
        text: "Paper account reset to baseline positions and cash.",
      });
    } catch (err) {
      setOrderFeedback({
        kind: "error",
        text: err instanceof Error ? err.message : "Failed to reset account.",
      });
    } finally {
      setIsResetting(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Header & Simulation Notice */}
      <div className="spatial-glass rounded-2xl p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#191F22] border border-[rgba(244,247,246,0.1)] text-[11px] font-medium text-[#35C9E8] mb-2">
            <CandlestickChart className="h-3 w-3" />
            Paper Execution Desk
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#F4F7F6]">
            Paper Trading
          </h2>
          <p className="text-xs sm:text-sm text-[#929B9D] mt-0.5">
            Execute simulated trades at live market quotes backed by persistent FastAPI state.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <div className="px-4 py-2.5 rounded-xl bg-[#191F22] border border-[rgba(244,247,246,0.1)]">
            <p className="text-[10px] uppercase tracking-wider text-[#929B9D]">Available Cash</p>
            <p className="text-sm font-mono font-bold text-[#20DDA0]">
              {isLoadingState ? "..." : `$${cash.toLocaleString("en-US", { minimumFractionDigits: 2 })}`}
            </p>
          </div>
          <div className="px-4 py-2.5 rounded-xl bg-[#191F22] border border-[rgba(244,247,246,0.1)]">
            <p className="text-[10px] uppercase tracking-wider text-[#929B9D]">Total Equity</p>
            <p className="text-sm font-mono font-bold text-[#F4F7F6]">
              {isLoadingState ? "..." : `$${totalEquity.toLocaleString("en-US", { minimumFractionDigits: 2 })}`}
            </p>
          </div>
          <div className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-[#191F22] border border-[#35C9E8]/30 text-[#35C9E8]">
            <AlertTriangle className="h-4 w-4 shrink-0" />
            <p className="text-[11px] font-medium tracking-wide">
              SIMULATED DESK
            </p>
          </div>
        </div>
      </div>

      {/* Row 1: Order Ticket (5 cols) + Portfolio Trajectory (7 cols) */}
      <div className="grid gap-5 lg:grid-cols-12 items-stretch">
        {/* Order Ticket */}
        <form
          onSubmit={handleSubmitOrder}
          className="lg:col-span-5 min-w-0 spatial-glass rounded-2xl p-5 space-y-4 flex flex-col justify-between"
        >
          <div className="pb-3 border-b border-[rgba(244,247,246,0.08)] flex items-start justify-between gap-2">
            <div>
              <h3 className="text-base font-semibold text-[#F4F7F6]">Order Ticket</h3>
              <p className="text-xs text-[#929B9D]">Submit a simulated market order.</p>
            </div>
            <button
              type="button"
              onClick={handleResetAccount}
              disabled={isResetting}
              title="Reset paper account to baseline"
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#191F22] border border-[rgba(244,247,246,0.1)] text-[11px] text-[#929B9D] hover:text-[#F4F7F6] transition-colors disabled:opacity-50"
            >
              <RotateCcw className={`h-3 w-3 ${isResetting ? "animate-spin" : ""}`} />
              Reset
            </button>
          </div>

          {/* Buy / Sell Toggle */}
          <div className="flex p-1 bg-[#0B0D0F] border border-[rgba(244,247,246,0.08)] rounded-xl">
            {(["BUY", "SELL"] as OrderType[]).map((type) => (
              <button
                key={type}
                type="button"
                onClick={() => setOrderType(type)}
                className={`flex-1 py-2 text-xs font-semibold rounded-lg transition-colors ${
                  orderType === type
                    ? type === "BUY"
                      ? "bg-[#20DDA0] text-[#071913]"
                      : "bg-[#F06464] text-[#F4F7F6]"
                    : "text-[#929B9D] hover:text-[#F4F7F6]"
                }`}
              >
                {type === "BUY" ? "Buy" : "Sell"}
              </button>
            ))}
          </div>

          {/* Inputs */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="text-xs font-medium text-[#929B9D]">Symbol</label>
              {isQuoting ? (
                <span className="text-[11px] font-mono text-[#35C9E8] inline-flex items-center gap-1">
                  <Loader2 className="h-3 w-3 animate-spin" /> quoting...
                </span>
              ) : quotedPrice !== null ? (
                <span className="text-[11px] font-mono text-[#20DDA0]">
                  Last: ${quotedPrice.toFixed(2)} {quoteSource === "fallback" ? "(ref)" : ""}
                </span>
              ) : null}
            </div>
            <input
              type="text"
              placeholder="e.g. NVDA"
              value={symbol}
              onChange={(e) => setSymbol(e.target.value.toUpperCase())}
              className="w-full rounded-xl bg-[#191F22] border border-[rgba(244,247,246,0.12)] px-4 py-2.5 text-sm font-mono text-[#F4F7F6] placeholder:text-[#929B9D]/60 focus:outline-none focus:border-[#20DDA0]"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-[#929B9D]">Quantity (Shares)</label>
            <input
              type="number"
              min={1}
              placeholder="0"
              value={shares}
              onChange={(e) => setShares(e.target.value)}
              className="w-full rounded-xl bg-[#191F22] border border-[rgba(244,247,246,0.12)] px-4 py-2.5 text-sm font-mono text-[#F4F7F6] placeholder:text-[#929B9D]/60 focus:outline-none focus:border-[#20DDA0]"
            />
          </div>

          {/* Estimated Cost */}
          <div className="pt-3 border-t border-[rgba(244,247,246,0.08)] flex justify-between items-center">
            <span className="text-xs text-[#929B9D]">Estimated Market Value</span>
            <span className="text-lg font-bold font-mono text-[#F4F7F6]">
              {quotedPrice !== null ? `$${estimatedValue}` : "--"}
            </span>
          </div>

          <button
            type="submit"
            disabled={!symbol.trim() || qtyNum <= 0 || isSubmitting}
            className={`w-full inline-flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-semibold transition-colors disabled:opacity-45 ${
              orderType === "BUY"
                ? "bg-[#20DDA0] hover:bg-[#3ee8b2] text-[#071913]"
                : "bg-[#F06464] hover:bg-[#f57c7c] text-[#F4F7F6]"
            }`}
          >
            {isSubmitting ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : orderType === "BUY" ? (
              <ArrowDownToLine className="w-4 h-4" />
            ) : (
              <ArrowUpFromLine className="w-4 h-4" />
            )}
            {isSubmitting ? "Executing Order..." : `Submit ${orderType} Order`}
          </button>

          {orderFeedback && (
            <div
              className={`flex items-start gap-2 px-3 py-2.5 rounded-xl text-xs border ${
                orderFeedback.kind === "success"
                  ? "bg-[#20DDA0]/15 border-[#20DDA0]/30 text-[#20DDA0]"
                  : "bg-[#F06464]/15 border-[#F06464]/30 text-[#F06464]"
              }`}
            >
              {orderFeedback.kind === "success" ? (
                <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
              ) : (
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
              )}
              <span>{orderFeedback.text}</span>
            </div>
          )}
        </form>

        {/* Row 1 Right: Recharts Portfolio Trajectory */}
        <div className="lg:col-span-7 min-w-0">
          <PortfolioAreaChart liveEquity={totalEquity > 0 ? totalEquity : undefined} />
        </div>
      </div>

      {/* Row 2: Full-Width Current Holdings */}
      <div id="holdings" className="min-w-0 spatial-glass rounded-2xl p-5 scroll-mt-6">
        <div className="mb-3 flex items-center justify-between gap-2">
          <div className="min-w-0">
            <h3 className="text-base font-semibold text-[#F4F7F6]">Current Holdings</h3>
            <p className="text-xs text-[#929B9D]">
              Live mark-to-market positions. Click any row to populate Order Ticket.
            </p>
          </div>
          {isLoadingState && (
            <Loader2 className="h-4 w-4 animate-spin text-[#20DDA0] shrink-0" />
          )}
        </div>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="border-[rgba(244,247,246,0.08)] hover:bg-transparent">
                <TableHead className="px-2 sm:px-4 text-[#929B9D]">Symbol</TableHead>
                <TableHead className="px-2 sm:px-4 text-right text-[#929B9D]">Qty</TableHead>
                <TableHead className="px-2 sm:px-4 text-right text-[#929B9D] hidden md:table-cell">Avg Price</TableHead>
                <TableHead className="px-2 sm:px-4 text-right text-[#929B9D] hidden sm:table-cell">Current</TableHead>
                <TableHead className="px-2 sm:px-4 text-right text-[#929B9D]">Value</TableHead>
                <TableHead className="px-2 sm:px-4 text-right text-[#929B9D]">P&amp;L</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {holdings.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center text-xs text-[#929B9D] py-6">
                    {isLoadingState ? "Loading positions..." : "No open positions."}
                  </TableCell>
                </TableRow>
              ) : (
                holdings.map((pos) => (
                  <TableRow
                    key={pos.symbol}
                    onClick={() => setSymbol(pos.symbol)}
                    className="cursor-pointer border-[rgba(244,247,246,0.06)] hover:bg-[#191F22]/70"
                  >
                    <TableCell className="px-2 sm:px-4 font-mono font-bold text-[#F4F7F6]">{pos.symbol}</TableCell>
                    <TableCell className="px-2 sm:px-4 text-right font-mono text-[#F4F7F6]/85">{pos.shares}</TableCell>
                    <TableCell className="px-2 sm:px-4 text-right font-mono text-[#929B9D] hidden md:table-cell">${pos.avgPrice.toFixed(2)}</TableCell>
                    <TableCell className="px-2 sm:px-4 text-right font-mono text-[#F4F7F6]/85 hidden sm:table-cell">${pos.currentPrice.toFixed(2)}</TableCell>
                    <TableCell className="px-2 sm:px-4 text-right font-mono font-semibold text-[#F4F7F6]">
                      <div>${pos.totalValue.toLocaleString("en-US", { minimumFractionDigits: 2 })}</div>
                      <div className="text-[10px] font-normal text-[#929B9D] sm:hidden">@ ${pos.currentPrice.toFixed(2)}</div>
                    </TableCell>
                    <TableCell
                      className={`px-2 sm:px-4 text-right font-mono font-semibold whitespace-nowrap ${
                        (pos.isPositive ?? pos.pnl.startsWith("+")) ? "text-[#20DDA0]" : "text-[#F06464]"
                      }`}
                    >
                      <div>{pos.pnl}</div>
                      <div className="text-[10px] opacity-75">({pos.pnlPct})</div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </div>

      {/* Row 3: Full-Width Transaction History */}
      <div className="min-w-0 spatial-glass rounded-2xl p-5">
        <div className="mb-3">
          <h3 className="text-base font-semibold text-[#F4F7F6]">Transaction History</h3>
          <p className="text-xs text-[#929B9D]">Persisted simulated execution ledger.</p>
        </div>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="border-[rgba(244,247,246,0.08)] hover:bg-transparent">
                <TableHead className="px-2 sm:px-4 text-[#929B9D] hidden sm:table-cell">Date</TableHead>
                <TableHead className="px-2 sm:px-4 text-[#929B9D]">Side</TableHead>
                <TableHead className="px-2 sm:px-4 text-[#929B9D]">Symbol</TableHead>
                <TableHead className="px-2 sm:px-4 text-right text-[#929B9D]">Qty</TableHead>
                <TableHead className="px-2 sm:px-4 text-right text-[#929B9D] hidden sm:table-cell">Price</TableHead>
                <TableHead className="px-2 sm:px-4 text-right text-[#929B9D]">Total</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {transactions.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center text-xs text-[#929B9D] py-6">
                    {isLoadingState ? "Loading order ledger..." : "No executed transactions yet."}
                  </TableCell>
                </TableRow>
              ) : (
                transactions.map((txn) => (
                  <TableRow key={txn.id} className="border-[rgba(244,247,246,0.06)] hover:bg-[#191F22]/70">
                    <TableCell className="px-2 sm:px-4 text-xs font-mono text-[#929B9D] hidden sm:table-cell">{txn.date}</TableCell>
                    <TableCell className="px-2 sm:px-4">
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-mono font-semibold ${
                          txn.type === "BUY"
                            ? "bg-[#20DDA0]/15 text-[#20DDA0] border border-[#20DDA0]/30"
                            : "bg-[#F06464]/15 text-[#F06464] border border-[#F06464]/30"
                        }`}
                      >
                        {txn.type}
                      </span>
                    </TableCell>
                    <TableCell className="px-2 sm:px-4 font-mono font-semibold text-[#F4F7F6]">
                      <div>{txn.symbol}</div>
                      <div className="text-[10px] text-[#929B9D] font-normal sm:hidden">{txn.date.slice(5)}</div>
                    </TableCell>
                    <TableCell className="px-2 sm:px-4 text-right font-mono text-[#F4F7F6]/85">{txn.shares}</TableCell>
                    <TableCell className="px-2 sm:px-4 text-right font-mono text-[#929B9D] hidden sm:table-cell">${txn.price.toFixed(2)}</TableCell>
                    <TableCell className="px-2 sm:px-4 text-right font-mono font-semibold text-[#F4F7F6] whitespace-nowrap">${txn.total.toLocaleString("en-US", { minimumFractionDigits: 2 })}</TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </div>
    </div>
  );
}
