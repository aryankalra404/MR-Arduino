import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft, CircleHelp, Code2, Lightbulb, Play, Send, Terminal, Trophy, Zap } from "lucide-react";
import { levels } from "@/lib/mockData";

export default async function LevelDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const level = levels.find((item) => item.id === id);
  if (!level || level.locked) notFound();

  return <main className="min-h-screen bg-[#0b0d10] text-white">
    <header className="flex h-16 items-center justify-between border-b border-white/10 bg-[#11161d] px-4 sm:px-6">
      <div className="flex min-w-0 items-center gap-3"><Link href="/levels" className="grid h-8 w-8 shrink-0 place-items-center rounded-lg text-white/55 hover:bg-white/8 hover:text-white"><ChevronLeft size={19} /></Link><div className="min-w-0"><p className="truncate text-sm font-bold sm:text-base">{level.title}</p><p className="mono hidden text-[10px] text-accent sm:block">CIRCUITQUEST · {level.difficulty.toUpperCase()}</p></div></div>
      <div className="flex items-center gap-4"><span className="hidden items-center gap-1.5 text-xs font-semibold text-white/55 sm:flex"><Trophy size={15} className="text-accent" />Best: —</span><span className="mono rounded-lg bg-accent/12 px-3 py-2 text-xs font-bold text-accent">+{level.xp} XP</span></div>
    </header>

    <div className="grid min-h-[calc(100vh-64px)] lg:grid-cols-[minmax(340px,.82fr)_minmax(500px,1.18fr)]">
      <aside className="border-b border-white/10 bg-[#151b23] lg:border-b-0 lg:border-r">
        <div className="border-b border-white/10 p-5 sm:p-7"><div className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-accent"><span className="h-2 w-2 rounded-full bg-accent" />Mission briefing</div><h1 className="text-3xl font-extrabold tracking-tight">{level.title}</h1><p className="mt-3 leading-7 text-white/65">{level.description}</p></div>
        <div className="space-y-7 p-5 sm:p-7"><section><SectionTitle icon={<CircleHelp size={17} />} title="Your objective" /><p className="leading-7 text-white/80">{level.objective}</p></section><section><SectionTitle icon={<Code2 size={17} />} title="What you need to know" /><ul className="space-y-3 text-sm leading-6 text-white/65"><li className="flex gap-3"><i className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />Arduino code runs <code className="mono rounded bg-white/8 px-1.5 text-xs text-accent">setup()</code> once when it starts.</li><li className="flex gap-3"><i className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" /><code className="mono rounded bg-white/8 px-1.5 text-xs text-accent">loop()</code> repeats forever after that.</li></ul></section><section className="rounded-xl border border-accent/20 bg-accent/[.07] p-4"><SectionTitle icon={<Lightbulb size={17} />} title="Maker tip" /><p className="text-sm leading-6 text-white/70">Start small: write one action, verify it, then tune its timing. Great circuits are built one signal at a time.</p></section></div>
      </aside>
      <section className="flex min-w-0 flex-col bg-[#0e1319]">
        <div className="flex items-center justify-between border-b border-white/10 bg-[#171e27] px-4 py-3"><div className="flex items-center gap-3"><span className="mono rounded bg-white/8 px-2.5 py-1.5 text-xs font-medium text-accent">Arduino C++</span><span className="mono hidden text-xs text-white/35 sm:block">main.ino</span></div><div className="flex gap-2"><button className="rounded-md p-2 text-white/40 hover:bg-white/8 hover:text-white" aria-label="Reset code">↻</button><button className="rounded-md p-2 text-white/40 hover:bg-white/8 hover:text-white" aria-label="Editor settings">⚙</button></div></div>
        <div className="min-h-[410px] flex-1 overflow-auto bg-[#10161d] py-5"><pre className="mono min-w-[600px] text-sm leading-7"><CodeLine number="1" text="// Write your solution here" tone="comment" /><CodeLine number="2" text="" /><CodeLine number="3" text="void setup() {" /><CodeLine number="4" text="  // set up your circuit" tone="comment" /><CodeLine number="5" text="}" /><CodeLine number="6" text="" /><CodeLine number="7" text="void loop() {" /><CodeLine number="8" text="  // make it happen" tone="comment" /><CodeLine number="9" text="}" /></pre></div>
        <div className="grid border-t border-white/10 bg-[#151c24] sm:grid-cols-[1fr_auto]"><div className="border-b border-white/10 p-4 sm:border-b-0 sm:border-r"><div className="mb-3 flex items-center gap-2 text-sm font-bold"><Terminal size={16} className="text-accent" />Test cases <span className="ml-auto mono text-xs font-normal text-white/35">0 / 1 passed</span></div><div className="flex items-center justify-between rounded-lg bg-black/20 px-3 py-2.5 text-xs"><span className="text-white/60">01 · Blink onboard LED</span><span className="text-white/30">Not run</span></div></div><div className="flex items-center gap-2 p-4"><button className="inline-flex items-center gap-2 rounded-lg border border-white/15 px-4 py-2.5 text-sm font-bold text-white/80 transition hover:bg-white/8"><Play size={15} fill="currentColor" />Run</button><button className="inline-flex items-center gap-2 rounded-lg bg-accent px-4 py-2.5 text-sm font-extrabold text-[#17120a] transition hover:bg-[#ffd15b]"><Send size={15} />Submit</button></div></div>
      </section>
    </div>
  </main>;
}

function SectionTitle({ icon, title }: { icon: React.ReactNode; title: string }) { return <h2 className="mb-3 flex items-center gap-2 text-sm font-bold text-white"><span className="text-accent">{icon}</span>{title}</h2>; }
function CodeLine({ number, text, tone }: { number: string; text: string; tone?: "comment" }) { return <span className="block px-5"><span className="mr-5 inline-block w-5 select-none text-right text-white/20">{number}</span><span className={tone === "comment" ? "text-emerald-300/55" : "text-white/75"}>{text}</span></span>; }
