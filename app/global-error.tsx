"use client";

export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return <html lang="en"><body style={{ margin: 0, background: "#0b0d10", color: "#fff", fontFamily: "system-ui", display: "grid", minHeight: "100vh", placeItems: "center" }}><main style={{ textAlign: "center" }}><p style={{ color: "#fab71e" }}>CIRCUIT INTERRUPTED</p><h1>Something needs a reset.</h1><button onClick={reset} style={{ border: 0, borderRadius: 10, background: "#fab71e", padding: "12px 18px", fontWeight: 700 }}>Try again</button></main></body></html>;
}
