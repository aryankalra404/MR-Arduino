export function ProgressBar({ value, label }: { value: number; label?: string }) {
  return <div className="w-full"><div className="mb-2 flex justify-between text-xs font-semibold text-white/60"><span>{label ?? "Progress"}</span><span>{value}%</span></div><div className="h-2 overflow-hidden rounded-full bg-white/10"><div className="h-full rounded-full bg-accent transition-all" style={{ width: `${value}%` }} /></div></div>;
}
