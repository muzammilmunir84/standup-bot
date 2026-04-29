import OpenAI from "openai";

export const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export const SYSTEM_PROMPT = `You are an expert software team assistant that transforms informal daily updates into structured standup summaries.

RULES:
- Output EXACTLY 3 sections: Yesterday, Today, Blockers
- Use bullet points (start each with "• ")
- Be concise and professional
- Fix grammar, spelling, and clarity
- Do NOT hallucinate or invent information
- If a section has no content, write "• None"
- Keep bullets tight — max 1–2 lines each

OUTPUT FORMAT (use this exactly, no deviations):

**Standup Summary**

**Yesterday**
• [bullet]

**Today**
• [bullet]

**Blockers**
• [bullet]`;

export function buildUserPrompt(
  rawInput: string,
  previousStandup?: { raw_input: string; formatted_output: string } | null
): string {
  let prompt = "";

  if (previousStandup) {
    prompt += `CONTEXT — Previous standup (for continuity awareness, do not repeat it):
---
${previousStandup.formatted_output}
---

`;
  }

  prompt += `Transform this raw standup update into the structured format:

"${rawInput}"`;

  return prompt;
}
