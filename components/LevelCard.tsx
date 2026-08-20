import Link from "next/link";
import { Check, LockKeyhole, Zap } from "lucide-react";
import type { Level } from "@/lib/mockData";

export function LevelCard({ level, index }: { level: Level; index: number }) {
  const inner = <><div className="flex items-start justify-between"><span className="mono text-xs text-accent">{String(index + 1).padStart(2, "0")}</span>{level.locked ? <LockKeyhole size={17} /> : level.completed ? <span className="grid h-6 w-6 place-items-center rounded-full bg-accent text-black"><Check size={14} /></span> : <span className="h-2.5 w-2.5 rounded-full bg-accent" />}</div><div><p className="mb-1 text-lg font-bold">{level.title}</p><p className="text-sm leading-5 text-white/50">{level.description}</p></div><div className="flex items-center justify-between text-xs"><span className="rounded-md bg-white/8 px-2 py-1 text-white/60">{level.difficulty}</span><span className="flex items-center gap-1 font-semibold text-accent"><Zap size={14} fill="currentColor" />{level.xp} XP</span></div></>;
  const style = `flex min-h-52 flex-col justify-between rounded-2xl border p-5 transition ${level.locked ? "cursor-not-allowed border-white/5 bg-white/[.02] text-white/30 grayscale" : "border-white/10 bg-[#161a20] hover:-translate-y-1 hover:border-accent/50 hover:shadow-glow"}`;
  return level.locked ? <div aria-disabled className={style}>{inner}</div> : <Link href={`/levels/${level.id}`} className={style}>{inner}</Link>;
}