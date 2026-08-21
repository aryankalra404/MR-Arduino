"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight, CircleHelp, Cpu, Lightbulb, MonitorPlay, Radio, SkipForward, Zap } from "lucide-react";
import type { Lesson } from "@/lib/curriculum";

export function LessonGuide({ lesson, onOpenIde }: { lesson: Lesson; onOpenIde: () => void }) {
  const [step, setStep] = useState(0);
  const [answer, setAnswer] = useState<number | null>(null);
  const card = lesson.learn[step];
  const isLastCard = step === lesson.learn.length - 1;
  const ready = answer === lesson.checkQuestion.answer;

  return <div className="mx-auto w-full max-w-5xl space-y-7">
    <div className="flex flex-wrap items-center justify-between gap-3 px-1">
      <div className="flex items-center gap-3 text-sm font-bold text-white"><span className="grid h-9 w-9 place-items-center rounded-xl border border-accent/20 bg-accent/10 text-accent"><MonitorPlay size={18} /></span><span>Concept lab <span className="ml-2 hidden text-xs font-medium text-white/35 sm:inline">• take it one idea at a time</span></span></div>
      <button onClick={onOpenIde} className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/[.025] px-3.5 py-2.5 text-xs font-bold text-white/70 transition hover:border-accent/50 hover:bg-accent/10 hover:text-accent"><SkipForward size={14} />Skip to IDE</button>
    </div>

    <div className="surface overflow-hidden rounded-3xl p-2 shadow-2xl shadow-black/30">
      <div className="flex items-center justify-between rounded-t-2xl border-b border-white/8 bg-[#1a2029] px-4 py-3"><div className="flex gap-1.5"><i className="h-2.5 w-2.5 rounded-full bg-white/15" /><i className="h-2.5 w-2.5 rounded-full bg-white/15" /><i className="h-2.5 w-2.5 rounded-full bg-white/15" /></div><span className="mono flex items-center gap-2 text-[11px] font-bold tracking-wide text-white/45"><Radio size={13} className="text-accent" />LESSON TRANSMISSION</span><span className="mono text-[11px] text-accent">0{step + 1}/0{lesson.learn.length}</span></div>
      <div className="grid overflow-hidden rounded-b-2xl bg-[#10161e] lg:grid-cols-[1.16fr_.84fr]">
        <div className="flex min-h-[350px] flex-col p-6 sm:p-9"><div className="flex items-center gap-3"><span className="mono rounded-full border border-accent/20 bg-accent/10 px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider text-accent">Concept {step + 1}</span><span className="mono text-xs text-white/30">{lesson.concept}</span></div><h2 className="mt-8 max-w-xl text-3xl font-extrabold leading-tight tracking-[-.035em] sm:text-4xl">{card.title}</h2><p className="mt-5 max-w-xl text-base leading-8 text-white/65">{card.body}</p>{card.code && <pre className="mono mt-6 max-w-xl whitespace-pre-wrap rounded-xl border border-accent/15 bg-black/30 p-4 text-sm leading-6 text-accent">{card.code}</pre>}<div className="mt-auto flex items-center justify-between pt-8"><button disabled={step === 0} onClick={() => setStep(step - 1)} className="inline-flex items-center gap-1 text-sm font-bold text-white/55 transition hover:text-white disabled:cursor-not-allowed disabled:opacity-25"><ChevronLeft size={16} />Back</button>{isLastCard ? <button onClick={() => document.getElementById("knowledge-check")?.scrollIntoView({ behavior: "smooth", block: "center" })} className="inline-flex items-center gap-1 rounded-xl bg-accent px-4 py-2.5 text-sm font-extrabold text-[#17120a]">Quick check<ChevronRight size={16} /></button> : <button onClick={() => setStep(step + 1)} className="inline-flex items-center gap-1 rounded-xl border border-accent/30 bg-accent/10 px-4 py-2.5 text-sm font-bold text-accent transition hover:bg-accent/20">Next concept<ChevronRight size={16} /></button>}</div></div>
        <CircuitPreview step={step} />
      </div>
    </div>

    <section id="knowledge-check" className={`rounded-2xl border p-5 transition sm:p-6 ${isLastCard ? "border-white/10 bg-[#151b23] shadow-xl shadow-black/10" : "border-white/5 bg-black/10 opacity-45"}`}><div className="mb-4 flex items-center gap-3 text-sm font-bold"><span className="grid h-8 w-8 place-items-center rounded-lg bg-accent/10 text-accent"><CircleHelp size={17} /></span>Quick check <span className="mono text-[11px] font-medium text-white/30">LOCK IN THE IDEA</span></div><p className="mb-5 text-base font-semibold text-white/85">{lesson.checkQuestion.prompt}</p><div className="grid gap-2 sm:grid-cols-3">{lesson.checkQuestion.choices.map((choice, index) => <button key={choice} disabled={!isLastCard} onClick={() => setAnswer(index)} className={`min-h-20 rounded-xl border p-4 text-left text-sm transition disabled:cursor-not-allowed ${answer === index ? index === lesson.checkQuestion.answer ? "border-emerald-400/50 bg-emerald-400/10 text-emerald-200" : "border-red-400/50 bg-red-400/10 text-red-200" : "border-white/10 bg-black/15 text-white/70 hover:border-accent/50 hover:bg-white/[.025]"}`}>{choice}</button>)}</div>{answer !== null && <p className={`mt-4 text-xs ${ready ? "text-emerald-300" : "text-white/50"}`}>{ready ? lesson.checkQuestion.explanation : "Not quite — revisit the concept cards and try again."}</p>}</section>

    <section className="rounded-2xl border border-accent/25 bg-[linear-gradient(105deg,rgba(250,183,30,.13),rgba(250,183,30,.03)_55%,transparent)] p-5 sm:p-6"><div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center"><div><div className="flex items-center gap-2 text-sm font-bold"><Lightbulb size={17} className="text-accent" />Ready to make it real?</div><p className="mt-1 text-sm text-white/60">Next you’ll write and test the code in the IDE.</p></div><button onClick={onOpenIde} disabled={!ready} className="rounded-xl bg-accent px-5 py-3 text-sm font-extrabold text-[#17120a] transition hover:bg-[#ffd15b] disabled:cursor-not-allowed disabled:opacity-35">Open the IDE</button></div></section>
  </div>;
}

function CircuitPreview({ step }: { step: number }) {
  const labels = ["OUTPUT PATH", "SAFE CURRENT", "CODE RHYTHM"];
  return <div className="relative isolate min-h-[300px] overflow-hidden border-t border-white/8 bg-[radial-gradient(circle_at_center,_rgba(250,183,30,.16),transparent_58%)] lg:border-l lg:border-t-0"><div className="absolute inset-0 opacity-30 [background-image:linear-gradient(90deg,transparent_49%,rgba(250,183,30,.28)_50%,transparent_51%),linear-gradient(transparent_49%,rgba(250,183,30,.28)_50%,transparent_51%)] [background-size:32px_32px]" /><div className="relative flex h-full min-h-[300px] flex-col items-center justify-center p-8"><span className="mono mb-8 text-[10px] font-bold tracking-[.18em] text-accent">{labels[step]}</span><div className="flex items-center"><CircuitNode icon={<Cpu size={27} />} label="D13" active /><Wire /><CircuitNode icon={<Zap size={23} />} label="LED" active={step < 2} /><Wire /><CircuitNode icon={<Radio size={24} />} label="GND" active={step === 0} /></div><div className="mono mt-8 rounded-lg border border-white/10 bg-[#0c1117]/80 px-4 py-2 text-[11px] text-white/45">ARDUINO → CIRCUIT → RESULT</div></div></div>;
}

function Wire() { return <div className="h-px w-9 bg-accent/55 sm:w-14" />; }
function CircuitNode({ icon, label, active }: { icon: React.ReactNode; label: string; active?: boolean }) { return <div className={`grid h-16 w-16 place-items-center rounded-2xl border shadow-xl ${active ? "border-accent/40 bg-[#285450] text-accent shadow-[0_0_30px_rgba(250,183,30,.16)]" : "border-white/15 bg-[#1c222b] text-white/45"}`}><div className="grid place-items-center gap-0.5">{icon}<span className="mono text-[9px] font-bold">{label}</span></div></div>; }
