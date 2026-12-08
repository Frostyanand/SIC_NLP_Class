import { NextRequest, NextResponse } from "next/server";
import { answerProductQuestion } from "@/lib/askEngine";

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as { query?: string; plugin?: string };
    const query = (body.query ?? "").trim();
    const plugin = (body.plugin ?? "All").trim();

    if (query.length < 3) {
      return NextResponse.json(
        { error: "Please enter a question or review text." },
        { status: 400 }
      );
    }

    const answer = answerProductQuestion(query, plugin);
    return NextResponse.json(answer);
  } catch {
    return NextResponse.json(
      { error: "Failed to process question." },
      { status: 500 }
    );
  }
}
