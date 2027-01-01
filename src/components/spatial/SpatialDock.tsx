"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Search,
  CandlestickChart,
  Briefcase,
  FileText,
  Settings,
  Zap,
  PanelLeftOpen,
  PanelLeftClose,
  X,
  Check,
  LogIn,
  LogOut,
  Menu,
} from "lucide-react";
import {
  AUTH_CHANGED_EVENT,
  FinPilotUser,
  clearStoredAuth,
  getStoredAuth,
} from "@/lib/auth";

type NavItem = {
  id: string;
  href: string;
  label: string;
  subtitle: string;
  icon: React.ElementType;
};

const NAV_ITEMS: NavItem[] = [
  { id: "dashboard", href: "/",                  label: "Dashboard",   subtitle: "Market Overview",  icon: LayoutDashboard },
  { id: "research",  href: "/research",          label: "AI Research", subtitle: "8-Agent Swarm",    icon: Search },
  { id: "trading",   href: "/trading",           label: "Trading",     subtitle: "Order Execution",  icon: CandlestickChart },
  { id: "portfolio", href: "/trading#holdings",  label: "Portfolio",   subtitle: "Positions & P&L",  icon: Briefcase },
  { id: "reports",   href: "/documents",         label: "Reports",     subtitle: "RAG & Filings",    icon: FileText },
];

export default function SpatialDock() {
  const pathname = usePathname();
  const [expanded, setExpanded] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [autoStream, setAutoStream] = useState(true);
  const [defaultTicker, setDefaultTicker] = useState("MSFT");
  const [savedNotice, setSavedNotice] = useState(false);
  const [authUser, setAuthUser] = useState<FinPilotUser | null>(null);

  useEffect(() => {
    try {
      const savedTicker = localStorage.getItem("finpilot_default_ticker");
      const savedStream = localStorage.getItem("finpilot_auto_stream");
      if (savedTicker) setDefaultTicker(savedTicker);
      if (savedStream !== null) setAutoStream(savedStream === "true");
    } catch {
      // Ignore storage access restrictions
    }

    const syncAuth = () => {
      const { token, user } = getStoredAuth();
      setAuthUser(token ? user : null);
    };
    syncAuth();

    // Verify stored JWT silently against /auth/me
    const { token } = getStoredAuth();
    if (token) {
      fetch("/api/backend/v1/workspace/auth/me", {
        headers: { Authorization: `Bearer ${token}` },
      })
        .then((res) => {
          if (res.status === 401) {
            clearStoredAuth();
            return null;
          }
          return res.json();
        })
        .then((json) => {
          if (json?.status === "success" && json.data) {
            setAuthUser(json.data);
          }
        })
        .catch(() => {
          // Keep locally cached profile if offline
        });
    }

    window.addEventListener(AUTH_CHANGED_EVENT, syncAuth);
    return () => window.removeEventListener(AUTH_CHANGED_EVENT, syncAuth);
  }, []);

  const savePreferences = (e: React.FormEvent) => {
    e.preventDefault();
    try {
      localStorage.setItem("finpilot_default_ticker", defaultTicker.trim().toUpperCase() || "MSFT");
      localStorage.setItem("finpilot_auto_stream", String(autoStream));
      window.dispatchEvent(new Event("finpilot-settings-changed"));
    } catch {
      // Ignore storage access restrictions
    }
    setSavedNotice(true);
    setTimeout(() => {
      setSavedNotice(false);
      setSettingsOpen(false);
    }, 800);
  };

  const isNavActive = (item: NavItem) => {
    if (item.id === "portfolio") return false;
    return pathname === item.href;
  };

  return (
    <>
      {/* ─── Desktop Collapsible Institutional Sidebar (76px collapsed) ─── */}
      <aside
        aria-label="Primary navigation sidebar"
        style={{ width: expanded ? 216 : 76 }}
        className="hidden lg:flex flex-col justify-between shrink-0 py-4 px-2.5 rounded-2xl spatial-glass transition-[width] duration-200 ease-out relative z-30 select-none h-[calc(100vh-112px)] sticky top-5"
      >
        {/* Brand Header */}
        <div className="flex flex-col items-center pb-4 border-b border-[rgba(244,247,246,0.08)]">
          <Link
            href="/"
            className={`flex items-center gap-3 w-full px-1.5 ${
              expanded ? "justify-start" : "justify-center"
            }`}
            aria-label="FinPilot AI Home"
          >
            <div className="h-10 w-10 shrink-0 rounded-xl bg-[#20DDA0]/15 border border-[#20DDA0]/35 flex items-center justify-center">
              <Zap className="h-5 w-5 text-[#20DDA0]" strokeWidth={2.2} />
            </div>
            {expanded && (
              <div className="overflow-hidden whitespace-nowrap">
                <p className="text-sm font-semibold tracking-tight text-[#F4F7F6]">
                  Fin<span className="text-[#20DDA0]">Pilot</span>
                </p>
                <p className="text-[10px] uppercase tracking-[0.18em] text-[#929B9D]">
                  Terminal AI
                </p>
              </div>
            )}
          </Link>
        </div>

        {/* Navigation Links */}
        <nav className="flex flex-col gap-1.5 py-4 flex-1">
          {NAV_ITEMS.map((item) => {
            const active = isNavActive(item);
            const Icon = item.icon;
            return (
              <Link
                key={item.id}
                href={item.href}
                title={expanded ? undefined : `${item.label} — ${item.subtitle}`}
                aria-label={item.label}
                className={`group relative flex items-center gap-3 rounded-xl px-3 py-2.5 transition-colors duration-150 ${
                  expanded ? "justify-start" : "justify-center"
                } ${
                  active
                    ? "bg-[#191F22] text-[#F4F7F6] border border-[#20DDA0]/30"
                    : "text-[#929B9D] hover:text-[#F4F7F6] hover:bg-[#191F22]/70 border border-transparent"
                }`}
              >
                {active && (
                  <span className="absolute left-0 top-1/2 -translate-y-1/2 h-5 w-[3px] rounded-r-full bg-[#20DDA0]" />
                )}
                <Icon
                  className={`h-[18px] w-[18px] shrink-0 ${
                    active ? "text-[#20DDA0]" : "group-hover:text-[#F4F7F6]"
                  }`}
                />
                {expanded && (
                  <div className="overflow-hidden whitespace-nowrap">
                    <p className="text-xs font-semibold leading-tight">{item.label}</p>
                    <p className="text-[10px] text-[#929B9D]">{item.subtitle}</p>
                  </div>
                )}
              </Link>
            );
          })}

          {/* Settings Trigger */}
          <button
            type="button"
            onClick={() => setSettingsOpen(true)}
            title={expanded ? undefined : "Settings — Terminal Preferences"}
            aria-label="Settings"
            className={`group relative flex items-center gap-3 rounded-xl px-3 py-2.5 transition-colors duration-150 text-[#929B9D] hover:text-[#F4F7F6] hover:bg-[#191F22]/70 border border-transparent ${
              expanded ? "justify-start" : "justify-center"
            }`}
          >
            <Settings className="h-[18px] w-[18px] shrink-0 group-hover:text-[#35C9E8]" />
            {expanded && (
              <div className="overflow-hidden whitespace-nowrap text-left">
                <p className="text-xs font-semibold leading-tight">Settings</p>
                <p className="text-[10px] text-[#929B9D]">Preferences</p>
              </div>
            )}
          </button>
        </nav>

        {/* Bottom Account & Collapse / Expand Controls */}
        <div className="pt-3 border-t border-[rgba(244,247,246,0.08)] space-y-1.5">
          {authUser ? (
            <button
              type="button"
              onClick={() => clearStoredAuth()}
              title={expanded ? undefined : `Signed in as ${authUser.name} — Click to sign out`}
              aria-label="Sign out"
              className={`flex items-center gap-2.5 rounded-xl px-3 py-2 w-full text-[#F4F7F6] hover:text-[#F06464] hover:bg-[#F06464]/10 transition-colors ${
                expanded ? "justify-between" : "justify-center"
              }`}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="h-6 w-6 rounded-lg bg-[#20DDA0]/15 border border-[#20DDA0]/35 text-[10px] font-mono font-bold text-[#20DDA0] flex items-center justify-center shrink-0">
                  {authUser.name.slice(0, 2).toUpperCase()}
                </span>
                {expanded && (
                  <div className="text-left min-w-0">
                    <p className="text-xs font-semibold truncate">{authUser.name}</p>
                    <p className="text-[10px] text-[#929B9D] truncate">{authUser.email}</p>
                  </div>
                )}
              </div>
              {expanded && <LogOut className="h-3.5 w-3.5 shrink-0" />}
            </button>
          ) : (
            <Link
              href="/login"
              title={expanded ? undefined : "Sign In / Account"}
              aria-label="Sign In"
              className={`flex items-center gap-2.5 rounded-xl px-3 py-2 w-full transition-colors ${
                expanded ? "justify-start" : "justify-center"
              } ${
                pathname === "/login"
                  ? "bg-[#20DDA0]/15 text-[#20DDA0] border border-[#20DDA0]/30"
                  : "text-[#929B9D] hover:text-[#20DDA0] hover:bg-[#191F22] border border-transparent"
              }`}
            >
              <LogIn className="h-4 w-4 shrink-0" />
              {expanded && (
                <span className="text-xs font-semibold whitespace-nowrap">Sign In</span>
              )}
            </Link>
          )}

          <button
            type="button"
            onClick={() => setExpanded((prev) => !prev)}
            aria-label={expanded ? "Collapse sidebar" : "Expand sidebar"}
            className={`flex items-center gap-2.5 rounded-xl px-3 py-2.5 w-full text-[#929B9D] hover:text-[#F4F7F6] hover:bg-[#191F22] transition-colors ${
              expanded ? "justify-start" : "justify-center"
            }`}
          >
            {expanded ? (
              <PanelLeftClose className="h-4 w-4 shrink-0" />
            ) : (
              <PanelLeftOpen className="h-4 w-4 shrink-0" />
            )}
            {expanded && (
              <span className="text-xs font-medium whitespace-nowrap">Collapse</span>
            )}
          </button>
        </div>
      </aside>

      {/* ─── Tablet / Mobile Compact Navigation Bar + Drawer ───────────── */}
      <div className="lg:hidden space-y-2">
        <nav
          aria-label="Mobile navigation"
          className="flex items-center justify-between gap-2 px-3 py-2.5 rounded-2xl spatial-glass"
        >
          <Link href="/" className="flex items-center gap-2 shrink-0">
            <div className="h-8 w-8 rounded-lg bg-[#20DDA0]/15 border border-[#20DDA0]/35 flex items-center justify-center">
              <Zap className="h-4 w-4 text-[#20DDA0]" />
            </div>
            <span className="text-sm font-semibold text-[#F4F7F6]">
              Fin<span className="text-[#20DDA0]">Pilot</span>
            </span>
          </Link>

          <div className="flex items-center gap-1.5 shrink-0">
            <Link
              href="/research"
              className={`px-2.5 py-1.5 rounded-lg text-xs font-medium ${
                pathname === "/research"
                  ? "bg-[#191F22] text-[#20DDA0] border border-[#20DDA0]/30"
                  : "text-[#929B9D] hover:text-[#F4F7F6]"
              }`}
            >
              Research
            </Link>
            <Link
              href="/trading"
              className={`px-2.5 py-1.5 rounded-lg text-xs font-medium ${
                pathname === "/trading"
                  ? "bg-[#191F22] text-[#20DDA0] border border-[#20DDA0]/30"
                  : "text-[#929B9D] hover:text-[#F4F7F6]"
              }`}
            >
              Trade
            </Link>
            {authUser ? (
              <button
                type="button"
                onClick={() => clearStoredAuth()}
                aria-label="Sign out"
                className="px-2 py-1.5 rounded-lg text-[11px] font-mono font-bold text-[#20DDA0] bg-[#20DDA0]/12 border border-[#20DDA0]/30"
              >
                {authUser.name.slice(0, 2).toUpperCase()} · Out
              </button>
            ) : (
              <Link
                href="/login"
                className="px-2.5 py-1.5 rounded-lg text-xs font-semibold text-[#071913] bg-[#20DDA0]"
              >
                Sign In
              </Link>
            )}
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-expanded={mobileMenuOpen}
              aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
              className="p-2 rounded-lg bg-[#191F22] border border-[rgba(244,247,246,0.1)] text-[#F4F7F6]"
            >
              {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </nav>

        {mobileMenuOpen && (
          <div className="spatial-glass rounded-2xl p-3 grid grid-cols-2 gap-2">
            {NAV_ITEMS.map((item) => {
              const active = isNavActive(item);
              const Icon = item.icon;
              return (
                <Link
                  key={item.id}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-medium border transition-colors ${
                    active
                      ? "bg-[#191F22] text-[#F4F7F6] border-[#20DDA0]/35"
                      : "bg-[#0B0D0F]/60 text-[#929B9D] border-[rgba(244,247,246,0.08)] hover:text-[#F4F7F6]"
                  }`}
                >
                  <Icon className={`h-4 w-4 shrink-0 ${active ? "text-[#20DDA0]" : ""}`} />
                  <span>{item.label}</span>
                </Link>
              );
            })}
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                setSettingsOpen(true);
              }}
              className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-medium bg-[#0B0D0F]/60 text-[#929B9D] border border-[rgba(244,247,246,0.08)] hover:text-[#F4F7F6]"
            >
              <Settings className="h-4 w-4 shrink-0 text-[#35C9E8]" />
              <span>Settings</span>
            </button>
          </div>
        )}
      </div>

      {/* ─── Terminal Settings Modal ────────────────────────────────────── */}
      {settingsOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Terminal Settings"
        >
          <form
            onSubmit={savePreferences}
            className="w-full max-w-md rounded-2xl bg-[#121619] border border-[rgba(244,247,246,0.12)] p-6 space-y-5 shadow-2xl"
          >
            <div className="flex items-center justify-between pb-3 border-b border-[rgba(244,247,246,0.08)]">
              <div>
                <h3 className="text-base font-semibold text-[#F4F7F6]">Terminal Settings</h3>
                <p className="text-xs text-[#929B9D]">Configure FinPilot AI research preferences.</p>
              </div>
              <button
                type="button"
                onClick={() => setSettingsOpen(false)}
                aria-label="Close settings"
                className="p-1.5 rounded-lg text-[#929B9D] hover:text-[#F4F7F6] hover:bg-[#191F22]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-[#929B9D] mb-1.5">
                  Default Watch Ticker
                </label>
                <input
                  type="text"
                  value={defaultTicker}
                  onChange={(e) => setDefaultTicker(e.target.value.toUpperCase())}
                  className="w-full rounded-xl bg-[#191F22] border border-[rgba(244,247,246,0.12)] px-3.5 py-2.5 text-sm font-mono text-[#F4F7F6] focus:outline-none focus:border-[#20DDA0]"
                />
              </div>

              <label className="flex items-center justify-between gap-3 p-3.5 rounded-xl bg-[#191F22] border border-[rgba(244,247,246,0.08)] cursor-pointer">
                <div>
                  <p className="text-xs font-medium text-[#F4F7F6]">Live Market Indicators</p>
                  <p className="text-[11px] text-[#929B9D]">Show market percentage pulse in bottom dock</p>
                </div>
                <input
                  type="checkbox"
                  checked={autoStream}
                  onChange={(e) => setAutoStream(e.target.checked)}
                  className="h-4 w-4 accent-[#20DDA0]"
                />
              </label>

              <div className="p-3.5 rounded-xl bg-[#0B0D0F] border border-[rgba(244,247,246,0.07)] text-xs space-y-1">
                <p className="text-[#929B9D]">Backend Orchestrator</p>
                <p className="font-mono text-[#20DDA0]">LangGraph 8-Agent Pipeline · FastAPI</p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setSettingsOpen(false)}
                className="px-4 py-2 rounded-xl text-xs font-medium text-[#929B9D] hover:text-[#F4F7F6] bg-[#191F22]"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-[#20DDA0] hover:bg-[#3ee8b2] text-[#071913]"
              >
                {savedNotice ? <Check className="h-3.5 w-3.5" /> : null}
                {savedNotice ? "Saved" : "Save Preferences"}
              </button>
            </div>
          </form>
        </div>
      )}
    </>
  );
}
