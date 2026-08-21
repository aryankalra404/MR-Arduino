import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft, Trophy } from "lucide-react";
import { levels } from "@/lib/mockData";
import { LevelFlow } from "@/components/LevelFlow";
import { getLesson } from "@/lib/curriculum";

export default async function LevelDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const level = levels.find((item) => item.id === id);
  if (!level || level.locked) notFound();

  return <main className="min-h-screen bg-[#0b0d10] text-white">
    <header className="flex h-16 items-center justify-between border-b border-white/10 bg-[#11161d] px-4 sm:px-6">
      <div className="flex min-w-0 items-center gap-3"><Link href="/levels" className="grid h-8 w-8 shrink-0 place-items-center rounded-lg text-white/55 hover:bg-white/8 hover:text-white"><ChevronLeft size={19} /></Link><div className="min-w-0"><p className="truncate text-sm font-bold sm:text-base">{level.title}</p><p className="mono hidden text-[10px] text-accent sm:block">CIRCUITQUEST · {level.difficulty.toUpperCase()}</p></div></div>
      <div className="flex items-center gap-4"><span className="hidden items-center gap-1.5 text-xs font-semibold text-white/55 sm:flex"><Trophy size={15} className="text-accent" />Best: —</span><span className="mono rounded-lg bg-accent/12 px-3 py-2 text-xs font-bold text-accent">+{level.xp} XP</span></div>
    </header>

    <LevelFlow level={level} lesson={getLesson(level.id)} />
  </main>;
}
