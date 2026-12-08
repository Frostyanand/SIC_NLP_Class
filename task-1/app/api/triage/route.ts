import { NextRequest, NextResponse } from "next/server";
import { triageNewReview } from "@/lib/data";

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as { text?: string };
    const text = (body.text ?? "").trim();
    if (text.length < 6) {
      return NextResponse.json(
        { error: "Please enter at least a short sentence to triage." },
        { status: 400 }
      );
    }
    const result = triageNewReview(text);
    return NextResponse.json(result);
  } catch {
    return NextResponse.json(
      { error: "Failed to run live review triage." },
      { status: 500 }
    );
  }
}
