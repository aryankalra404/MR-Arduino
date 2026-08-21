import { Navbar } from "@/components/Navbar";
import { LiveProfile } from "@/components/LiveProfile";

export default function ProfilePage() { return <main className="min-h-screen bg-[#0b0d10]"><Navbar /><section className="mx-auto max-w-5xl px-5 py-10 sm:px-8"><p className="mono text-xs text-accent">MAKER PROFILE</p><LiveProfile /></section></main>; }
