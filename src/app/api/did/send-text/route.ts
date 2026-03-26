import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const { streamId, sessionId, text } = await req.json();

    const response = await fetch(
      `https://api.d-id.com/talks/streams/${streamId}`,
      {
        method: "POST",
        headers: {
          Authorization: `Basic ${Buffer.from(process.env.REACT_APP_DID_CLIENT_KEY + ":").toString("base64")}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          script: {
            type: "text",
            input: text,
            provider: {
              type: "microsoft",
              voice_id: "en-US-JennyNeural",
              voice_config: {
                style: "Friendly",
                rate: "0.95",
              },
            },
          },
          session_id: sessionId,
          driver_url: "bank://lively",
          config: {
            stitch: true,
          },
        }),
      }
    );

    if (!response.ok) {
      const errorText = await response.text();
      console.error("D-ID send text error:", errorText);
      return NextResponse.json(
        { error: "Failed to send text to D-ID" },
        { status: 500 }
      );
    }

    const data = await response.json();
    return NextResponse.json(data);
  } catch (error: unknown) {
    console.error("D-ID send text error:", error);
    const message =
      error instanceof Error ? error.message : "Failed to send text";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
