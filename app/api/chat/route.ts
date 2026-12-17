import { openai } from "@ai-sdk/openai";
import { generateText } from "ai";
import { assessments } from "@/lib/graph";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const question = body?.question;
  if (typeof question !== "string" || question.length > 300) {
    return Response.json({ answer: "Invalid question." }, { status: 400 });
  }
  const previous = typeof body.moduleCode === "string" && /^[A-Z]{2,8}\d{3,4}$/.test(body.moduleCode)
    ? body.moduleCode : undefined;
  const code = question.toUpperCase().match(/\b[A-Z]{2,8}\d{3,4}\b/)?.[0] ?? previous;
  if (!code) {
    return Response.json({ answer: "Include a module code, for example DEMO101." });
  }

  let rows;
  try {
    rows = await assessments(code);
  } catch {
    return Response.json({ answer: "Check the local Neo4j connection and password." }, { status: 503 });
  }
  if (!rows.length) {
    return Response.json({ answer: "No assessments found for " + code + "." });
  }

  const facts = rows.map(row => row.title + ": " + row.deadline).join("\n");
  const source = "Source: " + code + " · data/demo.cypher (fictional)";
  if (process.env.OPENAI_API_KEY) {
    try {
      const result = await generateText({
        model: openai(process.env.OPENAI_MODEL || "gpt-4o-mini"),
        system: "Answer in the user's language using only the assessment facts below. Never infer missing dates.\n" + facts,
        prompt: `Module: ${code}\n${question}`,
        maxRetries: 0,
      });
      if (result.text) return Response.json({ answer: result.text, source, code });
    } catch {
      console.warn("OpenAI unavailable; returning graph facts.");
    }
  }
  const terms = new Set(question.toLowerCase().match(/[a-z]+/g));
  const matches = rows.filter(row =>
    row.title.toLowerCase().split(/\s+/).some((word: string) => terms.has(word))
  );
  const answer = (matches.length ? matches : rows).map(row =>
    row.deadline === "Not listed"
      ? `- **${row.title}**: No deadline is listed.`
      : `- **${row.title}** is due on **${row.deadline}**.`
  ).join("\n");
  return Response.json({ answer, source, code });
}
