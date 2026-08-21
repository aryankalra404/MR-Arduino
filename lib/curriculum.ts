export type Lesson = {
  concept: string;
  intro: string;
  learn: Array<{ title: string; body: string; code?: string }>;
  vrSteps: string[];
  checkQuestion: { prompt: string; choices: string[]; answer: number; explanation: string };
  makerTip: string;
};

export const curriculum: Record<string, Lesson> = {
  blink: {
    concept: "Output · LED circuit · loops",
    intro: "Before you build, learn the tiny conversation between an Arduino pin and an LED.",
    learn: [
      { title: "An LED needs a complete path", body: "Electricity travels from an Arduino output pin, through a resistor and LED, then back to GND. Reverse the LED and it will not light." },
      { title: "The resistor is the LED's bodyguard", body: "A resistor limits current so the LED stays safe. Put it in series with either LED leg.", code: "D13 → resistor → LED (+) → LED (−) → GND" },
      { title: "Arduino code has two rhythms", body: "setup() prepares the board once. loop() repeats your instructions forever.", code: "setup()  → runs once\nloop()   → repeats forever" },
    ],
    vrSteps: ["Snap one jumper wire from D13 to the resistor.", "Connect the resistor to the long LED leg (anode).", "Connect the short LED leg (cathode) to GND."],
    checkQuestion: { prompt: "Why does the LED circuit need a resistor?", choices: ["To make the LED brighter", "To limit current and protect the LED", "To make loop() run"], answer: 1, explanation: "Exactly — the resistor prevents too much current from damaging the LED." },
    makerTip: "If the LED does not light, first check its direction: long leg to the signal path, short leg to GND.",
  },
  traffic: {
    concept: "Sequencing · timing · outputs",
    intro: "Build a miniature intersection by controlling lights in a predictable order.",
    learn: [{ title: "One output at a time", body: "Traffic lights are a sequence of states. Turn one LED on, wait, then change the state." }, { title: "Timing tells the story", body: "delay() pauses the program in milliseconds. 1000 ms equals one second.", code: "delay(1000); // one second" }],
    vrSteps: ["Connect each LED to a separate digital pin through a resistor.", "Connect every LED cathode to GND.", "Keep your wire colors consistent so the circuit is easy to debug."],
    checkQuestion: { prompt: "How many milliseconds are in one second?", choices: ["100", "1,000", "10,000"], answer: 1, explanation: "Correct. delay(1000) pauses for one second." },
    makerTip: "Write your sequence on paper before coding it — red, red+amber, green, amber.",
  },
};

export function getLesson(levelId: string): Lesson {
  return curriculum[levelId] ?? curriculum.blink;
}
