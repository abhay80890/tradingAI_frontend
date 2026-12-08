import { NextRequest, NextResponse } from "next/server";

export const maxDuration = 300;
export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  const backendBase = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";

  try {
    const body = await req.json();
    const res = await fetch(`${backendBase}/api/v1/run-agents`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(300_000),
      cache: "no-store",
    });

    const rawText = await res.text();
    try {
      const parsed = JSON.parse(rawText);
      return NextResponse.json(parsed, { status: res.status });
    } catch {
      return NextResponse.json(
        {
          status: "error",
          message: rawText || `Backend returned HTTP ${res.status}`,
        },
        { status: res.status >= 400 ? res.status : 502 }
      );
    }
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to reach FastAPI backend";
    return NextResponse.json(
      { status: "error", message },
      { status: 504 }
    );
  }
}
