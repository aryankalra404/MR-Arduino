"use client";

import { useEffect, useState } from "react";
import { Award, Check, Flame, Trophy, Zap } from "lucide-react";
import type { User } from "@supabase/supabase-js";
import { levels } from "@/lib/mockData";
import { getProgress, syncProgressFromCloud, type ProgressState } from "@/lib/progress";
import { supabase } from "@/lib/supabase";
import { ProgressBar } from "@/components/ProgressBar";

type Profile = { display_name: string; xp: number };

export function LiveProfile() {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [progress, setProgress] = useState<ProgressState>(getProgress);

  useEffect(() => {
    if (!supabase) return;
    async function load() {
      const { data: auth } = await supabase!.auth.getUser();
      setUser(auth.user);
      if (!auth.user) return;
      const [progressData, profileData] = await Promise.all([syncProgressFromCloud(), supabase!.from("profiles").select("display_name, xp").eq("id", auth.user.id).maybeSingle()]);
      setProgress(progressData);
      setProfile(profileData.data);
    }
    void load();
  }, []);

  if (!user) return <div className="mt-8 rounded-2xl border border-white/10 bg-[#14191f] p-6 text-white/65">Sign in to save your circuit progress, earn XP, and join the leaderboard.</div>;
  const name = profile?.display_name || String(user.user_metadata.display_name || user.email?.split("@")[0] || "Maker");
  const xp = profile?.xp ?? progress.xp;
  const completed = levels.filter((level) => progress.completedLevelIds.includes(level.id));
  const initials = name.split(" ").map((word) => word[0]).join("").slice(0, 2).toUpperCase();
  return <><div className="mt-4 flex flex-col gap-6 rounded-3xl border border-white/10 bg-[#14191f] p-6 sm:flex-row sm:items-center sm:p-8"><div className="grid h-24 w-24 shrink-0 place-items-center rounded-3xl bg-gradient-to-br from-accent to-orange-500 text-2xl font-black text-[#181109]">{initials}</div><div className="flex-1"><div className="flex flex-wrap items-center gap-3"><h1 className="text-4xl font-black">{name}</h1><span className="rounded-md bg-accent/15 px-2 py-1 text-xs font-bold text-accent">{xp >= 250 ? "BUILDER" : "ROOKIE MAKER"}</span></div><p className="mt-1 text-white/50">Building one bright idea at a time.</p><div className="mt-5 max-w-md"><ProgressBar value={(xp % 250) / 2.5} label={`${xp.toLocaleString()} / ${Math.ceil((xp + 1) / 250) * 250} XP to next rank`} /></div></div><div className="flex gap-6 border-t border-white/8 pt-5 sm:border-l sm:border-t-0 sm:pl-7 sm:pt-0"><Stat icon={<Zap />} value={xp.toLocaleString()} label="XP" /><Stat icon={<Flame />} value={String(completed.length)} label="Missions" /></div></div><div className="mt-8 grid gap-5 lg:grid-cols-2"><div className="rounded-2xl border border-white/10 bg-[#14191f] p-6"><div className="mb-5 flex items-center gap-2"><Trophy size={19} className="text-accent" /><h2 className="text-xl font-bold">Completed levels</h2></div>{completed.length ? completed.map((level) => <div key={level.id} className="flex items-center gap-3 rounded-xl bg-white/[.035] p-4"><span className="grid h-7 w-7 place-items-center rounded-full bg-accent text-black"><Check size={15} /></span><div><p className="font-semibold">{level.title}</p><p className="text-xs text-white/45">+{level.xp} XP earned</p></div></div>) : <p className="text-sm text-white/45">Complete your first VR circuit to earn XP.</p>}</div><div className="rounded-2xl border border-white/10 bg-[#14191f] p-6"><div className="mb-5 flex items-center gap-2"><Award size={19} className="text-accent" /><h2 className="text-xl font-bold">Badges earned</h2></div><div className="grid grid-cols-1 gap-3 sm:grid-cols-3">{["Early Maker", ...(completed.length ? ["First Light"] : []), ...(xp >= 250 ? ["Builder"] : [])].map((badge) => <div key={badge} className="rounded-xl border border-white/8 bg-white/[.03] p-4 text-center"><span className="mx-auto mb-3 grid h-10 w-10 place-items-center rounded-full bg-accent/15 text-accent"><Award size={19} /></span><p className="text-sm font-semibold">{badge}</p></div>)}</div></div></div></>;
}

function Stat({ icon, value, label }: { icon: React.ReactNode; value: string; label: string }) { return <div><span className="mb-1 block text-accent">{icon}</span><strong className="block text-xl">{value}</strong><span className="text-xs text-white/45">{label}</span></div>; }
