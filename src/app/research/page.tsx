"use client";

import { useState } from "react";
import { motion } from "motion/react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Search,
  CheckCircle2,
  Loader2,
  Circle,
  AlertCircle,
  FileDown,
  Sparkles,
  Bot,
} from "lucide-react";
import ReactMarkdown from "react-markdown";

// ─── Types ───────────────────────────────────────────────────────────────────
type AgentStatus = "pending" | "running" | "complete" | "error";
type Agent = { id: number; name: string; status: AgentStatus };

// ─── Constants ───────────────────────────────────────────────────────────────
const INITIAL_AGENTS: Agent[] = [
  { id: 1, name: "Market Research Agent",    status: "pending" },
  { id: 2, name: "Financial Analysis Agent", status: "pending" },
  { id: 3, name: "Technical Analysis Agent", status: "pending" },
  { id: 4, name: "News & Sentiment Agent",   status: "pending" },
  { id: 5, name: "RAG Document Agent",       status: "pending" },
  { id: 6, name: "Risk Analysis Agent",      status: "pending" },
  { id: 7, name: "Portfolio Planning Agent", status: "pending" },
  { id: 8, name: "Report Generation Agent",  status: "pending" },
];

const STATUS_ICON: Record<AgentStatus, React.ReactNode> = {
  complete: <CheckCircle2 className="h-5 w-5 text-[#34d399]" />,
  running:  <Loader2     className="h-5 w-5 animate-spin text-[#e8945a]" />,
  error:    <AlertCircle className="h-5 w-5 text-[#f87171]" />,
  pending:  <Circle      className="h-5 w-5 text-white/30" />,
};

const STATUS_LABEL: Record<AgentStatus, string> = {
  complete: "Completed",
  running:  "Analyzing data...",
  error:    "Failed",
  pending:  "Waiting...",
};

// ─── Component ───────────────────────────────────────────────────────────────
export default function ResearchWorkspace() {
  const [symbol,       setSymbol]       = useState("MSFT");
  const [isGenerating, setIsGenerating] = useState(false);
  const [finalReport,  setFinalReport]  = useState<string | null>(null);
  const [pdfUrl,       setPdfUrl]       = useState<string | null>(null);
  const [timeline,     setTimeline]     = useState<Agent[]>(INITIAL_AGENTS);

  const setAllStatus = (status: AgentStatus) =>
    setTimeline((prev) => prev.map((t) => ({ ...t, status })));

  const handleAnalyze = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!symbol.trim()) return;
    setIsGenerating(true);
    setFinalReport(null);
    setPdfUrl(null);
    setAllStatus("running");

    try {
      const res = await fetch("/api/backend/v1/run-agents", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ symbol }),
      });
      const data = await res.json();

      if (data.status === "success") {
        setFinalReport(data.data.final_report);
        if (data.data.pdf_url) {
          setPdfUrl(
            data.data.pdf_url.startsWith("http")
              ? data.data.pdf_url
              : `/api/backend${data.data.pdf_url.replace("/api", "")}`
          );
        }
        setAllStatus("complete");
      } else {
        setAllStatus("error");
        setFinalReport("An error occurred during report generation.");
      }
    } catch (err) {
      console.error(err);
      setAllStatus("error");
      setFinalReport("Failed to connect to the backend server. Is FastAPI running on port 8000?");
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
      className="space-y-4 pb-8"
    >
      {/* Floating Header & Swarm Trigger */}
      <div className="spatial-glass rounded-[28px] p-5 sm:p-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/12 border border-white/20 text-[11px] font-medium text-[#6ee7b7] mb-2">
            <Sparkles className="h-3 w-3" />
            LangGraph Multi-Agent Swarm
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
            AI Research Workspace
          </h2>
          <p className="text-xs sm:text-sm text-white/65 mt-0.5">
            Dispatch 8 specialized agents to generate institutional-grade stock briefings.
          </p>
        </div>

        <form onSubmit={handleAnalyze} className="flex w-full md:w-auto gap-2">
          <input
            type="text"
            placeholder="Ticker (e.g. AAPL)"
            value={symbol}
            onChange={(e) => setSymbol(e.target.value.toUpperCase())}
            disabled={isGenerating}
            className="w-full md:w-56 rounded-2xl bg-black/30 border border-white/15 px-4 py-2.5 text-sm font-mono text-white placeholder:text-white/40 focus:outline-none focus:border-[#34d399]"
          />
          <button
            type="submit"
            disabled={isGenerating}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-2xl text-sm font-semibold bg-[#34d399] hover:bg-[#6ee7b7] text-[#0f241c] transition-colors disabled:opacity-60 shrink-0 shadow-[0_8px_24px_rgba(52,211,153,0.25)]"
          >
            {isGenerating ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Search className="h-4 w-4" />
            )}
            Analyze
          </button>
        </form>
      </div>

      {/* Main Content Split */}
      <div className="grid gap-4 lg:grid-cols-12 items-start">
        {/* Report Panel — 8 cols */}
        <div className="lg:col-span-8 space-y-4">
          {/* Analyzed Entity Pill Header */}
          <div className="spatial-glass-soft rounded-[24px] px-5 py-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-[11px] uppercase tracking-wider text-white/55">Analyzed Entity</p>
              <h1 className="text-2xl font-bold font-mono text-white">{symbol || "---"}</h1>
            </div>
            <div className="flex items-center gap-3">
              {pdfUrl && (
                <a
                  href={pdfUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  download
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold bg-[#34d399]/25 hover:bg-[#34d399]/35 text-[#6ee7b7] border border-[#34d399]/40 transition-colors"
                >
                  <FileDown className="h-4 w-4" />
                  Download PDF Report
                </a>
              )}
              {isGenerating ? (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#e8945a]/20 border border-[#e8945a]/35 text-xs font-medium text-[#f6b88e]">
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  Synthesizing
                </span>
              ) : (
                <span className="inline-flex items-center px-3 py-1 rounded-full bg-[#34d399]/18 border border-[#34d399]/30 text-xs font-medium text-[#6ee7b7]">
                  AI Generated
                </span>
              )}
            </div>
          </div>

          {/* Spatial Tabs */}
          <Tabs defaultValue="report" className="w-full">
            <TabsList className="grid w-full grid-cols-3 rounded-2xl bg-black/25 border border-white/10 p-1 h-auto">
              <TabsTrigger
                value="report"
                className="rounded-xl py-2 text-xs font-medium text-white/65 data-[state=active]:bg-white/12 data-[state=active]:text-white"
              >
                AI Summary Report
              </TabsTrigger>
              <TabsTrigger
                value="financials"
                className="rounded-xl py-2 text-xs font-medium text-white/65 data-[state=active]:bg-white/12 data-[state=active]:text-white"
              >
                Raw Financials
              </TabsTrigger>
              <TabsTrigger
                value="news"
                className="rounded-xl py-2 text-xs font-medium text-white/65 data-[state=active]:bg-white/12 data-[state=active]:text-white"
              >
                News &amp; Sentiment
              </TabsTrigger>
            </TabsList>

            <TabsContent value="report" className="mt-3">
              <div className="spatial-glass rounded-[26px] p-5 sm:p-6">
                <div className="mb-4 pb-3 border-b border-white/15">
                  <h3 className="text-base font-semibold text-white">Final Investment Report</h3>
                  <p className="text-xs text-white/55">Compiled by Agent #8 · Report Generation</p>
                </div>

                {isGenerating ? (
                  <div className="space-y-4 py-4">
                    <div className="flex items-center gap-3 text-xs text-[#f6b88e]">
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Running multi-agent research pipeline for {symbol}...
                    </div>
                    <Skeleton className="h-6 w-2/3 bg-white/15 rounded-xl" />
                    <Skeleton className="h-4 w-full bg-white/10 rounded-xl" />
                    <Skeleton className="h-4 w-5/6 bg-white/10 rounded-xl" />
                    <Skeleton className="h-24 w-full bg-white/10 rounded-2xl" />
                  </div>
                ) : finalReport ? (
                  <div className="prose prose-invert max-w-none prose-headings:text-white prose-strong:text-[#6ee7b7] prose-p:text-white/85 prose-li:text-white/80">
                    <ReactMarkdown>{finalReport}</ReactMarkdown>
                  </div>
                ) : (
                  <div className="h-56 flex flex-col items-center justify-center text-center rounded-2xl border border-dashed border-white/20 bg-white/5 px-4">
                    <Bot className="h-8 w-8 text-[#34d399] mb-2 opacity-80" />
                    <p className="text-sm font-medium text-white/85">
                      Enter a ticker symbol and click Analyze to launch the AI swarm.
                    </p>
                    <p className="text-xs text-white/50 mt-1">
                      Example tickers: MSFT, AAPL, NVDA, TSLA
                    </p>
                  </div>
                )}
              </div>
            </TabsContent>

            <TabsContent value="financials" className="mt-3">
              <div className="spatial-glass-soft rounded-[26px] p-6">
                <p className="text-sm text-white/70">Financial tables will render here after live swarm ingestion.</p>
              </div>
            </TabsContent>

            <TabsContent value="news" className="mt-3">
              <div className="spatial-glass-soft rounded-[26px] p-6">
                <p className="text-sm text-white/70">Recent news articles and sentiment scores will render here.</p>
              </div>
            </TabsContent>
          </Tabs>
        </div>

        {/* Agent Timeline — 4 cols */}
        <div className="lg:col-span-4">
          <div className="spatial-glass rounded-[26px] p-5 sticky top-4">
            <div className="flex items-center justify-between mb-4 pb-3 border-b border-white/15">
              <div>
                <h3 className="text-sm font-semibold text-white">Swarm Status</h3>
                <p className="text-[11px] text-white/55">Live LangGraph Execution</p>
              </div>
              {isGenerating && (
                <span className="px-2.5 py-0.5 rounded-full bg-[#e8945a]/20 border border-[#e8945a]/35 text-[11px] font-medium text-[#f6b88e]">
                  Running
                </span>
              )}
            </div>

            <div className="space-y-1">
              {timeline.map((agent, index) => (
                <div key={agent.id} className="flex gap-3.5">
                  <div className="flex flex-col items-center">
                    <div className="h-7 w-7 rounded-full bg-white/10 border border-white/15 flex items-center justify-center shrink-0">
                      {STATUS_ICON[agent.status]}
                    </div>
                    {index < timeline.length - 1 && (
                      <div
                        className={`w-0.5 flex-1 my-1 rounded-full ${
                          agent.status === "complete" ? "bg-[#34d399]/60" : "bg-white/15"
                        }`}
                      />
                    )}
                  </div>
                  <div className="pb-3.5 pt-0.5">
                    <p
                      className={`text-xs font-medium ${
                        agent.status === "pending" ? "text-white/60" : "text-white"
                      }`}
                    >
                      {agent.name}
                    </p>
                    <p className="text-[11px] text-white/50">{STATUS_LABEL[agent.status]}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
