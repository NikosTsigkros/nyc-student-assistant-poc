import { openai } from "@ai-sdk/openai";
import { isStepCount, jsonSchema, streamText, tool } from "ai";
import { assessments } from "@/lib/graph";
import { localReply } from "@/lib/chat-filter";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const question = body?.question;
  if (typeof question !== "string" || !question.trim() || question.length > 300) {
    return Response.json({ answer: "Invalid question." }, { status: 400 });
  }
  const previous = typeof body.moduleCode === "string" && /^[A-Z]{2,8}\d{3,4}$/.test(body.moduleCode)
    ? body.moduleCode : undefined;
  const explicitCode = question.toUpperCase().match(/\b[A-Z]{2,8}\d{3,4}\b/)?.[0];
  const code = explicitCode ?? previous;
  const answerLocal = localReply(question, explicitCode, previous);
  if (answerLocal || !code) {
    return Response.json({ answer: answerLocal, code: previous, local: true });
  }
  let lookup: ReturnType<typeof assessments> | undefined;
  const load = () => lookup ??= assessments(code);
  const source = "Source: " + code + " · data/demo.cypher (fictional)";
  if (process.env.OPENAI_API_KEY) {
    try {
      const result = streamText({
        model: openai.chat(process.env.OPENAI_MODEL || "gpt-4o-mini"),
        system: `You are NYC Student Assistant. Answer only in ${/\p{Script=Greek}/u.test(question) ? "Greek" : "English"}. Be concise. Use only assessment tool results for facts. Never infer missing dates. Decline unrelated requests.`,
        prompt: `Module: ${code}\n${question}`,
        tools: {
          lookupAssessments: tool({
            description: "Read the current module's assessments and deadlines from Neo4j.",
            inputSchema: jsonSchema<Record<string, never>>({
              type: "object", properties: {}, additionalProperties: false,
            }),
            execute: load,
          }),
        },
        prepareStep: ({ stepNumber }) => ({ toolChoice: stepNumber === 0 ? "required" : "none" }),
        stopWhen: isStepCount(2),
        abortSignal: request.signal,
        timeout: 30000,
        maxRetries: 0,
        onError: () => console.warn("AI stream unavailable"),
      });
      const reader = result.textStream.getReader();
      const first = await reader.read();
      if (!first.done && lookup && (await lookup).length) {
        const stream = new ReadableStream<string>({
          start(controller) {
            controller.enqueue(first.value);
          },
          async pull(controller) {
            const chunk = await reader.read();
            if (chunk.done) controller.close();
            else controller.enqueue(chunk.value);
          },
          cancel: () => reader.cancel(),
        });
        return new Response(stream.pipeThrough(new TextEncoderStream()), {
          headers: {
            "Content-Type": "text/plain; charset=utf-8",
            "Cache-Control": "no-store",
            "X-Module": code,
          },
        });
      }
      await reader.cancel();
    } catch {
      console.warn("Using local fallback instead of generated text.");
    }
  }

  let rows;
  try {
    rows = await load();
  } catch {
    return Response.json({ answer: "Check the local Neo4j connection and password." }, { status: 503 });
  }
  if (!rows.length) {
    return Response.json({ answer: "No assessments found for " + code + "." });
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
