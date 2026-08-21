"use client";

import { useEffect } from "react";

export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => { console.error(error); }, [error]);
  return <main className="grid min-h-screen place-items-center bg-[#0b0d10] p-6 text-center text-white"><div><p className="mono text-sm text-accent">CIRCUIT INTERRUPTED</p><h1 className="mt-3 text-4xl font-extrabold">Something needs a reset.</h1><p className="mt-3 max-w-md text-sm text-white/55">The app hit an unexpected issue. Your code draft is stored locally.</p><button onClick={reset} className="mt-7 rounded-xl bg-accent px-5 py-3 text-sm font-bold text-[#17120a]">Try again</button></div></main>;
}
