import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "CircuitQuest | Learn Arduino by building",
  description: "A gamified Arduino learning lab for the next generation of makers.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
