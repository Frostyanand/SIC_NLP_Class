import { NextRequest, NextResponse } from "next/server";
import { traceSingleReviewPipeline } from "@/lib/askEngine";

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as { text?: string; stars?: number };
    const text = (body.text ?? "").trim();
    const stars =
      typeof body.stars === "number" && body.stars >= 1 && body.stars <= 5
        ? body.stars
        : undefined;

    if (text.length < 6) {
      return NextResponse.json(
        { error: "Please enter at least a short review or comment (6+ characters)." },
        { status: 400 }
      );
    }

    const trace = traceSingleReviewPipeline(text, stars);
    return NextResponse.json(trace);
  } catch {
    return NextResponse.json(
      { error: "Failed to run live review through pipeline." },
      { status: 500 }
    );
  }
}
