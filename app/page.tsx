import { QuestionForm } from "@/components/question-form";

export default function Home() {
  return (
    <main className="mx-auto max-w-2xl px-6 py-24">
      <p className="text-sm font-semibold tracking-widest text-teal-700">NYC / PROTOTYPE</p>
      <h1 className="mt-4 text-4xl font-semibold tracking-tight">Student Assistant</h1>
      <p className="mt-3 text-slate-600">Explore fictional assessment deadlines. Not official college information.</p>
      <QuestionForm />
    </main>
  );
}
