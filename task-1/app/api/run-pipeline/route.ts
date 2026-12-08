import { NextResponse } from "next/server";
import { runLivePipelineOnScraped } from "@/lib/askEngine";

export async function POST() {
  try {
    const result = runLivePipelineOnScraped();
    return NextResponse.json(result);
  } catch {
    return NextResponse.json(
      { error: "Failed to execute NLP pipeline on scraped dataset." },
      { status: 500 }
    );
  }
}
