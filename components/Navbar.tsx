import Link from "next/link";
import { CircuitBoard } from "lucide-react";
import { Button } from "./Button";

export function Navbar() {
  return <header className="relative z-10 mx-auto flex max-w-7xl items-center justify-between px-5 py-5 sm:px-8">
    <Link href="/" className="flex items-center gap-2.5 text-xl font-extrabold tracking-tight"><span className="grid h-9 w-9 place-items-center rounded-xl bg-accent text-black"><CircuitBoard size={21} /></span>Circuit<span className="text-accent">Quest</span></Link>
    <nav className="flex items-center gap-2"><Link href="/leaderboard" className="hidden px-3 py-2 text-sm text-white/60 hover:text-white sm:block">Leaderboard</Link><Button href="/profile" variant="ghost" className="hidden sm:inline-flex">Login</Button><Button href="/levels">Start building</Button></nav>
  </header>;
}
