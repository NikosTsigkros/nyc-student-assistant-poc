"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUp, BookOpen, CalendarDays, GraduationCap, LoaderCircle, Presentation, SquarePen } from "lucide-react";
import Markdown from "react-markdown";
import { Button } from "@/components/ui/button";

type Message = { role: "user" | "assistant"; text: string; source?: string };

const suggestions = [
  { question: "When is the DEMO101 report due?", icon: CalendarDays },
  { question: "What assessments does DEMO101 have?", icon: BookOpen },
  { question: "When is the DEMO101 presentation due?", icon: Presentation },
];

export function QuestionForm() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [draft, setDraft] = useState("");
  const [pending, setPending] = useState(false);
  const [moduleCode, setModuleCode] = useState<string>();
  const end = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (messages.length) end.current?.scrollIntoView({ block: "end" });
  }, [messages, pending]);

  async function ask(value: string) {
    const question = value.trim();
    if (!question || pending) return;
    const history: Message[] = [...messages, { role: "user", text: question }];
    setMessages(history);
    function reply(text: string, source?: string) {
      setMessages([...history, { role: "assistant", text, source }]);
    }
    setDraft("");
    setPending(true);
    input.current?.focus();
    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question, moduleCode }),
      });
      const module = response.headers.get("X-Module");
      if (response.headers.get("content-type")?.startsWith("text/plain") && response.body) {
        setModuleCode(module ?? undefined);
        const reader = response.body.pipeThrough(new TextDecoderStream()).getReader();
        let text = "";
        while (true) {
          const chunk = await reader.read();
          if (chunk.done) break;
          text += chunk.value;
          reply(text, module ? `OpenAI · Source: ${module} · Neo4j (fictional)` : "OpenAI");
        }
      } else {
        const { answer, source, code, local } = await response.json();
        setModuleCode(code);
        reply(answer, local ? "Local · No API usage" : source && `Graph only · ${source}`);
      }
    } catch {
      reply("Connection interrupted. Please try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <main className="flex h-dvh flex-col bg-[#fafaf7]">
      <header className="flex items-center gap-3 border-b border-black/5 px-5 py-4 sm:px-10">
        <span className="rounded-lg bg-teal-900 px-2 py-1 font-bold tracking-tight text-white">NYC</span>
        <h1 className="font-semibold tracking-tight">Student Assistant</h1>
        <Button
          className="ml-auto gap-2 rounded-full bg-transparent px-3 py-2 text-teal-900 hover:bg-teal-50"
          disabled={pending}
          aria-label="New chat"
          onClick={() => {
            setMessages([]);
            setModuleCode(undefined);
            setDraft("");
            input.current?.focus();
          }}
        >
          <SquarePen size={17} /><span className="hidden sm:inline">New chat</span>
        </Button>
      </header>
      <section className="min-h-0 flex-1 overflow-y-auto">
        {!messages.length && (
          <div className="mx-auto flex min-h-full max-w-xl flex-col items-center justify-center px-5 py-8 text-center">
            <GraduationCap className="mb-5 text-teal-800" size={46} strokeWidth={1.5} />
            <h2 className="font-serif text-4xl tracking-tight sm:text-5xl">What’s coming up?</h2>
            <p className="mt-4 text-slate-600">Explore assessments and deadlines for DEMO101.</p>
            <div className="mt-8 grid gap-3 sm:grid-cols-2">
              {suggestions.map(({ question, icon: Icon }) => (
                <button key={question} onClick={() => ask(question)}
                  className="flex items-start gap-3 rounded-2xl border border-slate-200 bg-white p-4 text-left text-sm leading-6 transition hover:border-teal-600 sm:last:col-span-2">
                  <Icon className="shrink-0 text-teal-700" />
                  {question}
                </button>
              ))}
            </div>
          </div>
        )}
        <div role="log" aria-label="Conversation" className="mx-auto max-w-3xl space-y-7 px-5">
          {messages.map((message, index) => message.role === "user" ? (
            <p key={index} className="ml-auto w-fit max-w-[85%] whitespace-pre-wrap rounded-3xl rounded-br-md bg-teal-900 px-5 py-3 wrap-anywhere text-white first:mt-8">
              {message.text}
            </p>
          ) : (
            <article key={index} className="space-y-2 leading-7 wrap-anywhere">
              <h2 className="flex items-center gap-2 text-sm font-semibold text-teal-800">
                <GraduationCap size={20} /> NYC Assistant
              </h2>
              <div className="space-y-2 whitespace-pre-line [&_ul]:list-inside [&_ul]:list-disc [&_ol]:list-inside [&_ol]:list-decimal">
                <Markdown skipHtml disallowedElements={["img"]}>{message.text}</Markdown>
              </div>
              {message.source && <footer className="text-xs text-slate-500">{message.source}</footer>}
            </article>
          ))}
          {pending && messages.at(-1)?.role === "user" && <p className="flex items-center gap-2 text-sm text-teal-800">
            <LoaderCircle size={16} className="motion-safe:animate-spin" /> Checking assessments…
          </p>}
          <div ref={end} />
        </div>
      </section>
      <footer className="mx-auto w-full max-w-3xl px-4 pt-3 pb-5">
        <form className="flex items-end gap-3 rounded-3xl border border-slate-200 bg-white p-3 shadow-sm focus-within:border-teal-600"
          onSubmit={event => {
            event.preventDefault();
            ask(draft);
          }}>
          <textarea ref={input} rows={1} maxLength={300} aria-label="Message"
            className="max-h-36 min-w-0 flex-1 field-sizing-content resize-none px-2 py-2 outline-none"
            placeholder={moduleCode ? `Follow up on ${moduleCode}…` : "Ask about DEMO101…"} value={draft} onChange={event => setDraft(event.target.value)}
            onKeyDown={event => {
              if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
                event.preventDefault();
                event.currentTarget.form?.requestSubmit();
              }
            }} />
          <Button aria-label="Send message" disabled={pending || !draft.trim()} className="size-10 rounded-full p-0">
            <ArrowUp size={21} />
          </Button>
        </form>
        <p className="mt-3 text-center text-xs text-slate-500">Prototype · Fictional data from Neo4j · Not official college information</p>
      </footer>
    </main>
  );
}
