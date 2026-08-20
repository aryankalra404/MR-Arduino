export type Level = {
  id: string;
  title: string;
  description: string;
  objective: string;
  difficulty: "Rookie" | "Builder" | "Engineer";
  xp: number;
  locked: boolean;
  completed?: boolean;
};

export const levels: Level[] = [
  { id: "blink", title: "First Light", description: "Your first conversation with an Arduino.", objective: "Make the onboard LED blink in a steady rhythm.", difficulty: "Rookie", xp: 100, locked: false, completed: true },
  { id: "traffic", title: "Traffic Tamer", description: "Turn a set of LEDs into a tiny traffic system.", objective: "Sequence three LEDs like a real intersection.", difficulty: "Rookie", xp: 150, locked: false },
  { id: "sensor", title: "Sense & Respond", description: "Read the world through a photoresistor.", objective: "Light an LED when the room gets dark.", difficulty: "Builder", xp: 250, locked: false },
  { id: "servo", title: "Servo Sidekick", description: "Bring your code into motion.", objective: "Sweep a servo based on a sensor value.", difficulty: "Builder", xp: 300, locked: true },
  { id: "quest", title: "Quest Control", description: "Your first bridge to immersive hardware.", objective: "Send a signal to your VR circuit lab.", difficulty: "Engineer", xp: 500, locked: true },
];

export const leaderboard = [
  ["Maya Chen", "4,820", "Circuit Sage"], ["Rohan Shah", "4,560", "Speed Builder"],
  ["Alex Moreno", "4,175", "VR Pioneer"], ["Priya Nair", "3,940", "Logic Lord"],
  ["Jordan Lee", "3,720", "Spark Maker"], ["Nina Patel", "3,460", "Breadboard Pro"],
  ["Sam Wilson", "3,180", "First Light"], ["You", "1,250", "Rookie"],
] as const;

export const profile = {
  name: "Aryan",
  xp: 1250,
  completed: ["First Light"],
  badges: ["Early Maker", "First Light", "Bug Hunter"],
};
