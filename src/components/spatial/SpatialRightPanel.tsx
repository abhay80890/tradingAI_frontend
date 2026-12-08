"use client";

import { useState } from "react";
import {
  Check,
  Plus,
  Calendar as CalendarIcon,
  BellRing,
  Clock,
  MessageSquare,
} from "lucide-react";

type TaskItem = {
  id: number;
  title: string;
  tag: string;
  done: boolean;
};

type CalendarEvent = {
  id: number;
  day: string;
  dateNum: string;
  title: string;
  time: string;
  impact: "high" | "medium";
};

const INITIAL_TASKS: TaskItem[] = [
  { id: 1, title: "Review MSFT LangGraph report", tag: "Research", done: true },
  { id: 2, title: "Set TSLA trailing stop at 8%", tag: "Risk", done: false },
  { id: 3, title: "Upload Q4 NVDA 10-Q filing", tag: "RAG", done: false },
];

const WEEK_DAYS = [
  { label: "Mon", num: "30" },
  { label: "Tue", num: "01" },
  { label: "Wed", num: "02" },
  { label: "Thu", num: "03" },
  { label: "Fri", num: "04" },
];

const UPCOMING_EVENTS: CalendarEvent[] = [
  { id: 1, day: "Today", dateNum: "Dec 01", title: "AAPL Supply Chain Note", time: "16:30 EST", impact: "medium" },
  { id: 2, day: "Wed",   dateNum: "Dec 02", title: "Fed Beige Book Release", time: "14:00 EST", impact: "high" },
];

const REMINDERS = [
  { id: 1, text: "Rebalance tech allocation before Friday close", due: "In 2h", urgent: true },
  { id: 2, text: "Verify Alpha Vantage API daily call quota", due: "18:00", urgent: false },
];

export default function SpatialRightPanel() {
  const [tasks, setTasks] = useState<TaskItem[]>(INITIAL_TASKS);
  const [newTask, setNewTask] = useState("");
  const [selectedDay, setSelectedDay] = useState("01");
  const [mutedAlerts, setMutedAlerts] = useState<number[]>([]);

  const completedCount = tasks.filter((t) => t.done).length;
  const progressPct = tasks.length > 0 ? Math.round((completedCount / tasks.length) * 100) : 0;

  const toggleTask = (id: number) => {
    setTasks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, done: !t.done } : t))
    );
  };

  const handleAddTask = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newTask.trim();
    if (!trimmed) return;
    setTasks((prev) => [
      ...prev,
      { id: Date.now(), title: trimmed, tag: "Desk", done: false },
    ]);
    setNewTask("");
  };

  const toggleReminder = (id: number) => {
    setMutedAlerts((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  return (
    <aside className="flex flex-col gap-4 w-full">
      {/* 1. Market Calendar & Upcoming Catalysts */}
      <section className="spatial-glass rounded-2xl p-5">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2.5">
            <div className="h-8 w-8 rounded-xl bg-[#191F22] border border-[rgba(244,247,246,0.08)] flex items-center justify-center">
              <CalendarIcon className="h-4 w-4 text-[#35C9E8]" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-[#F4F7F6]">Market Calendar</h3>
              <p className="text-[11px] text-[#929B9D]">December 2026</p>
            </div>
          </div>
          <span className="text-[10px] font-mono uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-[#35C9E8]/15 text-[#35C9E8] border border-[#35C9E8]/30">
            2 Events
          </span>
        </div>

        {/* Mini Week Strip */}
        <div className="grid grid-cols-5 gap-1.5 mb-4">
          {WEEK_DAYS.map((d) => {
            const isSelected = selectedDay === d.num;
            return (
              <button
                key={d.num}
                type="button"
                onClick={() => setSelectedDay(d.num)}
                className={`flex flex-col items-center py-2 rounded-xl transition-colors ${
                  isSelected
                    ? "bg-[#20DDA0]/15 border border-[#20DDA0]/40 text-[#F4F7F6]"
                    : "bg-[#191F22]/70 border border-transparent text-[#929B9D] hover:text-[#F4F7F6]"
                }`}
              >
                <span className="text-[10px] uppercase">{d.label}</span>
                <span className="text-xs font-mono font-semibold mt-0.5">{d.num}</span>
              </button>
            );
          })}
        </div>

        {/* Upcoming Events List */}
        <div className="space-y-2">
          {UPCOMING_EVENTS.map((ev) => (
            <div
              key={ev.id}
              className="flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl bg-[#191F22] border border-[rgba(244,247,246,0.07)] spatial-hover"
            >
              <div className="min-w-0">
                <p className="text-xs font-medium text-[#F4F7F6] truncate">{ev.title}</p>
                <p className="text-[10px] text-[#929B9D] font-mono mt-0.5">
                  {ev.day} · {ev.time}
                </p>
              </div>
              <span
                className={`shrink-0 h-2 w-2 rounded-full ${
                  ev.impact === "high" ? "bg-[#35C9E8]" : "bg-[#20DDA0]"
                }`}
                title={`${ev.impact} impact`}
              />
            </div>
          ))}
        </div>
      </section>

      {/* 2. Trading Task Manager */}
      <section className="spatial-glass rounded-2xl p-5">
        <div className="flex items-center justify-between mb-3">
          <div>
            <h3 className="text-sm font-semibold text-[#F4F7F6]">Trading Tasks</h3>
            <p className="text-[11px] text-[#929B9D]">
              {completedCount} of {tasks.length} completed
            </p>
          </div>
          <span className="text-xs font-mono font-semibold text-[#20DDA0]">
            {progressPct}%
          </span>
        </div>

        <div className="h-1.5 w-full rounded-full bg-[#0B0D0F] overflow-hidden mb-4">
          <div
            className="h-full rounded-full bg-[#20DDA0] transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>

        <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
          {tasks.map((task) => (
            <button
              key={task.id}
              type="button"
              onClick={() => toggleTask(task.id)}
              className="w-full text-left flex items-center gap-3 px-3 py-2.5 rounded-xl bg-[#191F22] hover:bg-[#191F22]/80 border border-[rgba(244,247,246,0.07)] transition-colors"
            >
              <span
                className={`h-4 w-4 rounded-md flex items-center justify-center shrink-0 border transition-colors ${
                  task.done
                    ? "bg-[#20DDA0] border-[#20DDA0] text-[#071913]"
                    : "border-[#929B9D]/40 bg-transparent"
                }`}
              >
                {task.done && <Check className="h-3 w-3 stroke-[3]" />}
              </span>
              <span
                className={`text-xs flex-1 truncate ${
                  task.done ? "line-through text-[#929B9D]/60" : "text-[#F4F7F6]"
                }`}
              >
                {task.title}
              </span>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-[#0B0D0F] text-[#929B9D]">
                {task.tag}
              </span>
            </button>
          ))}
        </div>

        <form onSubmit={handleAddTask} className="mt-3 flex items-center gap-2">
          <input
            type="text"
            value={newTask}
            onChange={(e) => setNewTask(e.target.value)}
            placeholder="Add trading task..."
            className="flex-1 bg-[#191F22] border border-[rgba(244,247,246,0.1)] rounded-xl px-3 py-2 text-xs text-[#F4F7F6] placeholder:text-[#929B9D]/60 focus:outline-none focus:border-[#20DDA0]"
          />
          <button
            type="submit"
            aria-label="Add task"
            className="h-8 w-8 rounded-xl bg-[#20DDA0]/15 border border-[#20DDA0]/35 text-[#20DDA0] hover:bg-[#20DDA0]/25 flex items-center justify-center transition-colors shrink-0"
          >
            <Plus className="h-4 w-4" />
          </button>
        </form>
      </section>

      {/* 3. Reminders & Desk Notes */}
      <section className="spatial-glass rounded-2xl p-4 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <BellRing className="h-4 w-4 text-[#35C9E8]" />
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#F4F7F6]">
              Reminders &amp; Desk
            </h3>
          </div>
          <span className="text-[10px] text-[#929B9D] font-mono">Tap to ack</span>
        </div>

        <div className="space-y-2">
          {REMINDERS.map((r) => {
            const ack = mutedAlerts.includes(r.id);
            return (
              <button
                key={r.id}
                type="button"
                onClick={() => toggleReminder(r.id)}
                className={`w-full text-left flex items-start justify-between gap-2.5 px-3 py-2 rounded-xl border transition-colors ${
                  ack
                    ? "bg-[#0B0D0F]/40 border-[rgba(244,247,246,0.05)] opacity-55"
                    : "bg-[#191F22] border-[rgba(244,247,246,0.08)] hover:border-[#35C9E8]/30"
                }`}
              >
                <p className={`text-xs leading-snug ${ack ? "line-through text-[#929B9D]" : "text-[#F4F7F6]"}`}>
                  {r.text}
                </p>
                <span
                  className={`shrink-0 inline-flex items-center gap-1 text-[10px] font-mono px-2 py-0.5 rounded-full ${
                    r.urgent
                      ? "bg-[#35C9E8]/15 text-[#35C9E8]"
                      : "bg-[#0B0D0F] text-[#929B9D]"
                  }`}
                >
                  <Clock className="h-2.5 w-2.5" />
                  {r.due}
                </span>
              </button>
            );
          })}
        </div>

        <div className="flex items-start gap-2.5 pt-2.5 border-t border-[rgba(244,247,246,0.08)]">
          <div className="h-7 w-7 rounded-full bg-[#20DDA0]/15 border border-[#20DDA0]/30 flex items-center justify-center shrink-0">
            <MessageSquare className="h-3.5 w-3.5 text-[#20DDA0]" />
          </div>
          <div className="min-w-0">
            <p className="text-[11px] font-semibold text-[#F4F7F6]">Risk Agent · 2m ago</p>
            <p className="text-[11px] text-[#929B9D] leading-relaxed">
              Portfolio beta remains below 1.12; cash reserve optimal for dips.
            </p>
          </div>
        </div>
      </section>
    </aside>
  );
}
