"use client";

import { useState } from "react";
import { Play, Send, Terminal } from "lucide-react";
import Editor from "@monaco-editor/react";
import { compileCode } from "@/lib/compiler";
import { getLevelTestName, runLevelTest } from "@/lib/simulator";

const starterCodeByLevel: Record<string, string> = {
  blink:
    "void setup() {\n  // set up your circuit\n  pinMode(13, OUTPUT);\n}\n\nvoid loop() {\n  // make it happen\n  digitalWrite(13, HIGH);\n  delay(500);\n  digitalWrite(13, LOW);\n  delay(500);\n}",
  traffic:
    "void setup() {\n  // red, yellow, green LEDs\n  pinMode(13, OUTPUT);\n  pinMode(12, OUTPUT);\n  pinMode(11, OUTPUT);\n}\n\nvoid loop() {\n  // make the traffic sequence\n}",
  sensor:
    "void setup() {\n  // photoresistor on A0, LED on pin 13\n  pinMode(13, OUTPUT);\n}\n\nvoid loop() {\n  int light = analogRead(A0);\n\n  // turn the LED on when it is dark\n}",
};

export default function EditorWorkspace({ levelId }: { levelId: string }) {
  const [code, setCode] = useState<string>(starterCodeByLevel[levelId] ?? starterCodeByLevel.blink);
  const testName = getLevelTestName(levelId);
  
  const [testStatus, setTestStatus] = useState<"Not run" | "Running" | "Passed" | "Failed">("Not run");
  const [testMessage, setTestMessage] = useState<string>("");

  const handleRun = async () => {
    setTestStatus("Running");
    setTestMessage("Compiling...");
    
    // 1. Compile
    const compileRes = await compileCode(code);
    if (compileRes.error || compileRes.stderr) {
      setTestStatus("Failed");
      setTestMessage(compileRes.error || compileRes.stderr || "Compilation failed");
      return;
    }

    if (!compileRes.hex) {
      setTestStatus("Failed");
      setTestMessage("No hex returned");
      return;
    }

    setTestMessage("Running simulation...");
    
    // 2. Simulate
    const simRes = await runLevelTest(levelId, compileRes.hex, code);
    
    if (simRes.passed) {
      setTestStatus("Passed");
      setTestMessage(simRes.message);
    } else {
      setTestStatus("Failed");
      setTestMessage(simRes.message);
    }
  };

  return (
    <section className="flex min-w-0 flex-col bg-[#0e1319] h-full">
      <div className="flex items-center justify-between border-b border-white/10 bg-[#171e27] px-4 py-3">
        <div className="flex items-center gap-3">
          <span className="mono rounded bg-white/8 px-2.5 py-1.5 text-xs font-medium text-accent">Arduino C++</span>
          <span className="mono hidden text-xs text-white/35 sm:block">main.ino</span>
        </div>
        <div className="flex gap-2">
          <button className="rounded-md p-2 text-white/40 hover:bg-white/8 hover:text-white" aria-label="Reset code">↻</button>
          <button className="rounded-md p-2 text-white/40 hover:bg-white/8 hover:text-white" aria-label="Editor settings">⚙</button>
        </div>
      </div>
      
      <div className="min-h-[410px] flex-1 bg-[#10161d]">
        <Editor
          height="100%"
          defaultLanguage="cpp"
          theme="vs-dark"
          value={code}
          onChange={(val) => setCode(val || "")}
          options={{
            minimap: { enabled: false },
            fontSize: 14,
            fontFamily: "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace",
            padding: { top: 20 },
            scrollBeyondLastLine: false,
          }}
        />
      </div>
      
      <div className="grid border-t border-white/10 bg-[#151c24] sm:grid-cols-[1fr_auto]">
        <div className="border-b border-white/10 p-4 sm:border-b-0 sm:border-r flex flex-col justify-center">
          <div className="mb-3 flex items-center gap-2 text-sm font-bold">
            <Terminal size={16} className="text-accent" />
            Test cases 
            <span className="ml-auto mono text-xs font-normal text-white/35">
              {testStatus === "Passed" ? "1 / 1 passed" : "0 / 1 passed"}
            </span>
          </div>
          <div className={`flex items-center justify-between rounded-lg px-3 py-2.5 text-xs ${testStatus === "Passed" ? "bg-emerald-900/30" : testStatus === "Failed" ? "bg-red-900/30" : "bg-black/20"}`}>
            <span className="text-white/60">01 · {testName}</span>
            <span className={`font-medium ${
              testStatus === "Passed" ? "text-emerald-400" : 
              testStatus === "Failed" ? "text-red-400" : 
              testStatus === "Running" ? "text-accent animate-pulse" : 
              "text-white/30"
            }`}>
              {testStatus}
            </span>
          </div>
          {testMessage && testStatus !== "Not run" && testStatus !== "Running" && (
            <div className={`mt-2 text-xs p-2 rounded ${testStatus === "Passed" ? "text-emerald-300/80 bg-emerald-900/20" : "text-red-300/80 bg-red-900/20"}`}>
              {testMessage}
            </div>
          )}
        </div>
        <div className="flex items-center gap-2 p-4 self-center">
          <button onClick={handleRun} disabled={testStatus === "Running"} className="inline-flex items-center gap-2 rounded-lg border border-white/15 px-4 py-2.5 text-sm font-bold text-white/80 transition hover:bg-white/8 disabled:opacity-50">
            <Play size={15} fill="currentColor" />
            {testStatus === "Running" ? "Running..." : "Run"}
          </button>
          <button className="inline-flex items-center gap-2 rounded-lg bg-accent px-4 py-2.5 text-sm font-extrabold text-[#17120a] transition hover:bg-[#ffd15b]">
            <Send size={15} />
            Submit
          </button>
        </div>
      </div>
    </section>
  );
}
