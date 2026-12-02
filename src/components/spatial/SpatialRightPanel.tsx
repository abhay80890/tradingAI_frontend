"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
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
  { label: "Tue", num: "01", active: true },
  { label: "Wed", num: "02" },
  { label: "Thu", num: "03" },
  { label: "Fri", num: "04" },
];

const UPCOMING_EVENTS: CalendarEvent[] = [
  { id: 1, day: "Today", dateNum: "Dec 01", title: "AAPL Supply Chain Note", time: "16:30 EST", impact: "medium" },
  { id: 2, day: "Wed", dateNum: "Dec 02", title: "Fed Beige Book Release", time: "14:00 EST", impact: "high" },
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
      {/* 1. Independent Calendar & Upcoming Catalysts Widget */}
      <motion.section
        initial={{ opacity: 0, x: 18 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.45, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
        className="spatial-glass rounded-[26px] p-5"
      >
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-xl bg-white/[0.07] border border-white/12 flex items-center justify-center">
              <CalendarIcon className="h-4 w-4 text-[#e8945a]" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-white">Market Calendar</h3>
              <p className="text-[11px] text-white/60">December 2026</p>
            </div>
          </div>
          <span className="text-[10px] font-mono uppercase tracking-wider px-2.5 py-1 rounded-full bg-[#e8945a]/20 text-[#f6b88e] border border-[#e8945a]/30">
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
                className={`flex flex-col items-center py-2 rounded-2xl transition-all ${
                  isSelected
                    ? "bg-[#34d399]/25 border border-[#34d399]/45 text-white shadow-[0_6px_18px_rgba(52,211,153,0.16)]"
                    : "bg-white/5 border border-transparent text-white/65 hover:bg-white/12 hover:text-white"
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
              className="flex items-center justify-between gap-3 px-3 py-2.5 rounded-2xl bg-white/[0.05] border border-white/[0.08] spatial-hover"
            >
              <div className="min-w-0">
                <p className="text-xs font-medium text-white truncate">{ev.title}</p>
                <p className="text-[10px] text-white/55 font-mono mt-0.5">
                  {ev.day} · {ev.time}
                </p>
              </div>
              <span
                className={`shrink-0 h-2 w-2 rounded-full ${
                  ev.impact === "high"
                    ? "bg-[#e8945a] shadow-[0_0_8px_#e8945a]"
                    : "bg-[#34d399] shadow-[0_0_8px_#34d399]"
                }`}
                title={`${ev.impact} impact`}
              />
            </div>
          ))}
        </div>
      </motion.section>

      {/* 2. Independent Floating Task Manager Widget */}
      <motion.section
        initial={{ opacity: 0, x: 18 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.45, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
        className="spatial-glass-soft rounded-[24px] p-5"
      >
        <div className="flex items-center justify-between mb-3">
          <div>
            <h3 className="text-sm font-semibold text-white">Trading Tasks</h3>
            <p className="text-[11px] text-white/60">
              {completedCount} of {tasks.length} completed
            </p>
          </div>
          <span className="text-xs font-mono font-semibold text-[#34d399]">
            {progressPct}%
          </span>
        </div>

        {/* Thin Emerald Progress Bar */}
        <div className="h-1.5 w-full rounded-full bg-white/10 overflow-hidden mb-4">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${progressPct}%` }}
            transition={{ duration: 0.4, ease: "easeOut" }}
            className="h-full rounded-full bg-[#34d399]"
          />
        </div>

        {/* Interactive Checklist */}
        <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
          <AnimatePresence initial={false}>
            {tasks.map((task) => (
              <motion.button
                key={task.id}
                type="button"
                layout
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                onClick={() => toggleTask(task.id)}
                className="w-full text-left flex items-center gap-3 px-3 py-2.5 rounded-2xl bg-white/[0.05] hover:bg-white/[0.09] border border-white/[0.08] transition-colors"
              >
                <span
                  className={`h-4 w-4 rounded-md flex items-center justify-center shrink-0 border transition-colors ${
                    task.done
                      ? "bg-[#34d399] border-[#34d399] text-[#11241c]"
                      : "border-white/35 bg-transparent"
                  }`}
                >
                  {task.done && <Check className="h-3 w-3 stroke-[3]" />}
                </span>
                <span
                  className={`text-xs flex-1 truncate ${
                    task.done ? "line-through text-white/45" : "text-white/90"
                  }`}
                >
                  {task.title}
                </span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-white/10 text-white/65">
                  {task.tag}
                </span>
              </motion.button>
            ))}
          </AnimatePresence>
        </div>

        {/* Inline Add Task */}
        <form onSubmit={handleAddTask} className="mt-3 flex items-center gap-2">
          <input
            type="text"
            value={newTask}
            onChange={(e) => setNewTask(e.target.value)}
            placeholder="Add trading task..."
            className="flex-1 bg-black/25 border border-white/12 rounded-xl px-3 py-2 text-xs text-white placeholder:text-white/40 focus:outline-none focus:border-[#34d399]"
          />
          <button
            type="submit"
            aria-label="Add task"
            className="h-8 w-8 rounded-xl bg-[#34d399]/25 border border-[#34d399]/40 text-[#6ee7b7] hover:bg-[#34d399]/35 flex items-center justify-center transition-colors shrink-0"
          >
            <Plus className="h-4 w-4" />
          </button>
        </form>
      </motion.section>

      {/* 3. Compact Reminders & Desk Message Widget */}
      <motion.section
        initial={{ opacity: 0, x: 18 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.45, delay: 0.28, ease: [0.16, 1, 0.3, 1] }}
        className="spatial-glass rounded-[22px] p-4 space-y-3"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <BellRing className="h-4 w-4 text-[#e8945a]" />
            <h3 className="text-xs font-semibold uppercase tracking-wider text-white/85">
              Reminders & Desk
            </h3>
          </div>
          <span className="text-[10px] text-white/55 font-mono">Tap to ack</span>
        </div>

        <div className="space-y-2">
          {REMINDERS.map((r) => {
            const ack = mutedAlerts.includes(r.id);
            return (
              <button
                key={r.id}
                type="button"
                onClick={() => toggleReminder(r.id)}
                className={`w-full text-left flex items-start justify-between gap-2.5 px-3 py-2 rounded-xl border transition-all ${
                  ack
                    ? "bg-white/[0.02] border-white/[0.06] opacity-50"
                    : "bg-white/[0.05] border-white/[0.10] hover:bg-white/[0.09]"
                }`}
              >
                <p className={`text-xs leading-snug ${ack ? "line-through text-white/60" : "text-white/90"}`}>
                  {r.text}
                </p>
                <span
                  className={`shrink-0 inline-flex items-center gap-1 text-[10px] font-mono px-2 py-0.5 rounded-full ${
                    r.urgent
                      ? "bg-[#e8945a]/25 text-[#f6b88e]"
                      : "bg-white/10 text-white/70"
                  }`}
                >
                  <Clock className="h-2.5 w-2.5" />
                  {r.due}
                </span>
              </button>
            );
          })}
        </div>

        {/* Compact Desk Message Card */}
        <div className="flex items-start gap-2.5 pt-2 border-t border-white/15">
          <div className="h-7 w-7 rounded-full bg-[#34d399]/20 border border-[#34d399]/35 flex items-center justify-center shrink-0">
            <MessageSquare className="h-3.5 w-3.5 text-[#34d399]" />
          </div>
          <div className="min-w-0">
            <p className="text-[11px] font-semibold text-white">Risk Agent · 2m ago</p>
            <p className="text-[11px] text-white/65 leading-relaxed">
              Portfolio beta remains below 1.12; cash reserve optimal for dips.
            </p>
          </div>
        </div>
      </motion.section>
    </aside>
  );
}
