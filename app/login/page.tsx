"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { CircuitBoard } from "lucide-react";
import { isSupabaseConfigured, supabase } from "@/lib/supabase";

export default function LoginPage() {
  const router = useRouter();
  const [isSignUp, setIsSignUp] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!supabase) return setMessage("Supabase is not configured. Add the values in .env.local and restart the app.");
    setBusy(true); setMessage("");
    const result = isSignUp
      ? await supabase.auth.signUp({ email, password, options: { data: { display_name: name.trim() || email.split("@")[0] } } })
      : await supabase.auth.signInWithPassword({ email, password });
    setBusy(false);
    if (result.error) return setMessage(result.error.message);
    if (isSignUp && !result.data.session) return setMessage("Account created. Check your email to confirm it, then log in.");
    router.push("/levels"); router.refresh();
  }

  return <main className="grid min-h-screen place-items-center bg-[#0b0d10] px-5 text-white"><section className="w-full max-w-md rounded-3xl border border-white/10 bg-[#14191f] p-7 shadow-2xl sm:p-9"><Link href="/" className="mb-8 flex items-center gap-2.5 text-xl font-extrabold"><span className="grid h-9 w-9 place-items-center rounded-xl bg-accent text-black"><CircuitBoard size={21} /></span>Circuit<span className="text-accent">Quest</span></Link><p className="mono text-xs text-accent">MAKER ACCOUNT</p><h1 className="mt-2 text-3xl font-black">{isSignUp ? "Start your quest." : "Welcome back."}</h1><p className="mt-2 text-sm leading-6 text-white/55">Save your builds, earn XP, and climb the maker leaderboard.</p><form onSubmit={submit} className="mt-7 space-y-4">{isSignUp && <Field label="Display name" value={name} onChange={setName} placeholder="Aryan" />}<Field label="Email" type="email" value={email} onChange={setEmail} placeholder="you@example.com" /><Field label="Password" type="password" value={password} onChange={setPassword} placeholder="At least 6 characters" />{message && <p className="rounded-lg bg-white/[.06] px-3 py-2 text-sm text-white/75">{message}</p>}<button disabled={busy || !isSupabaseConfigured} className="w-full rounded-xl bg-accent px-5 py-3 font-extrabold text-[#17120a] disabled:cursor-not-allowed disabled:opacity-40">{busy ? "Please wait…" : isSignUp ? "Create account" : "Log in"}</button></form><button onClick={() => { setIsSignUp(!isSignUp); setMessage(""); }} className="mt-5 w-full text-sm font-semibold text-accent hover:text-[#ffd15b]">{isSignUp ? "Already have an account? Log in" : "New maker? Create an account"}</button></section></main>;
}

function Field({ label, value, onChange, type = "text", placeholder }: { label: string; value: string; onChange: (value: string) => void; type?: string; placeholder: string }) { return <label className="block text-sm font-semibold text-white/75">{label}<input required minLength={type === "password" ? 6 : undefined} type={type} value={value} onChange={(event) => onChange(event.target.value)} placeholder={placeholder} className="mt-2 w-full rounded-xl border border-white/10 bg-black/20 px-3 py-3 font-normal text-white outline-none placeholder:text-white/25 focus:border-accent/60" /></label>; }
