import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const { streamId, sessionId } = await req.json();

    const response = await fetch(
      `https://api.d-id.com/talks/streams/${streamId}`,
      {
        method: "DELETE",
        headers: {
          Authorization: `Basic ${Buffer.from(process.env.REACT_APP_DID_CLIENT_KEY + ":").toString("base64")}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ session_id: sessionId }),
      }
    );

    if (!response.ok) {
      const errorText = await response.text();
      console.error("D-ID close stream error:", errorText);
    }

    return NextResponse.json({ success: true });
  } catch (error: unknown) {
    console.error("D-ID close stream error:", error);
    return NextResponse.json({ success: false });
  }
}
