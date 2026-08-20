import { Navbar } from "@/components/Navbar";
import { LevelCard } from "@/components/LevelCard";
import { ProgressBar } from "@/components/ProgressBar";
import { levels } from "@/lib/mockData";

export default function LevelsPage() { return <main className="min-h-screen bg-[#0b0d10]"><Navbar /><section className="mx-auto max-w-6xl px-5 py-10 sm:px-8"><p className="mono text-xs text-accent">YOUR ADVENTURE</p><div className="mt-3 flex flex-col justify-between gap-6 sm:flex-row sm:items-end"><div><h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl">Choose your next<br />challenge.</h1><p className="mt-3 text-white/55">Small circuits. Big wins. One quest at a time.</p></div><div className="w-full max-w-xs rounded-xl border border-white/10 bg-white/[.03] p-4"><div className="mb-3 flex justify-between"><span className="text-sm font-bold">Level 3</span><span className="mono text-sm text-accent">1,250 XP</span></div><ProgressBar value={42} label="Quest progress" /></div></div><div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{levels.map((level, index) => <LevelCard key={level.id} level={level} index={index} />)}</div></section></main>; }
