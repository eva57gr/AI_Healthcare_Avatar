import { NextResponse } from "next/server";

const DID_API_BASE = "https://api.d-id.com";

function getAuthHeader(): string {
  const key = process.env.REACT_APP_DID_CLIENT_KEY || process.env.NEXT_PUBLIC_DID_CLIENT_KEY;
  return `Basic ${Buffer.from(key + ":").toString("base64")}`;
}

export async function POST(req: Request) {
  const agentId = process.env.REACT_APP_DID_AGENT_ID || process.env.NEXT_PUBLIC_DID_AGENT_ID;
  if (!agentId) {
    return NextResponse.json({ error: "Agent ID not configured" }, { status: 500 });
  }

  let sessions: { streamId: string; sessionId: string }[] = [];
  try {
    const body = await req.text();
    if (body) {
      sessions = JSON.parse(body);
    }
  } catch {
    return NextResponse.json({ cleaned: 0 });
  }

  if (sessions.length === 0) {
    return NextResponse.json({ cleaned: 0 });
  }

  const results: { streamId: string; success: boolean }[] = [];

  for (const { streamId, sessionId } of sessions) {
    if (!streamId || !sessionId) continue;

    try {
      const res = await fetch(
        `${DID_API_BASE}/agents/${agentId}/streams/${streamId}`,
        {
          method: "DELETE",
          headers: {
            Authorization: getAuthHeader(),
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ session_id: sessionId }),
        }
      );
      results.push({ streamId, success: res.ok });
      if (!res.ok) {
        console.warn(`D-ID cleanup stream ${streamId}:`, await res.text().catch(() => "unknown"));
      }
    } catch (err) {
      console.warn(`D-ID cleanup stream ${streamId} error:`, err);
      results.push({ streamId, success: false });
    }
  }

  return NextResponse.json({ cleaned: results.filter((r) => r.success).length, results });
}
