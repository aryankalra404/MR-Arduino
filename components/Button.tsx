import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { ComponentProps, ReactNode } from "react";

type Props = ComponentProps<typeof Link> & { children: ReactNode; variant?: "primary" | "ghost"; showArrow?: boolean };

export function Button({ children, variant = "primary", showArrow = false, className = "", ...props }: Props) {
  const styles = variant === "primary"
    ? "bg-accent text-[#16120a] hover:bg-[#ffd15b] shadow-glow"
    : "border border-white/12 bg-white/[.04] text-white hover:bg-white/[.09]";
  return <Link className={`inline-flex items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-bold transition-all hover:-translate-y-0.5 ${styles} ${className}`} {...props}>{children}{showArrow && <ArrowUpRight size={17} strokeWidth={2.5} />}</Link>;
}
