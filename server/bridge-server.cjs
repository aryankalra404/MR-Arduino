const { createServer } = require("node:http");
const { Server } = require("socket.io");

const port = Number(process.env.BRIDGE_PORT || 3001);
const httpServer = createServer();
const io = new Server(httpServer, { cors: { origin: "*" } });
const sessions = new Map();

function getSession(id) {
  if (!sessions.has(id)) sessions.set(id, { code: "", circuit: { components: [], wires: [] }, timers: [] });
  return sessions.get(id);
}

function neighbors(graph, node, includeLed) {
  const next = [];
  for (const wire of graph.wires || []) {
    if (wire.from === node) next.push(wire.to);
    if (wire.to === node) next.push(wire.from);
  }
  for (const component of graph.components || []) {
    const isLed = component.type === "led";
    if (isLed && !includeLed) continue;
    const a = component.a ?? component.anode;
    const b = component.b ?? component.cathode;
    if (a === node && b) next.push(b);
    if (b === node && a) next.push(a);
  }
  return next;
}

function pathExists(graph, start, end) {
  const queue = [start];
  const seen = new Set();
  while (queue.length) {
    const node = queue.shift();
    if (node === end) return true;
    if (seen.has(node)) continue;
    seen.add(node);
    queue.push(...neighbors(graph, node, false));
  }
  return false;
}

function validateCircuit(graph, pin = "D13") {
  const led = (graph.components || []).find((component) => component.type === "led");
  if (!led) return { ok: false, message: "Add an LED to your VR circuit." };
  if (!led.anode || !led.cathode) return { ok: false, message: "The LED needs an anode and cathode connection." };
  if (!pathExists(graph, pin, led.anode)) return { ok: false, message: `${pin} is not connected to the LED anode.` };
  if (!pathExists(graph, led.cathode, "GND")) return { ok: false, message: "Connect the LED cathode to GND." };
  return { ok: true, componentId: led.id, message: `${pin} is wired to ${led.id}.` };
}

function parseBlink(code) {
  const hasSetup = /void\s+setup\s*\(/.test(code);
  const hasLoop = /void\s+loop\s*\(/.test(code);
  const hasOutput = /pinMode\s*\(\s*(?:13|LED_BUILTIN)\s*,\s*OUTPUT\s*\)/.test(code);
  const calls = [...code.matchAll(/digitalWrite\s*\(\s*(?:13|LED_BUILTIN)\s*,\s*(HIGH|LOW)\s*\)\s*;?\s*(?:delay\s*\(\s*(\d+)\s*\)\s*;?)?/g)];
  if (!hasSetup || !hasLoop) return { ok: false, message: "Add both void setup() and void loop()." };
  if (!hasOutput) return { ok: false, message: "Configure pin 13 with pinMode(LED_BUILTIN, OUTPUT)." };
  if (calls.length < 2 || !calls.some((call) => call[1] === "HIGH") || !calls.some((call) => call[1] === "LOW")) return { ok: false, message: "Blink needs digitalWrite(..., HIGH) and digitalWrite(..., LOW)." };
  return { ok: true, instructions: calls.map((call) => ({ value: call[1] === "HIGH", wait: Number(call[2] || 500) })) };
}

function clearTimers(session) { session.timers.forEach(clearTimeout); session.timers = []; }
function runSimulation(sessionId) {
  const session = getSession(sessionId);
  clearTimers(session);
  const program = parseBlink(session.code);
  if (!program.ok) return io.to(sessionId).emit("code:result", { ok: false, message: program.message });
  const wiring = validateCircuit(session.circuit);
  if (!wiring.ok) return io.to(sessionId).emit("circuit:result", wiring);
  io.to(sessionId).emit("code:result", { ok: true, message: "Code accepted for simulation." });
  io.to(sessionId).emit("circuit:result", wiring);
  // Arduino's loop() runs forever. Keep only one pending timer so a new Run
  // cleanly replaces the previous simulation without accumulating timers.
  const runInstruction = (index) => {
    const instruction = program.instructions[index];
    io.to(sessionId).emit("simulation:led", { componentId: wiring.componentId, on: instruction.value });
    const nextIndex = (index + 1) % program.instructions.length;
    const timer = setTimeout(() => runInstruction(nextIndex), instruction.wait);
    session.timers = [timer];
  };
  runInstruction(0);
}

io.on("connection", (socket) => {
  socket.on("session:join", ({ sessionId }) => {
    const id = String(sessionId || "demo-room").slice(0, 40);
    socket.join(id);
    const session = getSession(id);
    socket.emit("session:state", { code: session.code, circuit: session.circuit });
  });
  socket.on("code:update", ({ sessionId, code }) => { getSession(sessionId).code = String(code).slice(0, 20_000); });
  socket.on("circuit:update", ({ sessionId, circuit }) => {
    const session = getSession(sessionId);
    session.circuit = circuit || { components: [], wires: [] };
    io.to(sessionId).emit("circuit:result", validateCircuit(session.circuit));
  });
  socket.on("simulation:run", ({ sessionId }) => runSimulation(sessionId));
});

httpServer.listen(port, "0.0.0.0", () => console.log(`CircuitQuest bridge listening on http://0.0.0.0:${port}`));
