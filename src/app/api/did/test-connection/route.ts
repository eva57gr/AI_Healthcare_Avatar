import { NextResponse } from "next/server";

export async function GET() {
  const clientKey = process.env.REACT_APP_DID_CLIENT_KEY || process.env.NEXT_PUBLIC_DID_CLIENT_KEY;
  const agentId = process.env.REACT_APP_DID_AGENT_ID || process.env.NEXT_PUBLIC_DID_AGENT_ID;

  if (!clientKey || !agentId) {
    return NextResponse.json({ 
      error: "Missing credentials",
      hasClientKey: !!clientKey,
      hasAgentId: !!agentId
    }, { status: 500 });
  }

  try {
    const authHeader = `Basic ${Buffer.from(clientKey + ":").toString("base64")}`;
    
    const response = await fetch(`https://api.d-id.com/agents/${agentId}`, {
      method: "GET",
      headers: {
        Authorization: authHeader,
        "Content-Type": "application/json",
      },
    });

    if (!response.ok) {
      const errorText = await response.text();
      return NextResponse.json({
        error: "Failed to fetch agent",
        status: response.status,
        details: errorText
      }, { status: response.status });
    }

    const agent = await response.json();
    
    return NextResponse.json({
      success: true,
      agent: {
        id: agent.id,
        name: agent.name,
        presenter: agent.presenter,
        voice: agent.voice,
        status: agent.status
      }
    });
  } catch (error) {
    return NextResponse.json({
      error: "Connection test failed",
      message: error instanceof Error ? error.message : String(error)
    }, { status: 500 });
  }
}
