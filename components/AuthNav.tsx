"use client";

import Link from "next/link";
import { LogOut, UserRound } from "lucide-react";
import { useEffect, useState } from "react";
import type { User } from "@supabase/supabase-js";
import { supabase } from "@/lib/supabase";

export function AuthNav() {
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    if (!supabase) return;
    void supabase.auth.getUser().then(({ data }) => setUser(data.user));
    const { data: subscription } = supabase.auth.onAuthStateChange((_event, session) => setUser(session?.user ?? null));
    return () => subscription.subscription.unsubscribe();
  }, []);

  if (!user) return <Link href="/login" className="hidden rounded-xl border border-white/12 bg-white/[.04] px-5 py-3 text-sm font-bold text-white hover:bg-white/[.09] sm:inline-flex">Log in</Link>;
  const name = String(user.user_metadata.display_name || user.email?.split("@")[0] || "Maker");
  return <div className="hidden items-center gap-2 sm:flex"><Link href="/profile" className="inline-flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-bold text-white/80 hover:bg-white/8"><UserRound size={16} className="text-accent" />{name}</Link><button onClick={() => void supabase?.auth.signOut()} aria-label="Log out" className="grid h-9 w-9 place-items-center rounded-lg text-white/55 hover:bg-white/8 hover:text-white"><LogOut size={16} /></button></div>;
}
