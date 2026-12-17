"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";

export function QuestionForm() {
  const [pending, setPending] = useState(false);
  const [reply, setReply] = useState<{ answer: string; source?: string }>();

  async function ask(form: FormData) {
    setPending(true);
    setReply(undefined);
    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: form.get("question") }),
      });
      setReply(await response.json());
    } catch {
      setReply({ answer: "Could not reach the assistant. Please try again." });
    } finally {
      setPending(false);
    }
  }

  return (
    <section className="mt-10 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <form action={ask}>
        <label htmlFor="question" className="font-medium">Ask about a module</label>
        <textarea
          className="my-4 block w-full resize-none rounded-lg border border-slate-300 p-3"
          id="question"
          name="question"
          placeholder="When is the DEMO101 report due?"
          required
          maxLength={300}
        />
        <Button disabled={pending}>{pending ? "Checking…" : "Ask assistant"}</Button>
      </form>
      <div aria-live="polite">
        {reply && (
          <div className="mt-6 border-t border-slate-200 pt-5">
            <p className="whitespace-pre-wrap">{reply.answer}</p>
            <p className="mt-2 text-sm text-slate-500">{reply.source}</p>
          </div>
        )}
      </div>
    </section>
  );
}
