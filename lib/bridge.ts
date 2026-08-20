export type CircuitComponent = {
  id: string;
  type: "led" | "resistor" | "button";
  anode?: string;
  cathode?: string;
  a?: string;
  b?: string;
};

export type CircuitGraph = {
  components: CircuitComponent[];
  wires: Array<{ from: string; to: string }>;
};

export type SimulationStatus = "idle" | "valid" | "invalid" | "running";
