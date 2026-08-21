"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { io, type Socket } from "socket.io-client";
import { useRouter } from "next/navigation";
import { CheckCircle2, CircleAlert, Play, Send, Terminal, Wifi } from "lucide-react";
import { completeLevel } from "@/lib/progress";
import { levels } from "@/lib/mockData";

const starterCode = `// Goal: make the onboard LED blink once per second.
// Tip: use digitalWrite(LED_BUILTIN, HIGH) and delay(1000).

void setup() {
  pinMode(LED_BUILTIN, OUTPUT);
}

void loop() {
  // 1. Turn the LED on

  // 2. Wait one second

  // 3. Turn the LED off, then wait one second
}`;

type Result = { kind: "idle" | "success" | "error"; message: string };

export function ArduinoWorkspace({ levelId }: { levelId: string }) {
  const router = useRouter();
  const storageKey = `circuitquest:${levelId}:code`;
  const [code, setCode] = useState(starterCode);
  const [result, setResult] = useState<Result>({ kind: "idle", message: "Write code, then run the test." });
  const [bridgeUrl, setBridgeUrl] = useState("http://localhost:3001");
  const [sessionId, setSessionId] = useState("demo-room");
  const [connected, setConnected] = useState(false);
  const [vrLedOn, setVrLedOn] = useState(false);
  const [codeAccepted, setCodeAccepted] = useState(false);
  const [circuitAccepted, setCircuitAccepted] = useState(false);
  const [isCompleting, setIsCompleting] = useState(false);
  const socketRef = useRef<Socket | null>(null);
  const lineNumbers = useMemo(() => code.split("\n").map((_, i) => i + 1).join("\n"), [code]);

  useEffect(() => {
    const draft = window.localStorage.getItem(storageKey);
    if (draft) setCode(draft);
  }, [storageKey]);
  useEffect(() => () => { socketRef.current?.disconnect(); }, []);

  function connectBridge() {
    socketRef.current?.disconnect();
    const socket = io(bridgeUrl, { transports: ["websocket"] });
    socketRef.current = socket;
    socket.on("connect", () => {
      setConnected(true);
      socket.emit("session:join", { sessionId });
      socket.emit("code:update", { sessionId, code });
      setResult({ kind: "idle", message: `Connected to VR session “${sessionId}”.` });
    });
    socket.on("disconnect", () => setConnected(false));
    socket.on("connect_error", () => { setConnected(false); setResult({ kind: "error", message: "Could not reach the bridge. Start pnpm bridge first." }); });
    socket.on("code:result", (message: { ok: boolean; message: string }) => {
      setCodeAccepted(message.ok);
      setResult({ kind: message.ok ? "success" : "error", message: message.message });
    });
    socket.on("circuit:result", (message: { ok: boolean; message: string }) => {
      setCircuitAccepted(message.ok);
      setResult({ kind: message.ok ? "success" : "error", message: message.message });
    });
    socket.on("simulation:led", (event: { on: boolean }) => setVrLedOn(event.on));
    socket.on("simulation:complete", () => setResult({ kind: "success", message: "Simulation sent to Quest." }));
  }

  useEffect(() => {
    if (!codeAccepted || !circuitAccepted || isCompleting || levelId !== "blink") return;
    const level = levels.find((item) => item.id === levelId);
    if (!level) return;
    setIsCompleting(true);
    void completeLevel(levelId, level.xp).then(() => {
      setResult({ kind: "success", message: "First Light cleared! Level 2 is now unlocked." });
      window.setTimeout(() => router.push("/levels/traffic"), 1200);
    });
  }, [circuitAccepted, codeAccepted, isCompleting, levelId, router]);

  function updateCode(value: string) {
    setCode(value);
    window.localStorage.setItem(storageKey, value);
    socketRef.current?.emit("code:update", { sessionId, code: value });
    setResult({ kind: "idle", message: "Draft saved locally." });
  }

  function verify() {
    if (connected) {
      setCodeAccepted(false);
      setCircuitAccepted(false);
      socketRef.current?.emit("code:update", { sessionId, code });
      socketRef.current?.emit("simulation:run", { sessionId });
      setResult({ kind: "idle", message: "Checking your code and VR wiring…" });
      return;
    }
    const hasBalancedBraces = (code.match(/\{/g) ?? []).length === (code.match(/\}/g) ?? []).length;
    const hasSetup = /void\s+setup\s*\(/.test(code);
    const hasLoop = /void\s+loop\s*\(/.test(code);
    const hasOutput = /pinMode\s*\(\s*LED_BUILTIN\s*,\s*OUTPUT\s*\)/.test(code);
    const hasHigh = /digitalWrite\s*\(\s*LED_BUILTIN\s*,\s*HIGH\s*\)/.test(code);
    const hasLow = /digitalWrite\s*\(\s*LED_BUILTIN\s*,\s*LOW\s*\)/.test(code);
    const hasDelay = /delay\s*\(\s*\d+\s*\)/.test(code);
    if (!hasBalancedBraces) return setResult({ kind: "error", message: "Syntax check: your curly braces do not match." });
    if (!hasSetup || !hasLoop) return setResult({ kind: "error", message: "Add both void setup() and void loop() to continue." });
    if (!hasOutput || !hasHigh || !hasLow || !hasDelay) return setResult({ kind: "error", message: "Blink needs pinMode(LED_BUILTIN, OUTPUT), HIGH, LOW, and delay()." });
    setResult({ kind: "success", message: "Browser check passed. Connect VR to validate wiring." });
  }

  return <section className="flex min-w-0 flex-col bg-[#0e1319]">
    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 bg-[#171e27] px-4 py-3"><div className="flex items-center gap-3"><span className="mono rounded bg-white/8 px-2.5 py-1.5 text-xs font-medium text-accent">Arduino C++</span><span className="mono hidden text-xs text-white/35 sm:block">main.ino</span></div><div className="flex items-center gap-2"><span className={`hidden h-2 w-2 rounded-full sm:block ${connected ? "bg-emerald-400" : "bg-white/25"}`} /><span className="text-xs text-white/35">{connected ? "VR bridge connected" : "Autosaved"}</span></div></div>
    <div className="flex flex-wrap items-center gap-2 border-b border-white/10 bg-black/15 px-4 py-2"><Wifi size={14} className={connected ? "text-emerald-400" : "text-white/35"} /><input aria-label="Bridge URL" value={bridgeUrl} onChange={(event) => setBridgeUrl(event.target.value)} className="mono w-44 rounded-md border border-white/[.14] bg-white/[.04] px-2 py-1 text-xs text-white/70 outline-none focus:border-accent/60" /><input aria-label="VR session code" value={sessionId} onChange={(event) => setSessionId(event.target.value)} className="mono w-28 rounded-md border border-white/[.14] bg-white/[.04] px-2 py-1 text-xs text-white/70 outline-none focus:border-accent/60" /><button onClick={connectBridge} className="rounded-md bg-white/10 px-3 py-1 text-xs font-bold hover:bg-white/15">{connected ? "Reconnect VR" : "Connect VR"}</button>{connected && <span className={`ml-auto text-xs font-semibold ${vrLedOn ? "text-accent" : "text-white/35"}`}>VR LED {vrLedOn ? "ON" : "OFF"}</span>}</div>
    <div className="relative min-h-[410px] flex-1 overflow-auto bg-[#10161d] py-5"><pre aria-hidden className="mono pointer-events-none absolute left-0 top-5 select-none border-r border-white/5 px-4 text-right text-sm leading-7 text-white/20">{lineNumbers}</pre><textarea aria-label="Arduino code editor" spellCheck={false} value={code} onChange={(event) => updateCode(event.target.value)} className="mono min-h-[410px] w-full min-w-[600px] resize-none border-0 bg-transparent py-0 pl-[58px] pr-6 text-sm leading-7 text-white/80 outline-none placeholder:text-white/25" /></div>
    <div className="grid border-t border-white/10 bg-[#151c24] sm:grid-cols-[1fr_auto]"><div className="border-b border-white/10 p-4 sm:border-b-0 sm:border-r"><div className="mb-3 flex items-center gap-2 text-sm font-bold"><Terminal size={16} className="text-accent" />Live validation <span className="ml-auto mono text-xs font-normal text-white/35">{result.kind === "success" ? "1 / 1 passed" : "0 / 1 passed"}</span></div><div className={`flex items-center justify-between rounded-lg px-3 py-2.5 text-xs ${result.kind === "success" ? "bg-emerald-400/10 text-emerald-300" : result.kind === "error" ? "bg-red-400/10 text-red-200" : "bg-black/20 text-white/60"}`}><span className="flex items-center gap-2">{result.kind === "success" ? <CheckCircle2 size={15} /> : result.kind === "error" ? <CircleAlert size={15} /> : null}{result.message}</span></div></div><div className="flex items-center gap-2 p-4"><button onClick={verify} className="inline-flex items-center gap-2 rounded-lg border border-white/15 px-4 py-2.5 text-sm font-bold text-white/80 transition hover:bg-white/8"><Play size={15} fill="currentColor" />Run</button><button onClick={verify} className="inline-flex items-center gap-2 rounded-lg bg-accent px-4 py-2.5 text-sm font-extrabold text-[#17120a] transition hover:bg-[#ffd15b]"><Send size={15} />Submit live</button></div></div>
  </section>;
}
