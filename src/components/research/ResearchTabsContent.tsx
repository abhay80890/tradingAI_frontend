"use client";

import Link from "next/link";
import ReactMarkdown from "react-markdown";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";
import {
  Bot,
  FileDown,
  ExternalLink,
  ShieldAlert,
  TrendingUp,
  Newspaper,
  FileText,
  BarChart3,
  Briefcase,
  Loader2,
} from "lucide-react";
import { TabsContent } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import TradingViewCanvas from "@/components/spatial/TradingViewCanvas";

// ─── Shared Payload Types (matches backend/agents/schemas.py) ───────────────
export type MarketData = {
  symbol?: string;
  company_name?: string;
  industry?: string;
  description?: string;
  current_price?: number;
  change_percent?: string;
  day_high?: number;
  day_low?: number;
  volume?: number;
  market_cap?: number;
  pe_ratio?: number;
  fifty_two_week_high?: number;
  fifty_two_week_low?: number;
};

export type FinancialMetrics = {
  symbol?: string;
  fiscal_date_ending?: string;
  total_revenue?: number;
  gross_profit?: number;
  net_income?: number;
  total_assets?: number;
  total_liabilities?: number;
  total_debt?: number;
  shareholder_equity?: number;
  ratios?: {
    gross_margin?: number;
    net_margin?: number;
    roe?: number;
    debt_to_equity?: number;
  };
};

export type TechnicalSignals = {
  symbol?: string;
  rsi_14?: number;
  rsi_signal?: string;
  sma_20?: number;
  sma_50?: number;
  trend_signal?: string;
  macd?: number;
  macd_signal?: number;
  macd_crossover?: string;
};

export type NewsSentiment = {
  symbol?: string;
  average_score?: number;
  sentiment_label?: string;
  article_count?: number;
  top_articles?: Array<{ title: string; url: string; score: number }>;
};

export type RiskScore = {
  symbol?: string;
  risk_score?: number;
  risk_level?: string;
  reasoning?: string;
};

export type PortfolioPlan = {
  symbol?: string;
  action?: string;
  confidence_score?: number;
  recommended_allocation?: string;
  reasoning?: string;
};

export type ResearchResultData = {
  market_data?: MarketData | null;
  financial_metrics?: FinancialMetrics | null;
  technical_signals?: TechnicalSignals | null;
  news_sentiment?: NewsSentiment | null;
  rag_evidence?: string[] | null;
  risk_score?: RiskScore | null;
  portfolio_plan?: PortfolioPlan | null;
  final_report?: string | null;
  pdf_url?: string | null;
};

type Props = {
  symbol: string;
  chartSymbol: string;
  isGenerating: boolean;
  data: ResearchResultData | null;
  pdfUrl: string | null;
};

// ─── Formatting Helpers ──────────────────────────────────────────────────────
export function formatCurrencyCompact(value?: number | null): string {
  if (value === undefined || value === null || Number.isNaN(value)) return "—";
  const abs = Math.abs(value);
  const sign = value < 0 ? "-" : "";
  if (abs >= 1e12) return `${sign}$${(abs / 1e12).toFixed(2)}T`;
  if (abs >= 1e9)  return `${sign}$${(abs / 1e9).toFixed(2)}B`;
  if (abs >= 1e6)  return `${sign}$${(abs / 1e6).toFixed(2)}M`;
  if (abs >= 1e3)  return `${sign}$${(abs / 1e3).toFixed(1)}K`;
  return `${sign}$${abs.toFixed(2)}`;
}

export function formatNumberCompact(value?: number | null): string {
  if (value === undefined || value === null || Number.isNaN(value)) return "—";
  if (value >= 1e9) return `${(value / 1e9).toFixed(2)}B`;
  if (value >= 1e6) return `${(value / 1e6).toFixed(2)}M`;
  if (value >= 1e3) return `${(value / 1e3).toFixed(1)}K`;
  return value.toLocaleString("en-US");
}

function normalizePct(val?: number | null): number {
  if (val === undefined || val === null || Number.isNaN(val)) return 0;
  return Math.abs(val) <= 1 ? Number((val * 100).toFixed(2)) : Number(val.toFixed(2));
}

// ─── Reusable Empty / Loading States ─────────────────────────────────────────
function TabLoading({ message }: { message: string }) {
  return (
    <div className="spatial-glass rounded-2xl p-6 space-y-4">
      <div className="flex items-center gap-2.5 text-xs font-medium text-[#35C9E8]">
        <Loader2 className="h-4 w-4 animate-spin" />
        <span>{message}</span>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <Skeleton className="h-20 rounded-xl bg-[#191F22]" />
        <Skeleton className="h-20 rounded-xl bg-[#191F22]" />
        <Skeleton className="h-20 rounded-xl bg-[#191F22]" />
      </div>
      <Skeleton className="h-44 w-full rounded-xl bg-[#191F22]" />
    </div>
  );
}

function TabEmpty({
  icon: Icon,
  title,
  subtitle,
}: {
  icon: React.ElementType;
  title: string;
  subtitle: string;
}) {
  return (
    <div className="spatial-glass rounded-2xl p-8 sm:p-10 flex flex-col items-center justify-center text-center min-h-[260px]">
      <div className="h-12 w-12 rounded-2xl bg-[#191F22] border border-[rgba(244,247,246,0.08)] flex items-center justify-center mb-3">
        <Icon className="h-5 w-5 text-[#20DDA0]" />
      </div>
      <h4 className="text-sm font-semibold text-[#F4F7F6]">{title}</h4>
      <p className="text-xs text-[#929B9D] max-w-md mt-1 leading-relaxed">{subtitle}</p>
    </div>
  );
}

export default function ResearchTabsContent({
  symbol,
  chartSymbol,
  isGenerating,
  data,
  pdfUrl,
}: Props) {
  const market = data?.market_data;
  const financials = data?.financial_metrics;
  const technicals = data?.technical_signals;
  const news = data?.news_sentiment;
  const ragExcerpts = data?.rag_evidence ?? [];
  const risk = data?.risk_score;
  const plan = data?.portfolio_plan;
  const report = data?.final_report;

  const ratioChartData = financials?.ratios
    ? [
        { metric: "Gross Margin", value: normalizePct(financials.ratios.gross_margin) },
        { metric: "Net Margin",   value: normalizePct(financials.ratios.net_margin) },
        { metric: "ROE",          value: normalizePct(financials.ratios.roe) },
        { metric: "Debt / Eq",    value: Number((financials.ratios.debt_to_equity ?? 0).toFixed(2)) },
      ]
    : [];

  return (
    <>
      {/* 1. AI SUMMARY */}
      <TabsContent value="summary" className="mt-4 space-y-5">
        {isGenerating ? (
          <TabLoading message={`Synthesizing AI summary for ${symbol}...`} />
        ) : !market && !plan && !report ? (
          <TabEmpty
            icon={Bot}
            title={`Ready to Analyze ${symbol || "Ticker"}`}
            subtitle="Click Analyze above to run the 8-agent LangGraph pipeline and populate company summary, financials, technicals, risk, and final report."
          />
        ) : (
          <div className="space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Company Profile */}
              <div className="md:col-span-2 spatial-glass rounded-2xl p-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-[11px] uppercase tracking-wider text-[#929B9D]">
                      Company Profile
                    </p>
                    <h3 className="text-base font-semibold text-[#F4F7F6]">
                      {market?.company_name || symbol}
                    </h3>
                  </div>
                  {market?.industry && (
                    <span className="px-2.5 py-1 rounded-lg bg-[#191F22] border border-[rgba(244,247,246,0.08)] text-[11px] text-[#35C9E8]">
                      {market.industry}
                    </span>
                  )}
                </div>
                <p className="text-xs sm:text-sm text-[#929B9D] leading-relaxed">
                  {market?.description || "Executive thesis synthesized from LangGraph agents."}
                </p>
                <div className="grid grid-cols-3 gap-3 pt-2 border-t border-[rgba(244,247,246,0.08)]">
                  <div>
                    <p className="text-[10px] uppercase text-[#929B9D]">P/E Ratio</p>
                    <p className="text-sm font-mono font-semibold text-[#F4F7F6] mt-0.5">
                      {market?.pe_ratio ? market.pe_ratio.toFixed(2) : "—"}
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] uppercase text-[#929B9D]">52W Range</p>
                    <p className="text-sm font-mono font-semibold text-[#F4F7F6] mt-0.5">
                      {market?.fifty_two_week_low && market?.fifty_two_week_high
                        ? `$${market.fifty_two_week_low.toFixed(0)}–$${market.fifty_two_week_high.toFixed(0)}`
                        : "—"}
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] uppercase text-[#929B9D]">Day Range</p>
                    <p className="text-sm font-mono font-semibold text-[#F4F7F6] mt-0.5">
                      {market?.day_low && market?.day_high
                        ? `$${market.day_low.toFixed(1)}–$${market.day_high.toFixed(1)}`
                        : "—"}
                    </p>
                  </div>
                </div>
              </div>

              {/* Portfolio Verdict */}
              <div className="spatial-glass rounded-2xl p-5 flex flex-col justify-between gap-4">
                <div className="space-y-2">
                  <p className="text-[11px] uppercase tracking-wider text-[#929B9D]">
                    AI Strategy Call
                  </p>
                  <div className="flex items-baseline justify-between">
                    <span className="text-2xl font-bold font-mono text-[#20DDA0]">
                      {plan?.action?.toUpperCase() || "PENDING"}
                    </span>
                    {plan?.confidence_score !== undefined && (
                      <span className="text-xs font-mono text-[#35C9E8]">
                        {plan.confidence_score}% Conf.
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-[#929B9D] leading-relaxed">
                    {plan?.reasoning || "Portfolio agent will output sizing and action once executed."}
                  </p>
                </div>

                <div className="pt-3 border-t border-[rgba(244,247,246,0.08)] flex items-center justify-between text-xs">
                  <span className="text-[#929B9D]">Target Allocation</span>
                  <span className="font-mono font-semibold text-[#F4F7F6]">
                    {plan?.recommended_allocation || "—"}
                  </span>
                </div>
              </div>
            </div>

            {/* Embedded Live Chart Snapshot */}
            <div className="spatial-glass rounded-2xl p-5">
              <div className="flex items-center justify-between mb-3">
                <h4 className="text-sm font-semibold text-[#F4F7F6]">Price Action Overview</h4>
                <span className="text-xs font-mono text-[#35C9E8]">{chartSymbol}</span>
              </div>
              <div className="h-[340px] w-full rounded-xl overflow-hidden border border-[rgba(244,247,246,0.08)] bg-[#0B0D0F]">
                <TradingViewCanvas symbol={chartSymbol} />
              </div>
            </div>
          </div>
        )}
      </TabsContent>

      {/* 2. FINANCIALS */}
      <TabsContent value="financials" className="mt-4 space-y-5">
        {isGenerating ? (
          <TabLoading message={`Auditing income statement & balance sheet for ${symbol}...`} />
        ) : !financials ? (
          <TabEmpty
            icon={BarChart3}
            title="No Financial Metrics Yet"
            subtitle="Run the AI Swarm to retrieve live revenue, net income, margins, ROE, and debt ratios."
          />
        ) : (
          <div className="space-y-5">
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {[
                { label: "Total Revenue",      val: formatCurrencyCompact(financials.total_revenue) },
                { label: "Gross Profit",       val: formatCurrencyCompact(financials.gross_profit) },
                { label: "Net Income",         val: formatCurrencyCompact(financials.net_income) },
                { label: "Total Assets",       val: formatCurrencyCompact(financials.total_assets) },
                { label: "Total Debt",         val: formatCurrencyCompact(financials.total_debt) },
                { label: "Shareholder Equity", val: formatCurrencyCompact(financials.shareholder_equity) },
              ].map((item) => (
                <div
                  key={item.label}
                  className="spatial-glass rounded-2xl p-4"
                >
                  <p className="text-[11px] uppercase tracking-wider text-[#929B9D]">{item.label}</p>
                  <p className="text-lg font-bold font-mono text-[#F4F7F6] mt-1">{item.val}</p>
                  <p className="text-[10px] text-[#929B9D] mt-0.5">
                    {financials.fiscal_date_ending || "Latest Filing"}
                  </p>
                </div>
              ))}
            </div>

            {ratioChartData.length > 0 && (
              <div className="spatial-glass rounded-2xl p-5">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h4 className="text-sm font-semibold text-[#F4F7F6]">Profitability &amp; Leverage Ratios</h4>
                    <p className="text-xs text-[#929B9D]">Margins &amp; Return on Equity (%) vs Debt/Equity</p>
                  </div>
                </div>
                <div className="h-[230px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={ratioChartData} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(244,247,246,0.06)" vertical={false} />
                      <XAxis
                        dataKey="metric"
                        axisLine={false}
                        tickLine={false}
                        tick={{ fill: "#929B9D", fontSize: 11 }}
                      />
                      <YAxis
                        axisLine={false}
                        tickLine={false}
                        tick={{ fill: "#929B9D", fontSize: 11, fontFamily: "IBM Plex Mono" }}
                      />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "#121619",
                          borderColor: "rgba(244,247,246,0.12)",
                          borderRadius: "12px",
                          color: "#F4F7F6",
                          fontSize: "12px",
                        }}
                      />
                      <Bar dataKey="value" fill="#20DDA0" radius={[8, 8, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            )}
          </div>
        )}
      </TabsContent>

      {/* 3. TECHNICAL ANALYSIS */}
      <TabsContent value="technical" className="mt-4 space-y-5">
        <div className="spatial-glass rounded-2xl p-5">
          <div className="flex items-center justify-between mb-3">
            <h4 className="text-sm font-semibold text-[#F4F7F6]">Interactive Technical Chart</h4>
            <span className="text-xs font-mono text-[#35C9E8]">{chartSymbol}</span>
          </div>
          <div className="h-[340px] w-full rounded-xl overflow-hidden border border-[rgba(244,247,246,0.08)] bg-[#0B0D0F]">
            <TradingViewCanvas symbol={chartSymbol} />
          </div>
        </div>

        {isGenerating ? (
          <TabLoading message={`Calculating RSI, SMA & MACD signals for ${symbol}...`} />
        ) : !technicals ? (
          <TabEmpty
            icon={TrendingUp}
            title="Technical Indicators Pending"
            subtitle="Run Analyze to calculate 14-day RSI, 20/50-day SMA, and MACD crossover signals."
          />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="spatial-glass rounded-2xl p-4">
              <p className="text-[11px] uppercase text-[#929B9D]">RSI (14)</p>
              <p className="text-xl font-bold font-mono text-[#F4F7F6] mt-1">
                {technicals.rsi_14?.toFixed(2) ?? "—"}
              </p>
              <span className="inline-block mt-2 px-2 py-0.5 rounded-md text-[10px] font-medium bg-[#191F22] text-[#35C9E8]">
                {technicals.rsi_signal || "Neutral"}
              </span>
            </div>

            <div className="spatial-glass rounded-2xl p-4">
              <p className="text-[11px] uppercase text-[#929B9D]">SMA 20 / SMA 50</p>
              <p className="text-lg font-bold font-mono text-[#F4F7F6] mt-1">
                ${technicals.sma_20?.toFixed(2) ?? "—"} / ${technicals.sma_50?.toFixed(2) ?? "—"}
              </p>
              <span className="inline-block mt-2 px-2 py-0.5 rounded-md text-[10px] font-medium bg-[#20DDA0]/15 text-[#20DDA0]">
                {technicals.trend_signal || "Trend"}
              </span>
            </div>

            <div className="spatial-glass rounded-2xl p-4">
              <p className="text-[11px] uppercase text-[#929B9D]">MACD Line</p>
              <p className="text-xl font-bold font-mono text-[#F4F7F6] mt-1">
                {technicals.macd?.toFixed(3) ?? "—"}
              </p>
              <p className="text-[11px] text-[#929B9D] mt-2 font-mono">
                Signal: {technicals.macd_signal?.toFixed(3) ?? "—"}
              </p>
            </div>

            <div className="spatial-glass rounded-2xl p-4">
              <p className="text-[11px] uppercase text-[#929B9D]">MACD Crossover</p>
              <p
                className={`text-xl font-bold font-mono mt-1 ${
                  technicals.macd_crossover === "Bullish" ? "text-[#20DDA0]" : "text-[#F06464]"
                }`}
              >
                {technicals.macd_crossover || "—"}
              </p>
              <p className="text-[11px] text-[#929B9D] mt-2">Momentum regime</p>
            </div>
          </div>
        )}
      </TabsContent>

      {/* 4. NEWS & SENTIMENT */}
      <TabsContent value="news" className="mt-4 space-y-5">
        {isGenerating ? (
          <TabLoading message={`Scanning live news headlines & sentiment for ${symbol}...`} />
        ) : !news ? (
          <TabEmpty
            icon={Newspaper}
            title="No News & Sentiment Data Yet"
            subtitle="Run Analyze to gather real-time headlines and compute aggregate market sentiment."
          />
        ) : (
          <div className="space-y-4">
            <div className="spatial-glass rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-[11px] uppercase text-[#929B9D]">Aggregate Sentiment</p>
                <div className="flex items-center gap-3 mt-1">
                  <span className="text-2xl font-bold text-[#20DDA0]">
                    {news.sentiment_label || "Neutral"}
                  </span>
                  <span className="text-xs font-mono px-2.5 py-1 rounded-lg bg-[#191F22] text-[#F4F7F6]">
                    Score: {news.average_score?.toFixed(2) ?? "0.00"}
                  </span>
                </div>
              </div>
              <div className="text-right">
                <p className="text-[11px] uppercase text-[#929B9D]">Articles Analyzed</p>
                <p className="text-xl font-bold font-mono text-[#35C9E8]">
                  {news.article_count ?? news.top_articles?.length ?? 0}
                </p>
              </div>
            </div>

            <div className="space-y-3">
              {(news.top_articles ?? []).length > 0 ? (
                news.top_articles!.map((article, idx) => (
                  <a
                    key={idx}
                    href={article.url || "#"}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="spatial-glass rounded-2xl p-4 flex items-center justify-between gap-4 spatial-hover block"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-[#F4F7F6] leading-snug">
                        {article.title}
                      </p>
                      <p className="text-[11px] text-[#929B9D] truncate mt-1">{article.url}</p>
                    </div>
                    <div className="flex items-center gap-2.5 shrink-0">
                      <span
                        className={`px-2.5 py-1 rounded-lg text-xs font-mono font-semibold ${
                          article.score >= 0
                            ? "bg-[#20DDA0]/15 text-[#20DDA0]"
                            : "bg-[#F06464]/15 text-[#F06464]"
                        }`}
                      >
                        {article.score >= 0 ? "+" : ""}
                        {article.score.toFixed(2)}
                      </span>
                      <ExternalLink className="h-4 w-4 text-[#929B9D]" />
                    </div>
                  </a>
                ))
              ) : (
                <div className="spatial-glass-soft rounded-2xl p-5 text-xs text-[#929B9D]">
                  No individual headlines returned for this run.
                </div>
              )}
            </div>
          </div>
        )}
      </TabsContent>

      {/* 5. RISK ANALYSIS */}
      <TabsContent value="risk" className="mt-4 space-y-5">
        {isGenerating ? (
          <TabLoading message={`Evaluating downside volatility & risk profile for ${symbol}...`} />
        ) : !risk && !plan ? (
          <TabEmpty
            icon={ShieldAlert}
            title="Risk Assessment Pending"
            subtitle="Run Analyze to compute a 1–10 institutional risk score and position-sizing plan."
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="spatial-glass rounded-2xl p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-semibold text-[#F4F7F6]">Risk Score Assessment</h4>
                <span className="px-2.5 py-1 rounded-full text-xs font-mono font-semibold bg-[#191F22] border border-[rgba(244,247,246,0.1)] text-[#35C9E8]">
                  {risk?.risk_level || "Unknown"} Risk
                </span>
              </div>
              <div className="flex items-baseline gap-2">
                <span className="text-3xl font-bold font-mono text-[#F4F7F6]">
                  {risk?.risk_score ?? "—"}
                </span>
                <span className="text-xs font-mono text-[#929B9D]">/ 10</span>
              </div>
              <div className="h-2 w-full rounded-full bg-[#0B0D0F] overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#20DDA0] via-[#35C9E8] to-[#F06464]"
                  style={{ width: `${Math.min(100, Math.max(0, (risk?.risk_score ?? 0) * 10))}%` }}
                />
              </div>
              <p className="text-xs sm:text-sm text-[#929B9D] leading-relaxed">
                {risk?.reasoning || "No risk commentary available."}
              </p>
            </div>

            <div className="spatial-glass rounded-2xl p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-semibold text-[#F4F7F6]">Capital Allocation Plan</h4>
                <Briefcase className="h-4 w-4 text-[#20DDA0]" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 rounded-xl bg-[#191F22]">
                  <p className="text-[10px] uppercase text-[#929B9D]">Action</p>
                  <p className="text-lg font-bold font-mono text-[#20DDA0] mt-0.5">
                    {plan?.action || "—"}
                  </p>
                </div>
                <div className="p-3 rounded-xl bg-[#191F22]">
                  <p className="text-[10px] uppercase text-[#929B9D]">Allocation</p>
                  <p className="text-lg font-bold font-mono text-[#F4F7F6] mt-0.5">
                    {plan?.recommended_allocation || "—"}
                  </p>
                </div>
              </div>
              <p className="text-xs sm:text-sm text-[#929B9D] leading-relaxed">
                {plan?.reasoning || "No allocation reasoning generated."}
              </p>
            </div>
          </div>
        )}
      </TabsContent>

      {/* 6. DOCUMENTS (RAG EVIDENCE) */}
      <TabsContent value="documents" className="mt-4 space-y-4">
        {isGenerating ? (
          <TabLoading message={`Querying Qdrant vector filings for ${symbol}...`} />
        ) : ragExcerpts.length > 0 ? (
          <div className="spatial-glass rounded-2xl p-5 space-y-3">
            <div className="flex items-center justify-between pb-3 border-b border-[rgba(244,247,246,0.08)]">
              <h4 className="text-sm font-semibold text-[#F4F7F6]">
                Retrieved Document Excerpts ({ragExcerpts.length})
              </h4>
              <Link href="/documents" className="text-xs text-[#35C9E8] hover:underline">
                Manage PDFs →
              </Link>
            </div>
            {ragExcerpts.map((excerpt, idx) => (
              <div
                key={idx}
                className="p-4 rounded-xl bg-[#191F22] border border-[rgba(244,247,246,0.08)] text-xs sm:text-sm text-[#F4F7F6]/90 leading-relaxed"
              >
                {excerpt}
              </div>
            ))}
          </div>
        ) : (
          <div className="spatial-glass rounded-2xl p-8 text-center space-y-3">
            <div className="h-12 w-12 rounded-2xl bg-[#191F22] mx-auto flex items-center justify-center">
              <FileText className="h-5 w-5 text-[#35C9E8]" />
            </div>
            <h4 className="text-sm font-semibold text-[#F4F7F6]">No Vector Document Excerpts</h4>
            <p className="text-xs text-[#929B9D] max-w-md mx-auto">
              Upload 10-Ks, earnings transcripts, or analyst PDFs in the Reports &amp; Documents library for the RAG agent to cite during analysis.
            </p>
            <Link
              href="/documents"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold bg-[#191F22] border border-[rgba(244,247,246,0.12)] text-[#F4F7F6] hover:border-[#20DDA0]/40"
            >
              Open Documents Library
            </Link>
          </div>
        )}
      </TabsContent>

      {/* 7. FINAL INVESTMENT REPORT (WIDE CONTAINER) */}
      <TabsContent value="report" className="mt-4">
        <div className="spatial-glass rounded-2xl p-5 sm:p-7">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-5 pb-4 border-b border-[rgba(244,247,246,0.08)]">
            <div>
              <h3 className="text-base sm:text-lg font-semibold text-[#F4F7F6]">
                Final Investment Report
              </h3>
              <p className="text-xs text-[#929B9D]">
                Compiled by Agent #8 · Report Generation
              </p>
            </div>
            {pdfUrl && (
              <a
                href={pdfUrl}
                target="_blank"
                rel="noopener noreferrer"
                download
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold bg-[#20DDA0] hover:bg-[#3ee8b2] text-[#071913] transition-colors"
              >
                <FileDown className="h-4 w-4" />
                Download PDF Report
              </a>
            )}
          </div>

          {isGenerating ? (
            <div className="space-y-4 py-4">
              <div className="flex items-center gap-2.5 text-xs text-[#35C9E8]">
                <Loader2 className="h-4 w-4 animate-spin" />
                Compiling institutional equity report for {symbol}...
              </div>
              <Skeleton className="h-6 w-1/2 bg-[#191F22] rounded-xl" />
              <Skeleton className="h-4 w-full bg-[#191F22] rounded-xl" />
              <Skeleton className="h-4 w-5/6 bg-[#191F22] rounded-xl" />
              <Skeleton className="h-32 w-full bg-[#191F22] rounded-xl" />
            </div>
          ) : report ? (
            <article className="prose prose-invert max-w-none prose-headings:text-[#F4F7F6] prose-h1:text-2xl prose-h2:text-lg prose-h2:border-b prose-h2:border-[rgba(244,247,246,0.08)] prose-h2:pb-2 prose-strong:text-[#20DDA0] prose-p:text-[#F4F7F6]/85 prose-p:leading-relaxed prose-li:text-[#F4F7F6]/80">
              <ReactMarkdown>{report}</ReactMarkdown>
            </article>
          ) : (
            <TabEmpty
              icon={FileText}
              title="No Investment Report Generated Yet"
              subtitle="Enter a stock ticker above and click Analyze to generate the full institutional Markdown briefing and downloadable PDF."
            />
          )}
        </div>
      </TabsContent>
    </>
  );
}
