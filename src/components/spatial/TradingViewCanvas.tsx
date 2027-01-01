"use client";

import { memo, useEffect, useState } from "react";
import {
  ResponsiveContainer,
  ComposedChart,
  Area,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";
import { Loader2, TrendingUp, TrendingDown } from "lucide-react";

type TradingViewCanvasProps = {
  symbol: string;
};

type CandlePoint = {
  date: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
};

type PeriodOption = {
  label: string;
  value: "5d" | "1mo" | "3mo" | "1y";
};

const PERIODS: PeriodOption[] = [
  { label: "1W", value: "5d" },
  { label: "1M", value: "1mo" },
  { label: "3M", value: "3mo" },
  { label: "1Y", value: "1y" },
];

function CandleTooltip({
  active,
  payload,
}: {
  active?: boolean;
  payload?: Array<{ payload: CandlePoint }>;
}) {
  if (!active || !payload?.length) return null;
  const bar = payload[0].payload;
  return (
    <div className="rounded-xl bg-[#121619]/95 border border-[rgba(244,247,246,0.14)] px-3 py-2 text-[11px] font-mono shadow-xl space-y-0.5">
      <p className="text-[#929B9D] font-semibold">{bar.date}</p>
      <p className="text-[#F4F7F6]">Close: ${bar.close.toFixed(2)}</p>
      <p className="text-[#929B9D]">
        H ${bar.high.toFixed(2)} · L ${bar.low.toFixed(2)}
      </p>
      <p className="text-[#35C9E8]">Vol {(bar.volume / 1_000_000).toFixed(2)}M</p>
    </div>
  );
}

function TradingViewCanvasInner({ symbol }: TradingViewCanvasProps) {
  const ticker = symbol.includes(":") ? symbol.split(":")[1] : symbol;
  const [period, setPeriod] = useState<PeriodOption["value"]>("3mo");
  const [candles, setCandles] = useState<CandlePoint[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    let cancelled = false;
    setIsLoading(true);

    fetch(
      `/api/backend/v1/workspace/trading/candles?symbol=${encodeURIComponent(ticker)}&period=${period}`,
      { cache: "no-store" }
    )
      .then((res) => res.json())
      .then((json) => {
        if (!cancelled && json?.status === "success" && Array.isArray(json.data?.candles)) {
          setCandles(json.data.candles);
        }
      })
      .catch(() => {
        // Retain prior bars if request fails temporarily
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [ticker, period]);

  const firstClose = candles[0]?.close ?? 0;
  const lastClose = candles[candles.length - 1]?.close ?? 0;
  const pctChange = firstClose > 0 ? ((lastClose - firstClose) / firstClose) * 100 : 0;
  const isUp = pctChange >= 0;
  const strokeColor = isUp ? "#20DDA0" : "#F06464";
  const periodHigh = candles.length ? Math.max(...candles.map((c) => c.high)) : 0;
  const periodLow = candles.length ? Math.min(...candles.map((c) => c.low)) : 0;

  return (
    <div className="h-[340px] w-full flex flex-col justify-between bg-[#0B0D0F] p-3.5 sm:p-4">
      {/* Live Market Header Strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-[rgba(244,247,246,0.08)]">
        <div className="flex items-center gap-3 flex-wrap">
          <div>
            <span className="text-lg sm:text-xl font-bold font-mono text-[#F4F7F6]">
              {lastClose > 0 ? `$${lastClose.toFixed(2)}` : "—"}
            </span>
            <span
              className={`ml-2 inline-flex items-center gap-1 text-xs font-mono font-semibold ${
                isUp ? "text-[#20DDA0]" : "text-[#F06464]"
              }`}
            >
              {isUp ? <TrendingUp className="h-3.5 w-3.5" /> : <TrendingDown className="h-3.5 w-3.5" />}
              {isUp ? "+" : ""}
              {pctChange.toFixed(2)}%
            </span>
          </div>
          {periodHigh > 0 && (
            <span className="text-[11px] font-mono text-[#929B9D] hidden sm:inline">
              Range ${periodLow.toFixed(2)} – ${periodHigh.toFixed(2)}
            </span>
          )}
        </div>

        <div className="flex items-center gap-1 p-1 rounded-xl bg-[#121619] border border-[rgba(244,247,246,0.08)]">
          {PERIODS.map((p) => (
            <button
              key={p.value}
              type="button"
              onClick={() => setPeriod(p.value)}
              className={`px-2 py-0.5 rounded-lg text-[11px] font-mono font-medium transition-colors ${
                period === p.value
                  ? "bg-[#191F22] text-[#20DDA0]"
                  : "text-[#929B9D] hover:text-[#F4F7F6]"
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      {/* Price Action & Volume Canvas */}
      <div className="relative flex-1 w-full pt-2 min-h-0">
        {isLoading && candles.length === 0 ? (
          <div className="h-full w-full flex items-center justify-center gap-2 text-xs text-[#929B9D]">
            <Loader2 className="h-4 w-4 animate-spin text-[#20DDA0]" />
            Loading {ticker} live bars...
          </div>
        ) : mounted ? (
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={candles} margin={{ top: 8, right: 6, left: -16, bottom: 0 }}>
              <defs>
                <linearGradient id="marketCanvasFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={strokeColor} stopOpacity={0.28} />
                  <stop offset="100%" stopColor={strokeColor} stopOpacity={0.0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(244,247,246,0.05)" vertical={false} />
              <XAxis
                dataKey="date"
                axisLine={false}
                tickLine={false}
                minTickGap={24}
                tick={{ fill: "#929B9D", fontSize: 10, fontFamily: "IBM Plex Mono" }}
              />
              <YAxis
                yAxisId="price"
                domain={["auto", "auto"]}
                axisLine={false}
                tickLine={false}
                tickFormatter={(v) => `$${Number(v).toFixed(0)}`}
                tick={{ fill: "#929B9D", fontSize: 10, fontFamily: "IBM Plex Mono" }}
              />
              <YAxis yAxisId="vol" orientation="right" hide domain={[0, "dataMax * 4"]} />
              <Tooltip content={<CandleTooltip />} />
              <Bar yAxisId="vol" dataKey="volume" fill="#35C9E8" fillOpacity={0.16} radius={[2, 2, 0, 0]} />
              <Area
                yAxisId="price"
                type="monotone"
                dataKey="close"
                stroke={strokeColor}
                strokeWidth={2}
                fill="url(#marketCanvasFill)"
              />
            </ComposedChart>
          </ResponsiveContainer>
        ) : null}
      </div>
    </div>
  );
}

const TradingViewCanvas = memo(TradingViewCanvasInner);
export default TradingViewCanvas;
