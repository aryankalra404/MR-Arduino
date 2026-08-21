"use client";

import { useEffect, useState } from "react";
import { LeaderboardRow } from "@/components/LeaderboardRow";
import { supabase } from "@/lib/supabase";

type Maker = { id: string; display_name: string; xp: number };

export function LiveLeaderboard() {
  const [makers, setMakers] = useState<Maker[]>([]);
  const [message, setMessage] = useState("Loading makers…");

  useEffect(() => {
    if (!supabase) return setMessage("Connect Supabase to show the global leaderboard.");
    const client = supabase;
    async function load() {
      const { data, error } = await client.from("profiles").select("id, display_name, xp").order("xp", { ascending: false }).limit(50);
      if (error) return setMessage(error.message);
      setMakers(data ?? []); setMessage("");
    }
    void load();
    const channel = client.channel("leaderboard").on("postgres_changes", { event: "*", schema: "public", table: "profiles" }, load).subscribe();
    return () => { void client.removeChannel(channel); };
  }, []);

  if (message) return <p className="p-6 text-sm text-white/50">{message}</p>;
  if (!makers.length) return <p className="p-6 text-sm text-white/50">No makers yet — be the first to complete a circuit.</p>;
  return <>{makers.map((maker, index) => <LeaderboardRow key={maker.id} rank={index + 1} entry={[maker.display_name, maker.xp.toLocaleString(), rankLabel(maker.xp)]} />)}</>;
}

function rankLabel(xp: number) { return xp >= 500 ? "Circuit Sage" : xp >= 250 ? "Builder" : xp >= 100 ? "First Light" : "Rookie"; }
