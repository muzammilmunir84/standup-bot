import { NextRequest, NextResponse } from "next/server";
import { openai, SYSTEM_PROMPT, buildUserPrompt } from "@/lib/openai";
import { supabaseAdmin } from "@/lib/supabase";
import { GenerateStandupResponse } from "@/lib/types";

export async function POST(req: NextRequest): Promise<NextResponse<GenerateStandupResponse>> {
  try {
    const body = await req.json();
    const { raw_input } = body;

    // Validate input
    if (!raw_input || typeof raw_input !== "string" || raw_input.trim().length < 5) {
      return NextResponse.json(
        { success: false, error: "Please provide a valid standup update (at least 5 characters)." },
        { status: 400 }
      );
    }

    const trimmedInput = raw_input.trim();

    // Fetch the most recent standup for context (bonus feature)
    const { data: previousStandups } = await supabaseAdmin
      .from("standups")
      .select("raw_input, formatted_output")
      .order("created_at", { ascending: false })
      .limit(1);

    const previousStandup = previousStandups?.[0] ?? null;

    // Call OpenAI with prompt engineering
    const completion = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        { role: "user", content: buildUserPrompt(trimmedInput, previousStandup) },
      ],
      temperature: 0.3,      // Low temperature for consistent, structured output
      max_tokens: 600,
      presence_penalty: 0,
      frequency_penalty: 0,
    });

    const formatted_output = completion.choices[0]?.message?.content?.trim();

    if (!formatted_output) {
      return NextResponse.json(
        { success: false, error: "AI failed to generate a response. Please try again." },
        { status: 500 }
      );
    }

    // Save to Supabase
    const { data, error } = await supabaseAdmin
      .from("standups")
      .insert([{ raw_input: trimmedInput, formatted_output }])
      .select()
      .single();

    if (error) {
      console.error("Supabase insert error:", error);
      return NextResponse.json(
        { success: false, error: "Failed to save standup. Please try again." },
        { status: 500 }
      );
    }

    return NextResponse.json({ success: true, data }, { status: 201 });
  } catch (err: unknown) {
    console.error("Standup API error:", err);
    const message = err instanceof Error ? err.message : "Internal server error";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}

export async function GET(): Promise<NextResponse> {
  try {
    const { data, error } = await supabaseAdmin
      .from("standups")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(50);

    if (error) {
      return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }

    return NextResponse.json({ success: true, data });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Internal server error";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
