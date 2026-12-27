import { NextRequest } from "next/server";

export const maxDuration = 300;
export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  const backendBase = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";

  try {
    const body = await req.json();
    const res = await fetch(`${backendBase}/api/v1/run-agents/stream`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(300_000),
      cache: "no-store",
    });

    if (!res.ok || !res.body) {
      const errorText = await res.text();
      return new Response(
        `data: ${JSON.stringify({ event: "error", message: errorText || `Backend HTTP ${res.status}` })}\n\n`,
        {
          status: res.status >= 400 ? res.status : 502,
          headers: {
            "Content-Type": "text/event-stream",
            "Cache-Control": "no-cache, no-transform",
          },
        }
      );
    }

    return new Response(res.body, {
      status: 200,
      headers: {
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache, no-transform",
        Connection: "keep-alive",
      },
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to connect to streaming swarm backend";
    return new Response(
      `data: ${JSON.stringify({ event: "error", message })}\n\n`,
      {
        status: 504,
        headers: { "Content-Type": "text/event-stream" },
      }
    );
  }
}
