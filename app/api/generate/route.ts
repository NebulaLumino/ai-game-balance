import { NextRequest, NextResponse } from "next/server";
import OpenAI from "openai";

export async function POST(req: NextRequest) {
  try {
    const { mechanics, stats } = await req.json();

    if (!mechanics || !stats) {
      return NextResponse.json(
        { error: "Both mechanics and stats fields are required" },
        { status: 400 }
      );
    }

    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: "OPENAI_API_KEY is not configured" },
        { status: 500 }
      );
    }

    const openai = new OpenAI({
      apiKey,
      baseURL: "https://api.deepseek.com/v1",
    });

    const systemPrompt =
      "You are an expert game designer and systems analyst specializing in game balance. Analyze the provided game mechanics and unit stats for balance issues. Provide: Balance Analysis Summary, Identified Issues (with specific units/abilities), Mathematical Explanations for why things are over/underpowered, Suggested Rebalancing Changes (with specific number adjustments), and Impact Assessment. Use markdown formatting with clear sections.";

    const userPrompt =
      `Game Mechanics:\n${mechanics}\n\nUnit Stats & Numbers:\n${stats}\n\nAnalyze for balance issues and provide rebalancing suggestions with mathematical explanations.`;

    const completion = await openai.chat.completions.create({
      model: "deepseek-chat",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt },
      ],
      max_tokens: 2500,
      temperature: 0.7,
    });

    const output = completion.choices[0]?.message?.content || "";

    return NextResponse.json({ output });
  } catch (error: unknown) {
    console.error("Generate error:", error);
    const message =
      error instanceof Error ? error.message : "Internal server error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
