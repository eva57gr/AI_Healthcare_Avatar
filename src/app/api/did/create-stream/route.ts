import { NextResponse } from "next/server";

export async function POST() {
  try {
    const response = await fetch("https://api.d-id.com/talks/streams", {
      method: "POST",
      headers: {
        Authorization: `Basic ${Buffer.from(process.env.REACT_APP_DID_CLIENT_KEY + ":").toString("base64")}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        source_url:
          "https://create-images-results.d-id.com/DefaultPresenters/Noelle_f/image.jpeg",
        driver_url: "bank://lively",
        config: {
          stitch: true,
          result_format: "mp4",
        },
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("D-ID create stream error:", errorText);
      return NextResponse.json(
        { error: "Failed to create D-ID stream" },
        { status: 500 }
      );
    }

    const data = await response.json();
    return NextResponse.json(data);
  } catch (error: unknown) {
    console.error("D-ID create stream error:", error);
    const message =
      error instanceof Error ? error.message : "Failed to create stream";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
