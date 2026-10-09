import Image from "next/image";
import { CURRENCY_ICONS } from "@/lib/assets/currencyAssets";

interface MilestoneRowProps {
  label: string;
  successChance: number;
  averagePulls: number;
  reached: boolean;
}

function chanceColor(pct: number): string {
  if (pct >= 0.5) return "var(--color-afl-star)";
  if (pct >= 0.15) return "var(--color-afl-beast)";
  return "var(--color-danger)";
}

export function MilestoneRow({
  label,
  successChance,
  averagePulls,
  reached,
}: MilestoneRowProps) {
  const pct = Math.round(successChance * 1000) / 10;
  const barWidth = reached ? 100 : Math.max(pct, 2);
  const color = reached ? "var(--color-success)" : chanceColor(successChance);
  const labelFitsInBar = barWidth >= 22;

  return (
    <div className="grid grid-cols-[1fr_1.5fr_1.5fr] items-center gap-4 border-b border-[var(--color-border)] py-0 last:border-b-0">
      <div className="relative flex h-10 items-center overflow-hidden rounded-md bg-[var(--color-surface)]">
        <div
          className="absolute inset-y-0 left-0 rounded-md"
          style={{ width: `${barWidth}%`, background: color }}
        />
        <div
          className="relative flex h-full items-center"
          style={labelFitsInBar ? { paddingLeft: "0.625rem" } : { paddingLeft: `calc(${barWidth}% + 0.5rem)` }}
        >
          <span className="whitespace-nowrap rounded-full bg-black/30 px-2.5 py-0.5 text-xs font-semibold text-white">
            {label}
          </span>
        </div>
      </div>

      <span
        className="text-center font-mono text-[0.95rem] font-semibold"
        style={{ color }}
      >
        {reached ? "owned" : `${pct}%`}
      </span>
      <span className="flex items-center justify-center gap-1.5 font-mono text-[0.95rem] text-[var(--color-text-dim)]">
        {Math.round(averagePulls)}
        <span className="relative h-6 w-6 shrink-0">
          <Image src={CURRENCY_ICONS.unilog} alt="" fill sizes="24px" className="object-contain" />
        </span>
      </span>
    </div>
  );
}
