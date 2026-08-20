import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft, CircleHelp, Code2, Lightbulb, Trophy } from "lucide-react";
import { levels } from "@/lib/mockData";
import { ArduinoWorkspace } from "@/components/ArduinoWorkspace";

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
      <ArduinoWorkspace levelId={level.id} />
    </div>
  </main>;
}

function SectionTitle({ icon, title }: { icon: React.ReactNode; title: string }) { return <h2 className="mb-3 flex items-center gap-2 text-sm font-bold text-white"><span className="text-accent">{icon}</span>{title}</h2>; }
