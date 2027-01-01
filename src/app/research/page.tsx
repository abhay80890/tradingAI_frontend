"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  Search,
  Loader2,
  FileDown,
  AlertTriangle,
  Sparkles,
  TrendingUp,
  BarChart2,
  Activity,
  CandlestickChart,
} from "lucide-react";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import ResearchSwarmPanel, {
  SwarmAgentCard,
} from "@/components/research/ResearchSwarmPanel";
import ResearchTabsContent, {
  ResearchResultData,
  formatCurrencyCompact,
  formatNumberCompact,
} from "@/components/research/ResearchTabsContent";

type AgentError = { agent: string; error: string };

const EXCHANGE_MAP: Record<string, string> = {
  CRM: "NYSE",
  UBER: "NYSE",
  PLTR: "NYSE",
  SNOW: "NYSE",
};

const INITIAL_AGENTS: SwarmAgentCard[] = [
  { id: 1, key: "market",    name: "Market Research",    description: "Live price, market cap, volume & valuation",      status: "waiting", progress: 0 },
  { id: 2, key: "financial", name: "Financial Analysis", description: "Income statement, margins & balance sheet",       status: "waiting", progress: 0 },
  { id: 3, key: "technical", name: "Technical Analysis", description: "RSI-14, SMA-20/50, MACD & trend signals",         status: "waiting", progress: 0 },
  { id: 4, key: "news",      name: "News & Sentiment",   description: "Live headlines & aggregate sentiment scoring",    status: "waiting", progress: 0 },
  { id: 5, key: "rag",       name: "RAG Document",       description: "Vector search across internal filings",           status: "waiting", progress: 0 },
  { id: 6, key: "risk",      name: "Risk Analysis",      description: "Volatility assessment & 1–10 risk scoring",       status: "waiting", progress: 0 },
  { id: 7, key: "portfolio", name: "Portfolio Planning", description: "Strategy call, confidence & allocation sizing",   status: "waiting", progress: 0 },
  { id: 8, key: "report",    name: "Report Generation",  description: "Institutional Markdown & PDF synthesis",          status: "waiting", progress: 0 },
];

const RESEARCH_TABS = [
  { value: "summary",   label: "AI Summary" },
  { value: "financials",label: "Financials" },
  { value: "technical", label: "Technical Analysis" },
  { value: "news",      label: "News & Sentiment" },
  { value: "risk",      label: "Risk Analysis" },
  { value: "documents", label: "Documents" },
  { value: "report",    label: "Final Investment Report" },
];

const NODE_TO_AGENT_KEY: Record<string, string> = {
  market_research: "market",
  financial_analysis: "financial",
  technical_analysis: "technical",
  news_sentiment: "news",
  rag_document: "rag",
  risk_analysis: "risk",
  portfolio_planning: "portfolio",
  report_generation: "report",
};

function findMatchedAgentError(agentName: string, errs: AgentError[]): string | undefined {
  const prefix = agentName.toLowerCase().split(" ")[0];
  return errs.find((err) => err.agent.toLowerCase().includes(prefix))?.error;
}

export default function ResearchWorkspace() {
  const [symbol, setSymbol]             = useState("MSFT");
  const [isGenerating, setIsGenerating] = useState(false);
  const [resultData, setResultData]     = useState<ResearchResultData | null>(null);
  const [pdfUrl, setPdfUrl]             = useState<string | null>(null);
  const [swarmWarnings, setSwarmWarnings] = useState<AgentError[]>([]);
  const [requestError, setRequestError] = useState<string | null>(null);
  const [agents, setAgents]             = useState<SwarmAgentCard[]>(INITIAL_AGENTS);
  const [activeTab, setActiveTab]       = useState("summary");
  const abortControllerRef = useRef<AbortController | null>(null);

  useEffect(() => {
    const param = new URLSearchParams(window.location.search).get("symbol");
    if (param && param.trim()) {
      setSymbol(param.trim().toUpperCase());
    } else {
      try {
        const saved = localStorage.getItem("finpilot_default_ticker");
        if (saved && saved.trim()) {
          setSymbol(saved.trim().toUpperCase());
        }
      } catch {
        // Ignore storage restrictions
      }
    }
    return () => {
      abortControllerRef.current?.abort();
    };
  }, []);

  const cleanTicker = symbol.trim().toUpperCase() || "MSFT";
  const exchange = EXCHANGE_MAP[cleanTicker] || "NASDAQ";
  const chartSymbol = `${exchange}:${cleanTicker}`;

  const market = resultData?.market_data;
  const changeStr = market?.change_percent || "—";
  const isNegative = changeStr.trim().startsWith("-");

  const handleAnalyze = async (e?: React.FormEvent, overrideSymbol?: string) => {
    e?.preventDefault();
    const targetTicker = (overrideSymbol ?? symbol).trim().toUpperCase();
    if (!targetTicker || isGenerating) return;
    if (overrideSymbol) setSymbol(targetTicker);

    abortControllerRef.current?.abort();
    const controller = new AbortController();
    abortControllerRef.current = controller;

    setIsGenerating(true);
    setResultData(null);
    setPdfUrl(null);
    setSwarmWarnings([]);
    setRequestError(null);

    setAgents(
      INITIAL_AGENTS.map((a, idx) => ({
        ...a,
        status: idx === 0 ? "running" : "waiting",
        progress: idx === 0 ? 35 : 0,
        note: undefined,
      }))
    );

    const reconcileFinalAgents = (payload: ResearchResultData & { errors?: AgentError[] }) => {
      const errs = payload.errors ?? [];
      setSwarmWarnings(errs);
      setResultData(payload);

      if (payload.pdf_url) {
        setPdfUrl(
          payload.pdf_url.startsWith("http")
            ? payload.pdf_url
            : `/api/backend${payload.pdf_url.replace("/api", "")}`
        );
      }

      const fieldChecks: Record<string, boolean> = {
        market: Boolean(payload.market_data),
        financial: Boolean(payload.financial_metrics),
        technical: Boolean(payload.technical_signals),
        news: Boolean(payload.news_sentiment),
        rag: !errs.some((err) => err.agent.toLowerCase().includes("rag")),
        risk: Boolean(payload.risk_score),
        portfolio: Boolean(payload.portfolio_plan),
        report: Boolean(payload.final_report),
      };

      setAgents(
        INITIAL_AGENTS.map((a) => {
          const matchedErr = findMatchedAgentError(a.name, errs);
          const succeeded = fieldChecks[a.key] && !matchedErr;
          return {
            ...a,
            status: succeeded ? "completed" : "failed",
            progress: 100,
            note: matchedErr,
          };
        })
      );

      if (payload.final_report) {
        setActiveTab("report");
      }
    };

    try {
      const res = await fetch("/api/run-agents-stream", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ symbol: targetTicker }),
        signal: controller.signal,
      });

      if (!res.ok || !res.body) {
        const msg = await res.text();
        setRequestError(msg || `Server returned HTTP ${res.status}.`);
        setAgents((prev) => prev.map((a) => ({ ...a, status: "failed", progress: 100 })));
        return;
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });

        const frames = buffer.split("\n\n");
        buffer = frames.pop() ?? "";

        for (const frame of frames) {
          const dataLine = frame
            .split("\n")
            .find((line) => line.startsWith("data: "));
          if (!dataLine) continue;

          const eventPayload = JSON.parse(dataLine.slice(6)) as {
            event: string;
            node?: string;
            nextNode?: string | null;
            message?: string;
            data?: ResearchResultData & { errors?: AgentError[] };
          };

          if (eventPayload.event === "node_update" && eventPayload.data) {
            const payload = eventPayload.data;
            const errs = payload.errors ?? [];
            const doneKey = eventPayload.node ? NODE_TO_AGENT_KEY[eventPayload.node] : undefined;
            const nextKey = eventPayload.nextNode ? NODE_TO_AGENT_KEY[eventPayload.nextNode] : undefined;

            setResultData(payload);
            setSwarmWarnings(errs);
            if (payload.pdf_url) {
              setPdfUrl(
                payload.pdf_url.startsWith("http")
                  ? payload.pdf_url
                  : `/api/backend${payload.pdf_url.replace("/api", "")}`
              );
            }

            setAgents((prev) =>
              prev.map((a) => {
                if (a.key === doneKey) {
                  const matchedErr = findMatchedAgentError(a.name, errs);
                  return {
                    ...a,
                    status: matchedErr ? "failed" : "completed",
                    progress: 100,
                    note: matchedErr,
                  };
                }
                if (a.key === nextKey) {
                  return { ...a, status: "running", progress: 55 };
                }
                return a;
              })
            );
          } else if (eventPayload.event === "complete" && eventPayload.data) {
            reconcileFinalAgents(eventPayload.data);
          } else if (eventPayload.event === "error") {
            setRequestError(eventPayload.message || "Streaming swarm execution failed.");
            setAgents((prev) =>
              prev.map((a) =>
                a.status === "completed" ? a : { ...a, status: "failed", progress: 100 }
              )
            );
          }
        }
      }
    } catch (err) {
      if ((err as Error).name !== "AbortError") {
        console.error(err);
        setRequestError("Failed to connect to the streaming backend server. Ensure FastAPI is running on port 8000.");
        setAgents((prev) =>
          prev.map((a) => ({ ...a, status: "failed", progress: 100 }))
        );
      }
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_360px] gap-5 items-start">
      {/* ─── CENTER RESEARCH WORKSPACE ──────────────────────────────────── */}
      <section className="min-w-0 space-y-5">
        {/* 1. Stock Search & Analysis Header */}
        <div className="spatial-glass rounded-2xl p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="min-w-0">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#191F22] border border-[rgba(244,247,246,0.1)] text-[11px] font-medium text-[#20DDA0] mb-2">
              <Sparkles className="h-3 w-3" />
              Institutional AI Equity Research
            </div>
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-[#F4F7F6]">
              AI Research Terminal
            </h1>
            <p className="text-xs text-[#929B9D] mt-0.5">
              Search any equity ticker to trigger multi-agent fundamental, technical, sentiment, and risk synthesis.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 shrink-0">
            <div className="flex items-center gap-1.5">
              {["MSFT", "AAPL", "NVDA", "TSLA"].map((preset) => (
                <button
                  key={preset}
                  type="button"
                  disabled={isGenerating}
                  onClick={() => handleAnalyze(undefined, preset)}
                  className={`px-2.5 py-1.5 rounded-lg text-[11px] font-mono transition-colors ${
                    cleanTicker === preset
                      ? "bg-[#191F22] text-[#20DDA0] border border-[#20DDA0]/35"
                      : "bg-[#191F22]/70 text-[#929B9D] border border-[rgba(244,247,246,0.08)] hover:text-[#F4F7F6]"
                  }`}
                >
                  {preset}
                </button>
              ))}
            </div>

            <form onSubmit={handleAnalyze} className="flex items-center gap-2">
              <div className="relative flex-1 sm:w-44">
                <Search className="h-3.5 w-3.5 text-[#929B9D] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={symbol}
                  onChange={(e) => setSymbol(e.target.value.toUpperCase())}
                  disabled={isGenerating}
                  placeholder="Ticker (e.g. MSFT)"
                  aria-label="Stock ticker symbol"
                  className="w-full rounded-xl bg-[#191F22] border border-[rgba(244,247,246,0.12)] pl-8 pr-3 py-2 text-xs font-mono text-[#F4F7F6] placeholder:text-[#929B9D]/60 focus:outline-none focus:border-[#20DDA0]"
                />
              </div>
              <button
                type="submit"
                disabled={isGenerating || !symbol.trim()}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-[#20DDA0] hover:bg-[#3ee8b2] text-[#071913] transition-colors disabled:opacity-55 shrink-0"
              >
                {isGenerating ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Search className="h-3.5 w-3.5" />
                )}
                <span>Analyze</span>
              </button>
            </form>
          </div>
        </div>

        {/* 2. Stock Overview & Market Metrics Bar (2x2 on mobile, 4x1 on desktop) */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5 sm:gap-4">
          <div className="spatial-glass rounded-2xl p-4 flex flex-col justify-between min-w-0">
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] uppercase tracking-wider text-[#929B9D]">Security</span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-[#191F22] text-[#35C9E8]">
                  {chartSymbol}
                </span>
              </div>
              <p className="text-base font-bold text-[#F4F7F6] truncate mt-1.5">
                {market?.company_name || cleanTicker}
              </p>
              <p className="text-[11px] text-[#929B9D] truncate mt-0.5">
                {market?.industry || "Awaiting live market discovery"}
              </p>
            </div>
            <Link
              href={`/trading?symbol=${encodeURIComponent(cleanTicker)}`}
              className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#35C9E8] hover:text-[#20DDA0] transition-colors mt-2"
            >
              <CandlestickChart className="h-3.5 w-3.5" />
              Trade {cleanTicker} →
            </Link>
          </div>

          <div className="spatial-glass rounded-2xl p-4">
            <div className="flex items-center justify-between">
              <span className="text-[11px] uppercase tracking-wider text-[#929B9D]">Current Price</span>
              <TrendingUp className="h-3.5 w-3.5 text-[#20DDA0]" />
            </div>
            <p className="text-xl font-bold font-mono text-[#F4F7F6] mt-1.5">
              {market?.current_price ? `$${market.current_price.toFixed(2)}` : "—"}
            </p>
            <p
              className={`text-xs font-mono font-medium mt-0.5 ${
                changeStr === "—"
                  ? "text-[#929B9D]"
                  : isNegative
                  ? "text-[#F06464]"
                  : "text-[#20DDA0]"
              }`}
            >
              {changeStr} Today
            </p>
          </div>

          <div className="spatial-glass rounded-2xl p-4">
            <div className="flex items-center justify-between">
              <span className="text-[11px] uppercase tracking-wider text-[#929B9D]">Market Cap</span>
              <BarChart2 className="h-3.5 w-3.5 text-[#35C9E8]" />
            </div>
            <p className="text-xl font-bold font-mono text-[#F4F7F6] mt-1.5">
              {formatCurrencyCompact(market?.market_cap)}
            </p>
            <p className="text-[11px] text-[#929B9D] font-mono mt-0.5">
              P/E: {market?.pe_ratio ? market.pe_ratio.toFixed(2) : "—"}
            </p>
          </div>

          <div className="spatial-glass rounded-2xl p-4 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between">
                <span className="text-[11px] uppercase tracking-wider text-[#929B9D]">Volume</span>
                <Activity className="h-3.5 w-3.5 text-[#20DDA0]" />
              </div>
              <p className="text-xl font-bold font-mono text-[#F4F7F6] mt-1.5">
                {formatNumberCompact(market?.volume)}
              </p>
            </div>
            {pdfUrl ? (
              <a
                href={pdfUrl}
                target="_blank"
                rel="noopener noreferrer"
                download
                className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#20DDA0] hover:underline mt-1"
              >
                <FileDown className="h-3.5 w-3.5" />
                Download PDF
              </a>
            ) : (
              <p className="text-[11px] text-[#929B9D] mt-0.5">Daily Shares</p>
            )}
          </div>
        </div>

        {/* Fatal / Non-fatal Alert States */}
        {requestError && (
          <div className="rounded-2xl bg-[#F06464]/12 border border-[#F06464]/35 px-4 py-3 flex items-start gap-2.5 text-xs text-[#F4F7F6]">
            <AlertTriangle className="h-4 w-4 text-[#F06464] shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-[#F06464]">Execution Error</p>
              <p className="text-[#929B9D] mt-0.5">{requestError}</p>
            </div>
          </div>
        )}

        {swarmWarnings.length > 0 && !requestError && (
          <div className="rounded-2xl bg-[#191F22] border border-[rgba(244,247,246,0.1)] px-4 py-3 flex items-start gap-2.5 text-xs">
            <AlertTriangle className="h-4 w-4 text-[#35C9E8] shrink-0 mt-0.5" />
            <div className="space-y-0.5">
              <p className="font-semibold text-[#F4F7F6]">
                Pipeline Notice ({swarmWarnings.length})
              </p>
              {swarmWarnings.map((w, idx) => (
                <p key={idx} className="text-[#929B9D]">
                  <span className="text-[#F4F7F6] font-medium">{w.agent}:</span> {w.error}
                </p>
              ))}
            </div>
          </div>
        )}

        {/* 3. Horizontally Scrollable 7-Tab Research Workspace */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="w-full flex items-center justify-start gap-1.5 overflow-x-auto no-scrollbar rounded-2xl bg-[#121619] border border-[rgba(244,247,246,0.09)] p-1.5 h-auto">
            {RESEARCH_TABS.map((tab) => (
              <TabsTrigger
                key={tab.value}
                value={tab.value}
                className="shrink-0 whitespace-nowrap rounded-xl px-3.5 py-2 text-xs font-medium text-[#929B9D] transition-colors hover:text-[#F4F7F6] data-[state=active]:bg-[#191F22] data-[state=active]:text-[#20DDA0] data-[state=active]:border data-[state=active]:border-[#20DDA0]/30"
              >
                {tab.label}
              </TabsTrigger>
            ))}
          </TabsList>

          <ResearchTabsContent
            symbol={cleanTicker}
            chartSymbol={chartSymbol}
            isGenerating={isGenerating}
            data={resultData}
            pdfUrl={pdfUrl}
          />
        </Tabs>
      </section>

      {/* ─── RIGHT PANEL: LIVE LANGGRAPH SWARM STATUS (360px desktop) ──── */}
      <ResearchSwarmPanel
        agents={agents}
        isGenerating={isGenerating}
        symbol={cleanTicker}
      />
    </div>
  );
}
