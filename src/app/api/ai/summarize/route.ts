import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";

// This is a placeholder for an AI summarizer.
// In a real app, you would use OpenAI, Gemini, or another LLM.
export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { transcript, roomName } = await req.json();

    if (!transcript || transcript.length < 10) {
      return NextResponse.json({ 
        summary: "Not enough conversation data to generate a summary.",
        actionItems: []
      });
    }

    // MOCK AI PROCESSING
    // In reality, you'd call an LLM here.
    const summary = `Meeting summary for ${roomName}: The team discussed the project progress and identified key blockers in the recording feature implementation. Everyone agreed to prioritize UI stability.`;
    const actionItems = [
      "Finalize Egress service deployment.",
      "Update documentation for Google Auth setup.",
      "Prepare for the next sprint demo."
    ];

    return NextResponse.json({ summary, actionItems });
  } catch (error) {
    console.error("AI API Error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
