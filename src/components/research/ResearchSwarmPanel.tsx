"use client";

import { CheckCircle2, Loader2, Circle, AlertCircle, Cpu } from "lucide-react";

export type SwarmAgentStatus = "waiting" | "running" | "completed" | "failed";

export type SwarmAgentCard = {
  id: number;
  key: string;
  name: string;
  description: string;
  status: SwarmAgentStatus;
  progress: number;
  note?: string;
};

type ResearchSwarmPanelProps = {
  agents: SwarmAgentCard[];
  isGenerating: boolean;
  symbol: string;
};

const STATUS_STYLE: Record<
  SwarmAgentStatus,
  {
    label: string;
    badge: string;
    bar: string;
    cardBorder: string;
    icon: React.ReactNode;
  }
> = {
  waiting: {
    label: "Waiting",
    badge: "bg-[#0B0D0F] text-[#929B9D] border-[rgba(244,247,246,0.08)]",
    bar: "bg-[#929B9D]/30",
    cardBorder: "border-[rgba(244,247,246,0.06)]",
    icon: <Circle className="h-4 w-4 text-[#929B9D]/60 shrink-0" />,
  },
  running: {
    label: "Running",
    badge: "bg-[#35C9E8]/15 text-[#35C9E8] border-[#35C9E8]/35",
    bar: "bg-[#35C9E8]",
    cardBorder: "border-[#35C9E8]/35",
    icon: <Loader2 className="h-4 w-4 animate-spin text-[#35C9E8] shrink-0" />,
  },
  completed: {
    label: "Completed",
    badge: "bg-[#20DDA0]/15 text-[#20DDA0] border-[#20DDA0]/35",
    bar: "bg-[#20DDA0]",
    cardBorder: "border-[#20DDA0]/25",
    icon: <CheckCircle2 className="h-4 w-4 text-[#20DDA0] shrink-0" />,
  },
  failed: {
    label: "Failed",
    badge: "bg-[#F06464]/15 text-[#F06464] border-[#F06464]/35",
    bar: "bg-[#F06464]",
    cardBorder: "border-[#F06464]/35",
    icon: <AlertCircle className="h-4 w-4 text-[#F06464] shrink-0" />,
  },
};

export default function ResearchSwarmPanel({
  agents,
  isGenerating,
  symbol,
}: ResearchSwarmPanelProps) {
  const completedCount = agents.filter((a) => a.status === "completed").length;
  const failedCount = agents.filter((a) => a.status === "failed").length;
  const overallProgress = Math.round(
    agents.reduce((acc, agent) => acc + agent.progress, 0) / agents.length
  );

  return (
    <aside
      aria-label="Live LangGraph Swarm Status"
      className="spatial-glass rounded-2xl p-5 flex flex-col gap-4 w-full"
    >
      {/* Header & Overall Pipeline Progress */}
      <div className="space-y-3 pb-4 border-b border-[rgba(244,247,246,0.08)]">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="h-9 w-9 rounded-xl bg-[#191F22] border border-[rgba(244,247,246,0.1)] flex items-center justify-center shrink-0">
              <Cpu className="h-4 w-4 text-[#20DDA0]" />
            </div>
            <div className="min-w-0">
              <h3 className="text-sm font-semibold text-[#F4F7F6] truncate">
                Live LangGraph Swarm
              </h3>
              <p className="text-[11px] text-[#929B9D] truncate">
                Pipeline Target: <span className="font-mono text-[#F4F7F6]">{symbol || "---"}</span>
              </p>
            </div>
          </div>

          <span
            className={`shrink-0 px-2.5 py-0.5 rounded-full text-[10px] font-mono font-semibold border ${
              isGenerating
                ? "bg-[#35C9E8]/15 text-[#35C9E8] border-[#35C9E8]/35"
                : completedCount === agents.length
                ? "bg-[#20DDA0]/15 text-[#20DDA0] border-[#20DDA0]/35"
                : failedCount > 0
                ? "bg-[#F06464]/15 text-[#F06464] border-[#F06464]/35"
                : "bg-[#191F22] text-[#929B9D] border-[rgba(244,247,246,0.1)]"
            }`}
          >
            {isGenerating ? "EXECUTING" : `${completedCount}/${agents.length} DONE`}
          </span>
        </div>

        {/* Overall Pipeline Progress Bar */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-[11px]">
            <span className="text-[#929B9D]">Overall Pipeline Progress</span>
            <span className="font-mono font-semibold text-[#F4F7F6]">{overallProgress}%</span>
          </div>
          <div className="h-2 w-full rounded-full bg-[#0B0D0F] border border-[rgba(244,247,246,0.06)] overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#20DDA0] to-[#35C9E8] transition-all duration-300"
              style={{ width: `${overallProgress}%` }}
            />
          </div>
        </div>
      </div>

      {/* Eight Specialized Agent Execution Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-1 gap-2.5">
        {agents.map((agent) => {
          const style = STATUS_STYLE[agent.status];
          return (
            <div
              key={agent.id}
              className={`rounded-xl bg-[#191F22] border ${style.cardBorder} p-3.5 transition-colors`}
            >
              <div className="flex items-start justify-between gap-2 mb-1.5">
                <div className="flex items-center gap-2 min-w-0">
                  {style.icon}
                  <span className="text-xs font-semibold text-[#F4F7F6] truncate">
                    {agent.id}. {agent.name}
                  </span>
                </div>
                <span
                  className={`shrink-0 px-2 py-0.5 rounded-md text-[10px] font-medium border ${style.badge}`}
                >
                  {style.label}
                </span>
              </div>

              <p className="text-[11px] text-[#929B9D] leading-snug mb-2.5">
                {agent.note || agent.description}
              </p>

              <div className="flex items-center gap-2">
                <div className="h-1.5 flex-1 rounded-full bg-[#0B0D0F] overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${style.bar}`}
                    style={{ width: `${agent.progress}%` }}
                  />
                </div>
                <span className="text-[10px] font-mono text-[#929B9D] w-8 text-right tabular-nums">
                  {agent.progress}%
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </aside>
  );
}
