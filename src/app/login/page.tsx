"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ShieldCheck,
  Mail,
  Lock,
  User,
  Eye,
  EyeOff,
  Loader2,
  AlertCircle,
  Sparkles,
  ArrowRight,
  Zap,
} from "lucide-react";
import { setStoredAuth } from "@/lib/auth";

type AuthMode = "login" | "register";
type RiskProfile = "conservative" | "moderate" | "aggressive";

const WORKSPACE_AUTH_BASE = "/api/backend/v1/workspace/auth";

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<AuthMode>("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [riskProfile, setRiskProfile] = useState<RiskProfile>("moderate");
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorText, setErrorText] = useState<string | null>(null);

  const fillDemoAccount = () => {
    setMode("login");
    setEmail("trader@finpilot.ai");
    setPassword("FinPilot2026!");
    setErrorText(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    setErrorText(null);

    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !password) {
      setErrorText("Please enter both email and password.");
      return;
    }
    if (mode === "register" && password.length < 8) {
      setErrorText("Password must be at least 8 characters long.");
      return;
    }

    setIsSubmitting(true);
    try {
      const endpoint = mode === "login" ? `${WORKSPACE_AUTH_BASE}/login` : `${WORKSPACE_AUTH_BASE}/register`;
      const payload =
        mode === "login"
          ? { email: cleanEmail, password }
          : {
              email: cleanEmail,
              password,
              name: name.trim() || cleanEmail.split("@")[0],
              risk_preference: riskProfile,
            };

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json();

      if (!res.ok || json.status !== "success" || !json.data?.access_token) {
        const detailMsg = Array.isArray(json.detail)
          ? json.detail[0]?.msg
          : json.detail || json.message;
        throw new Error(detailMsg || "Authentication failed.");
      }

      setStoredAuth(json.data.access_token, json.data.user);
      router.push("/");
    } catch (err) {
      setErrorText(err instanceof Error ? err.message : "Unable to authenticate.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-140px)] flex items-center justify-center py-6">
      <div className="w-full max-w-4xl grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Left Institutional Brief Card */}
        <section className="lg:col-span-5 spatial-glass rounded-2xl p-6 sm:p-7 flex flex-col justify-between gap-6">
          <div className="space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="h-10 w-10 rounded-xl bg-[#20DDA0]/15 border border-[#20DDA0]/35 flex items-center justify-center">
                <Zap className="h-5 w-5 text-[#20DDA0]" />
              </div>
              <div>
                <p className="text-base font-bold text-[#F4F7F6]">
                  Fin<span className="text-[#20DDA0]">Pilot</span> AI
                </p>
                <p className="text-[10px] uppercase tracking-[0.18em] text-[#929B9D]">
                  Institutional Desk
                </p>
              </div>
            </div>

            <div className="space-y-2 pt-2">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#191F22] border border-[rgba(244,247,246,0.1)] text-[11px] font-medium text-[#35C9E8]">
                <ShieldCheck className="h-3.5 w-3.5" />
                JWT Session Protection
              </div>
              <h1 className="text-2xl font-bold tracking-tight text-[#F4F7F6]">
                Access Your AI Trading Terminal
              </h1>
              <p className="text-xs sm:text-sm text-[#929B9D] leading-relaxed">
                Sign in to sync your trader profile, risk allocation preference, 8-agent LangGraph briefings, and paper ledger.
              </p>
            </div>
          </div>

          <div className="space-y-3 pt-4 border-t border-[rgba(244,247,246,0.08)]">
            <div className="p-3.5 rounded-xl bg-[#191F22] border border-[rgba(244,247,246,0.08)] space-y-1.5">
              <p className="text-[11px] font-semibold text-[#F4F7F6] flex items-center gap-1.5">
                <Sparkles className="h-3.5 w-3.5 text-[#20DDA0]" />
                Quick Demo Access
              </p>
              <p className="text-[11px] font-mono text-[#929B9D]">
                trader@finpilot.ai · FinPilot2026!
              </p>
              <button
                type="button"
                onClick={fillDemoAccount}
                className="mt-1 inline-flex items-center gap-1.5 text-xs font-semibold text-[#20DDA0] hover:underline"
              >
                Fill Demo Credentials
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>

            <Link
              href="/"
              className="block text-center text-xs text-[#929B9D] hover:text-[#F4F7F6] transition-colors"
            >
              Return to Market Overview →
            </Link>
          </div>
        </section>

        {/* Right Sign In / Create Account Form */}
        <section className="lg:col-span-7 spatial-glass rounded-2xl p-6 sm:p-7 flex flex-col justify-between gap-6">
          <div>
            {/* Mode Toggle */}
          <div className="flex p-1 bg-[#0B0D0F] border border-[rgba(244,247,246,0.08)] rounded-xl mb-6">
            {([
              { id: "login", label: "Sign In" },
              { id: "register", label: "Create Account" },
            ] as const).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setMode(tab.id);
                  setErrorText(null);
                }}
                className={`flex-1 py-2 text-xs font-semibold rounded-lg transition-colors ${
                  mode === tab.id
                    ? "bg-[#191F22] text-[#20DDA0] border border-[#20DDA0]/30"
                    : "text-[#929B9D] hover:text-[#F4F7F6] border border-transparent"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === "register" && (
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-[#929B9D]">Full Name</label>
                <div className="relative">
                  <User className="h-4 w-4 text-[#929B9D] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Alex Mercer"
                    required
                    className="w-full rounded-xl bg-[#191F22] border border-[rgba(244,247,246,0.12)] pl-10 pr-4 py-2.5 text-sm text-[#F4F7F6] placeholder:text-[#929B9D]/60 focus:outline-none focus:border-[#20DDA0]"
                  />
                </div>
              </div>
            )}

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-[#929B9D]">Email Address</label>
              <div className="relative">
                <Mail className="h-4 w-4 text-[#929B9D] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="trader@finpilot.ai"
                  required
                  className="w-full rounded-xl bg-[#191F22] border border-[rgba(244,247,246,0.12)] pl-10 pr-4 py-2.5 text-sm text-[#F4F7F6] placeholder:text-[#929B9D]/60 focus:outline-none focus:border-[#20DDA0]"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-[#929B9D]">
                Password {mode === "register" ? "(min 8 characters)" : ""}
              </label>
              <div className="relative">
                <Lock className="h-4 w-4 text-[#929B9D] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  required
                  minLength={mode === "register" ? 8 : 1}
                  className="w-full rounded-xl bg-[#191F22] border border-[rgba(244,247,246,0.12)] pl-10 pr-10 py-2.5 text-sm text-[#F4F7F6] placeholder:text-[#929B9D]/60 focus:outline-none focus:border-[#20DDA0]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#929B9D] hover:text-[#F4F7F6]"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {mode === "register" && (
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-[#929B9D]">Risk Allocation Profile</label>
                <div className="grid grid-cols-3 gap-2">
                  {(["conservative", "moderate", "aggressive"] as RiskProfile[]).map((level) => (
                    <button
                      key={level}
                      type="button"
                      onClick={() => setRiskProfile(level)}
                      className={`py-2 rounded-xl text-xs font-medium capitalize border transition-colors ${
                        riskProfile === level
                          ? "bg-[#20DDA0]/15 text-[#20DDA0] border-[#20DDA0]/40"
                          : "bg-[#191F22] text-[#929B9D] border-[rgba(244,247,246,0.08)] hover:text-[#F4F7F6]"
                      }`}
                    >
                      {level}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {errorText && (
              <div className="flex items-start gap-2 px-3.5 py-2.5 rounded-xl bg-[#F06464]/15 border border-[#F06464]/30 text-xs text-[#F06464]">
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                <span>{errorText}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-semibold bg-[#20DDA0] hover:bg-[#3ee8b2] text-[#071913] transition-colors disabled:opacity-50"
            >
              {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
              {isSubmitting
                ? "Authenticating..."
                : mode === "login"
                ? "Sign In to Terminal"
                : "Create FinPilot Account"}
            </button>
          </form>
          </div>

          <div className="pt-4 border-t border-[rgba(244,247,246,0.08)] grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-[11px]">
            <div className="rounded-xl bg-[#0B0D0F]/65 border border-[rgba(244,247,246,0.07)] px-3 py-2.5">
              <p className="font-semibold text-[#20DDA0]">Live SSE Swarm</p>
              <p className="text-[#929B9D] mt-0.5">8-agent streaming research</p>
            </div>
            <div className="rounded-xl bg-[#0B0D0F]/65 border border-[rgba(244,247,246,0.07)] px-3 py-2.5">
              <p className="font-semibold text-[#35C9E8]">Paper Execution</p>
              <p className="text-[#929B9D] mt-0.5">Live quotes &amp; SQLite ledger</p>
            </div>
            <div className="rounded-xl bg-[#0B0D0F]/65 border border-[rgba(244,247,246,0.07)] px-3 py-2.5">
              <p className="font-semibold text-[#F4F7F6]">RAG PDF Vault</p>
              <p className="text-[#929B9D] mt-0.5">Indexed filing excerpts</p>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
