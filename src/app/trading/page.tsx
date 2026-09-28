"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { AlertTriangle, ArrowDownToLine, ArrowUpFromLine, DollarSign } from "lucide-react";

// Mock Data
const HOLDINGS = [
  { symbol: "AAPL", shares: 50, avgPrice: 145.20, currentPrice: 150.25, totalValue: 7512.50, pnl: "+$252.50", pnlPct: "+3.4%" },
  { symbol: "MSFT", shares: 25, avgPrice: 400.00, currentPrice: 410.12, totalValue: 10253.00, pnl: "+$253.00", pnlPct: "+2.5%" },
  { symbol: "TSLA", shares: 10, avgPrice: 200.00, currentPrice: 180.50, totalValue: 1805.00, pnl: "-$195.00", pnlPct: "-9.7%" },
];

const TRANSACTIONS = [
  { id: "TXN-001", date: "2026-09-10 14:30", symbol: "AAPL", type: "BUY", shares: 50, price: 145.20, total: 7260.00 },
  { id: "TXN-002", date: "2026-09-11 09:15", symbol: "MSFT", type: "BUY", shares: 25, price: 400.00, total: 10000.00 },
  { id: "TXN-003", date: "2026-09-11 11:45", symbol: "TSLA", type: "BUY", shares: 10, price: 200.00, total: 2000.00 },
];

export default function PaperTrading() {
  const [orderType, setOrderType] = useState<"BUY" | "SELL">("BUY");
  const [symbol, setSymbol] = useState("");
  const [shares, setShares] = useState("");

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      
      {/* Header */}
      <div>
        <h2 className="text-3xl font-bold tracking-tight text-gray-900 dark:text-white">Paper Trading</h2>
        <p className="text-gray-500 dark:text-gray-400">Execute simulated trades to test your AI strategies.</p>
      </div>

      {/* Warning Banner */}
      <div className="flex items-center gap-3 p-4 bg-yellow-50 dark:bg-yellow-900/30 border border-yellow-200 dark:border-yellow-700 rounded-lg text-yellow-800 dark:text-yellow-400">
        <AlertTriangle className="h-5 w-5 flex-shrink-0" />
        <p className="text-sm font-medium">SIMULATED TRADING ENVIRONMENT — NO REAL MONEY IS INVOLVED.</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        
        {/* Left Column: Order Ticket */}
        <div className="lg:col-span-1">
          <Card>
            <CardHeader>
              <CardTitle>Order Ticket</CardTitle>
              <CardDescription>Submit a simulated market order.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              
              {/* Buy / Sell Toggle */}
              <div className="flex p-1 bg-gray-100 dark:bg-zinc-800 rounded-lg">
                <button
                  onClick={() => setOrderType("BUY")}
                  className={`flex-1 py-2 text-sm font-medium rounded-md transition-all ${
                    orderType === "BUY" ? "bg-white dark:bg-zinc-700 shadow-sm text-gray-900 dark:text-white" : "text-gray-500 hover:text-gray-900 dark:hover:text-white"
                  }`}
                >
                  Buy
                </button>
                <button
                  onClick={() => setOrderType("SELL")}
                  className={`flex-1 py-2 text-sm font-medium rounded-md transition-all ${
                    orderType === "SELL" ? "bg-white dark:bg-zinc-700 shadow-sm text-gray-900 dark:text-white" : "text-gray-500 hover:text-gray-900 dark:hover:text-white"
                  }`}
                >
                  Sell
                </button>
              </div>

              {/* Symbol Input */}
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Symbol</label>
                <Input 
                  placeholder="e.g. AAPL" 
                  value={symbol}
                  onChange={(e) => setSymbol(e.target.value.toUpperCase())}
                  className="uppercase bg-white dark:bg-zinc-950" 
                />
              </div>

              {/* Shares Input */}
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Quantity (Shares)</label>
                <Input 
                  type="number" 
                  placeholder="0" 
                  value={shares}
                  onChange={(e) => setShares(e.target.value)}
                  className="bg-white dark:bg-zinc-950" 
                />
              </div>

              {/* Estimated Cost */}
              <div className="pt-4 border-t border-gray-200 dark:border-zinc-800 flex justify-between items-center">
                <span className="text-sm text-gray-500 dark:text-gray-400">Estimated Value</span>
                <span className="text-lg font-bold text-gray-900 dark:text-white">
                  ${(Number(shares) * 150.00).toFixed(2)} {/* Mock math for UI */}
                </span>
              </div>
            </CardContent>
            
            <CardFooter>
              <Button className={`w-full text-white ${
                orderType === "BUY" ? "bg-green-600 hover:bg-green-700" : "bg-red-600 hover:bg-red-700"
              }`}>
                {orderType === "BUY" ? <ArrowDownToLine className="w-4 h-4 mr-2" /> : <ArrowUpFromLine className="w-4 h-4 mr-2" />}
                Submit {orderType} Order
              </Button>
            </CardFooter>
          </Card>
        </div>

        {/* Right Column: Holdings Table */}
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Current Holdings</CardTitle>
              <CardDescription>Your simulated portfolio positions.</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Symbol</TableHead>
                    <TableHead className="text-right">Shares</TableHead>
                    <TableHead className="text-right">Avg Price</TableHead>
                    <TableHead className="text-right">Current</TableHead>
                    <TableHead className="text-right">Total Value</TableHead>
                    <TableHead className="text-right">Total P&L</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {HOLDINGS.map((position) => {
                    const isProfit = position.pnl.startsWith("+");
                    return (
                      <TableRow key={position.symbol}>
                        <TableCell className="font-bold">{position.symbol}</TableCell>
                        <TableCell className="text-right">{position.shares}</TableCell>
                        <TableCell className="text-right">${position.avgPrice.toFixed(2)}</TableCell>
                        <TableCell className="text-right">${position.currentPrice.toFixed(2)}</TableCell>
                        <TableCell className="text-right font-medium">${position.totalValue.toFixed(2)}</TableCell>
                        <TableCell className={`text-right font-medium ${isProfit ? "text-green-600 dark:text-green-400" : "text-red-600 dark:text-red-400"}`}>
                          {position.pnl} <span className="text-xs opacity-75">({position.pnlPct})</span>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          {/* Ledger */}
          <Card>
            <CardHeader>
              <CardTitle>Transaction History</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Date</TableHead>
                    <TableHead>Action</TableHead>
                    <TableHead>Symbol</TableHead>
                    <TableHead className="text-right">Shares</TableHead>
                    <TableHead className="text-right">Price</TableHead>
                    <TableHead className="text-right">Total</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {TRANSACTIONS.map((txn) => (
                    <TableRow key={txn.id}>
                      <TableCell className="text-gray-500">{txn.date}</TableCell>
                      <TableCell>
                        <Badge className={txn.type === "BUY" ? "bg-green-100 text-green-700 hover:bg-green-100 dark:bg-green-900/30 dark:text-green-400 border-none" : "bg-red-100 text-red-700 hover:bg-red-100 dark:bg-red-900/30 dark:text-red-400 border-none"}>
                          {txn.type}
                        </Badge>
                      </TableCell>
                      <TableCell className="font-medium">{txn.symbol}</TableCell>
                      <TableCell className="text-right">{txn.shares}</TableCell>
                      <TableCell className="text-right">${txn.price.toFixed(2)}</TableCell>
                      <TableCell className="text-right font-medium">${txn.total.toFixed(2)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>

      </div>
    </div>
  );
}
