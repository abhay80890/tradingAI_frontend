"use client";

import { useEffect, useState } from "react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";

type Timeframe = "1W" | "1M" | "3M" | "YTD";

type DataPoint = {
  label: string;
  portfolio: number;
  benchmark: number;
};

const SERIES_BY_RANGE: Record<Timeframe, DataPoint[]> = {
  "1W": [
    { label: "Mon", portfolio: 102400, benchmark: 101800 },
    { label: "Tue", portfolio: 103150, benchmark: 102100 },
    { label: "Wed", portfolio: 102890, benchmark: 101950 },
    { label: "Thu", portfolio: 104320, benchmark: 102600 },
    { label: "Fri", portfolio: 105200, benchmark: 103100 },
  ],
  "1M": [
    { label: "Wk 1", portfolio: 99800,  benchmark: 99500 },
    { label: "Wk 2", portfolio: 101400, benchmark: 100200 },
    { label: "Wk 3", portfolio: 100950, benchmark: 100450 },
    { label: "Wk 4", portfolio: 103600, benchmark: 101900 },
    { label: "Now",  portfolio: 105200, benchmark: 102800 },
  ],
  "3M": [
    { label: "Oct 1",  portfolio: 95200,  benchmark: 96000 },
    { label: "Oct 20", portfolio: 97900,  benchmark: 97400 },
    { label: "Nov 5",  portfolio: 99400,  benchmark: 98100 },
    { label: "Nov 20", portfolio: 102700, benchmark: 100600 },
    { label: "Dec 1",  portfolio: 105200, benchmark: 101900 },
  ],
  "YTD": [
    { label: "Q1",  portfolio: 88500,  benchmark: 90000 },
    { label: "Q2",  portfolio: 94200,  benchmark: 93800 },
    { label: "Q3",  portfolio: 99100,  benchmark: 96900 },
    { label: "Oct", portfolio: 101800, benchmark: 98500 },
    { label: "Dec", portfolio: 105200, benchmark: 100800 },
  ],
};

function GlassTooltip({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: Array<{ value: number; name: string; color: string }>;
  label?: string;
}) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-xl bg-[#121619]/95 backdrop-blur-xl border border-[rgba(244,247,246,0.12)] px-3.5 py-2.5 shadow-2xl">
      <p className="text-[11px] font-mono text-[#929B9D] mb-1.5">{label}</p>
      {payload.map((entry) => (
        <div key={entry.name} className="flex items-center justify-between gap-4 text-xs">
          <span className="flex items-center gap-1.5 text-[#929B9D]">
            <span
              className="h-2 w-2 rounded-full"
              style={{ backgroundColor: entry.color }}
            />
            {entry.name === "portfolio" ? "FinPilot" : "S&P 500"}
          </span>
          <span className="font-mono font-semibold text-[#F4F7F6]">
            ${entry.value.toLocaleString("en-US")}
          </span>
        </div>
      ))}
    </div>
  );
}

export default function PortfolioAreaChart({
  liveEquity,
}: {
  liveEquity?: number;
}) {
  const [range, setRange] = useState<Timeframe>("1M");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const baseSeries = SERIES_BY_RANGE[range];
  const latestPortfolio =
    typeof liveEquity === "number" && liveEquity > 0
      ? Math.round(liveEquity * 100) / 100
      : baseSeries[baseSeries.length - 1].portfolio;
  const data = baseSeries.map((pt, idx) =>
    idx === baseSeries.length - 1 ? { ...pt, portfolio: latestPortfolio } : pt
  );
  const startVal = data[0].portfolio;
  const endVal = data[data.length - 1].portfolio;
  const pctGain = (((endVal - startVal) / startVal) * 100).toFixed(2);

  return (
    <div className="spatial-glass-soft rounded-2xl p-5 flex flex-col justify-between h-full">
      {/* Header + Timeframe Controls */}
      <div className="flex flex-wrap items-start justify-between gap-3 mb-4">
        <div>
          <p className="text-[11px] uppercase tracking-[0.16em] text-[#929B9D] font-medium">
            Portfolio Trajectory
          </p>
          <div className="flex items-baseline gap-2.5 mt-1">
            <span className="text-2xl font-bold font-mono text-[#F4F7F6] tracking-tight">
              ${endVal.toLocaleString("en-US")}
            </span>
            <span className="text-xs font-mono font-semibold text-[#20DDA0] px-2 py-0.5 rounded-full bg-[#20DDA0]/15 border border-[#20DDA0]/30">
              +{pctGain}% ({range})
            </span>
          </div>
        </div>

        <div className="flex items-center gap-1 p-1 rounded-xl bg-[#0B0D0F] border border-[rgba(244,247,246,0.08)]">
          {(["1W", "1M", "3M", "YTD"] as Timeframe[]).map((tf) => {
            const active = range === tf;
            return (
              <button
                key={tf}
                type="button"
                onClick={() => setRange(tf)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-mono font-medium transition-colors ${
                  active
                    ? "bg-[#191F22] text-[#20DDA0]"
                    : "text-[#929B9D] hover:text-[#F4F7F6]"
                }`}
              >
                {tf}
              </button>
            );
          })}
        </div>
      </div>

      {/* Recharts Area Curve */}
      <div className="h-[190px] w-full">
        {mounted ? (
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data} margin={{ top: 6, right: 6, left: -18, bottom: 0 }}>
              <defs>
                <linearGradient id="terminalEmeraldFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#20DDA0" stopOpacity={0.28} />
                  <stop offset="100%" stopColor="#20DDA0" stopOpacity={0.0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(244,247,246,0.06)" vertical={false} />
              <XAxis
                dataKey="label"
                axisLine={false}
                tickLine={false}
                tick={{ fill: "#929B9D", fontSize: 11, fontFamily: "IBM Plex Mono" }}
              />
              <YAxis
                domain={["auto", "auto"]}
                axisLine={false}
                tickLine={false}
                tickFormatter={(v) => `$${Math.round(v / 1000)}k`}
                tick={{ fill: "#929B9D", fontSize: 10, fontFamily: "IBM Plex Mono" }}
              />
              <Tooltip content={<GlassTooltip />} />
              <Area
                type="monotone"
                dataKey="benchmark"
                stroke="#35C9E8"
                strokeWidth={1.6}
                strokeDasharray="4 4"
                fill="none"
              />
              <Area
                type="monotone"
                dataKey="portfolio"
                stroke="#20DDA0"
                strokeWidth={2.2}
                fill="url(#terminalEmeraldFill)"
              />
            </AreaChart>
          </ResponsiveContainer>
        ) : (
          <div className="h-full w-full rounded-xl bg-[#0B0D0F]/60 animate-pulse" />
        )}
      </div>

      {/* Legend */}
      <div className="flex items-center justify-between pt-3 mt-2 border-t border-[rgba(244,247,246,0.08)] text-[11px] text-[#929B9D]">
        <div className="flex items-center gap-4">
          <span className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-[#20DDA0]" />
            FinPilot Simulated
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-0.5 w-3 bg-[#35C9E8]" />
            S&amp;P 500 Benchmark
          </span>
        </div>
        <span className="font-mono text-[#F4F7F6]">
          Alpha +{((endVal - data[data.length - 1].benchmark) / 1000).toFixed(1)}k
        </span>
      </div>
    </div>
  );
}
