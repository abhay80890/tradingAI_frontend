"use client";

import { useState } from "react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { AlertTriangle, ArrowDownToLine, ArrowUpFromLine, CheckCircle2, CandlestickChart } from "lucide-react";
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

// ─── Static Data (Preserved) ─────────────────────────────────────────────────
const INITIAL_HOLDINGS: Holding[] = [
  { symbol: "AAPL", shares: 50, avgPrice: 145.20, currentPrice: 150.25, totalValue: 7512.50,  pnl: "+$252.50", pnlPct: "+3.4%" },
  { symbol: "MSFT", shares: 25, avgPrice: 400.00, currentPrice: 410.12, totalValue: 10253.00, pnl: "+$253.00", pnlPct: "+2.5%" },
  { symbol: "TSLA", shares: 10, avgPrice: 200.00, currentPrice: 180.50, totalValue: 1805.00,  pnl: "-$195.00", pnlPct: "-9.7%" },
];

const INITIAL_TRANSACTIONS: Transaction[] = [
  { id: "TXN-001", date: "2026-09-10 14:30", symbol: "AAPL", type: "BUY", shares: 50, price: 145.20, total: 7260.00 },
  { id: "TXN-002", date: "2026-09-11 09:15", symbol: "MSFT", type: "BUY", shares: 25, price: 400.00, total: 10000.00 },
  { id: "TXN-003", date: "2026-09-11 11:45", symbol: "TSLA", type: "BUY", shares: 10, price: 200.00, total: 2000.00 },
];

// ─── Component ───────────────────────────────────────────────────────────────
export default function PaperTrading() {
  const [orderType, setOrderType]       = useState<OrderType>("BUY");
  const [symbol, setSymbol]             = useState("");
  const [shares, setShares]             = useState("");
  const [transactions, setTransactions] = useState<Transaction[]>(INITIAL_TRANSACTIONS);
  const [orderFeedback, setOrderFeedback] = useState<string | null>(null);

  const unitPrice = 150;
  const qtyNum = Number(shares) || 0;
  const estimatedValue = (qtyNum * unitPrice).toFixed(2);

  const handleSubmitOrder = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanSymbol = symbol.trim().toUpperCase();
    if (!cleanSymbol || qtyNum <= 0) return;

    const now = new Date();
    const stamp = `${now.toISOString().slice(0, 10)} ${now.toTimeString().slice(0, 5)}`;
    const newTxn: Transaction = {
      id: `TXN-${String(transactions.length + 1).padStart(3, "0")}`,
      date: stamp,
      symbol: cleanSymbol,
      type: orderType,
      shares: qtyNum,
      price: unitPrice,
      total: qtyNum * unitPrice,
    };

    setTransactions((prev) => [newTxn, ...prev]);
    setOrderFeedback(`Simulated ${orderType} order for ${qtyNum} ${cleanSymbol} recorded.`);
    setSymbol("");
    setShares("");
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
            Execute simulated trades and monitor strategy allocation in real time.
          </p>
        </div>

        <div className="flex items-center gap-2.5 px-4 py-3 rounded-xl bg-[#191F22] border border-[#35C9E8]/30 text-[#35C9E8] shrink-0">
          <AlertTriangle className="h-4 w-4 shrink-0" />
          <p className="text-xs font-medium tracking-wide">
            SIMULATED TRADING ENVIRONMENT — NO REAL MONEY IS INVOLVED.
          </p>
        </div>
      </div>

      {/* Main Split: Order Ticket (4 cols) + Chart & Tables (8 cols) */}
      <div className="grid gap-5 lg:grid-cols-12 items-start">
        {/* Order Ticket */}
        <form
          onSubmit={handleSubmitOrder}
          className="lg:col-span-4 spatial-glass rounded-2xl p-5 space-y-4 lg:sticky lg:top-5"
        >
          <div className="pb-3 border-b border-[rgba(244,247,246,0.08)]">
            <h3 className="text-base font-semibold text-[#F4F7F6]">Order Ticket</h3>
            <p className="text-xs text-[#929B9D]">Submit a simulated market order.</p>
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
          {[
            {
              label: "Symbol",
              value: symbol,
              onChange: (v: string) => setSymbol(v.toUpperCase()),
              type: "text",
              placeholder: "e.g. AAPL",
            },
            {
              label: "Quantity (Shares)",
              value: shares,
              onChange: (v: string) => setShares(v),
              type: "number",
              placeholder: "0",
            },
          ].map((field) => (
            <div key={field.label} className="space-y-1.5">
              <label className="text-xs font-medium text-[#929B9D]">{field.label}</label>
              <input
                type={field.type}
                min={field.type === "number" ? 1 : undefined}
                placeholder={field.placeholder}
                value={field.value}
                onChange={(e) => field.onChange(e.target.value)}
                className="w-full rounded-xl bg-[#191F22] border border-[rgba(244,247,246,0.12)] px-4 py-2.5 text-sm font-mono text-[#F4F7F6] placeholder:text-[#929B9D]/60 focus:outline-none focus:border-[#20DDA0]"
              />
            </div>
          ))}

          {/* Estimated Cost */}
          <div className="pt-3 border-t border-[rgba(244,247,246,0.08)] flex justify-between items-center">
            <span className="text-xs text-[#929B9D]">Estimated Value</span>
            <span className="text-lg font-bold font-mono text-[#F4F7F6]">${estimatedValue}</span>
          </div>

          <button
            type="submit"
            disabled={!symbol.trim() || qtyNum <= 0}
            className={`w-full inline-flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-semibold transition-colors disabled:opacity-45 ${
              orderType === "BUY"
                ? "bg-[#20DDA0] hover:bg-[#3ee8b2] text-[#071913]"
                : "bg-[#F06464] hover:bg-[#f57c7c] text-[#F4F7F6]"
            }`}
          >
            {orderType === "BUY" ? (
              <ArrowDownToLine className="w-4 h-4" />
            ) : (
              <ArrowUpFromLine className="w-4 h-4" />
            )}
            Submit {orderType} Order
          </button>

          {orderFeedback && (
            <div className="flex items-center gap-2 px-3 py-2.5 rounded-xl bg-[#20DDA0]/15 border border-[#20DDA0]/30 text-xs text-[#20DDA0]">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>{orderFeedback}</span>
            </div>
          )}
        </form>

        {/* Right Column: Recharts + Holdings + History */}
        <div className="lg:col-span-8 space-y-5">
          <PortfolioAreaChart />

          {/* Current Holdings */}
          <div id="holdings" className="spatial-glass rounded-2xl p-5 overflow-x-auto scroll-mt-6">
            <div className="mb-3">
              <h3 className="text-base font-semibold text-[#F4F7F6]">Current Holdings</h3>
              <p className="text-xs text-[#929B9D]">Your simulated portfolio positions.</p>
            </div>
            <Table>
              <TableHeader>
                <TableRow className="border-[rgba(244,247,246,0.08)] hover:bg-transparent">
                  <TableHead className="text-[#929B9D]">Symbol</TableHead>
                  <TableHead className="text-right text-[#929B9D]">Shares</TableHead>
                  <TableHead className="text-right text-[#929B9D]">Avg Price</TableHead>
                  <TableHead className="text-right text-[#929B9D]">Current</TableHead>
                  <TableHead className="text-right text-[#929B9D]">Total Value</TableHead>
                  <TableHead className="text-right text-[#929B9D]">Total P&amp;L</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {INITIAL_HOLDINGS.map((pos) => (
                  <TableRow key={pos.symbol} className="border-[rgba(244,247,246,0.06)] hover:bg-[#191F22]/70">
                    <TableCell className="font-mono font-bold text-[#F4F7F6]">{pos.symbol}</TableCell>
                    <TableCell className="text-right font-mono text-[#F4F7F6]/85">{pos.shares}</TableCell>
                    <TableCell className="text-right font-mono text-[#929B9D]">${pos.avgPrice.toFixed(2)}</TableCell>
                    <TableCell className="text-right font-mono text-[#F4F7F6]/85">${pos.currentPrice.toFixed(2)}</TableCell>
                    <TableCell className="text-right font-mono font-semibold text-[#F4F7F6]">${pos.totalValue.toFixed(2)}</TableCell>
                    <TableCell
                      className={`text-right font-mono font-semibold ${
                        pos.pnl.startsWith("+") ? "text-[#20DDA0]" : "text-[#F06464]"
                      }`}
                    >
                      {pos.pnl} <span className="text-[11px] opacity-75">({pos.pnlPct})</span>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          {/* Transaction History */}
          <div className="spatial-glass rounded-2xl p-5 overflow-x-auto">
            <div className="mb-3">
              <h3 className="text-base font-semibold text-[#F4F7F6]">Transaction History</h3>
              <p className="text-xs text-[#929B9D]">Simulated execution ledger.</p>
            </div>
            <Table>
              <TableHeader>
                <TableRow className="border-[rgba(244,247,246,0.08)] hover:bg-transparent">
                  <TableHead className="text-[#929B9D]">Date</TableHead>
                  <TableHead className="text-[#929B9D]">Action</TableHead>
                  <TableHead className="text-[#929B9D]">Symbol</TableHead>
                  <TableHead className="text-right text-[#929B9D]">Shares</TableHead>
                  <TableHead className="text-right text-[#929B9D]">Price</TableHead>
                  <TableHead className="text-right text-[#929B9D]">Total</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {transactions.map((txn) => (
                  <TableRow key={txn.id} className="border-[rgba(244,247,246,0.06)] hover:bg-[#191F22]/70">
                    <TableCell className="text-xs font-mono text-[#929B9D]">{txn.date}</TableCell>
                    <TableCell>
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-mono font-semibold ${
                          txn.type === "BUY"
                            ? "bg-[#20DDA0]/15 text-[#20DDA0] border border-[#20DDA0]/30"
                            : "bg-[#F06464]/15 text-[#F06464] border border-[#F06464]/30"
                        }`}
                      >
                        {txn.type}
                      </span>
                    </TableCell>
                    <TableCell className="font-mono font-semibold text-[#F4F7F6]">{txn.symbol}</TableCell>
                    <TableCell className="text-right font-mono text-[#F4F7F6]/85">{txn.shares}</TableCell>
                    <TableCell className="text-right font-mono text-[#929B9D]">${txn.price.toFixed(2)}</TableCell>
                    <TableCell className="text-right font-mono font-semibold text-[#F4F7F6]">${txn.total.toFixed(2)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </div>
      </div>
    </div>
  );
}
