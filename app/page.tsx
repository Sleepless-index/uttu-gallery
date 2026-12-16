"use client";

import Link from "next/link";
import { DateBadge } from "@/components/layout/DateBadge";
import { DailyResetCountdown } from "@/components/home/DailyResetCountdown";
import { PatchCountdown } from "@/components/home/PatchCountdown";
import { useTrackerState } from "@/lib/hooks/useTrackerState";
import {
  IconArcanists,
  IconGarments,
  IconPlanner,
  IconMyCharacters,
  IconMyTeams,
  IconMyPsychubes,
} from "@/components/layout/navIcons";

const LINKS = [
  { href: "/characters", label: "Roster", icon: <IconMyCharacters /> },
  { href: "/teams", label: "Teams", icon: <IconMyTeams /> },
  { href: "/psychubes", label: "Psychubes", icon: <IconMyPsychubes /> },
  { href: "/gallery/arcanists", label: "Arcanists", icon: <IconArcanists /> },
  { href: "/gallery/garments", label: "Garments", icon: <IconGarments /> },
  { href: "/tools/planner", label: "Probability", icon: <IconPlanner /> },
];

function Tile({ href, label, icon }: { href: string; label: string; icon: React.ReactNode }) {
  return (
    <Link
      href={href}
      className="group flex min-h-16 items-center gap-3 rounded-2xl border border-[var(--color-border)] bg-[var(--color-panel)] p-3 text-[var(--color-text-dim)] transition-colors active:bg-[var(--color-surface)] sm:hover:border-[var(--color-border-strong)] sm:hover:text-[var(--color-text)]"
    >
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] [&_svg]:h-5 [&_svg]:w-5">
        {icon}
      </span>
      <span className="min-w-0 flex-1 truncate text-[0.9rem] font-semibold tracking-tight text-[var(--color-text)]">
        {label}
      </span>
      <span aria-hidden="true" className="hidden text-sm opacity-30 sm:inline transition-transform group-hover:translate-x-0.5 group-hover:opacity-80">
        →
      </span>
    </Link>
  );
}

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <div className="mb-3 flex items-center px-1">
      <h2 className="text-[0.68rem] font-semibold uppercase tracking-[0.18em] text-[var(--color-text-dim)]">{children}</h2>
      <span className="ml-3 h-px flex-1 bg-[var(--color-border)]" />
    </div>
  );
}

export default function HomePage() {
  const { state, hydrated, stats } = useTrackerState();
  const teams = state.teams.length;
  const psychubes = Object.keys(state.ownedPsychubes).length;
  const pct = stats.total > 0 ? Math.round((stats.owned / stats.total) * 100) : 0;

  return (
    <main className="relative flex min-h-full md:min-h-screen bg-[var(--color-bg)] px-4 py-6 sm:px-6 sm:py-12">
      <div className="page-scale relative mx-auto flex w-full max-w-2xl flex-col gap-7">
        <header className="px-1">
          <p className="mb-1.5 text-[0.68rem] font-bold uppercase tracking-[0.24em] text-[var(--color-text-dim)]">
            Reverse: 1999
          </p>
          <h1 className="text-[1.75rem] font-semibold leading-tight tracking-tight text-[var(--color-text)] sm:text-3xl">
            UTTU Gallery
          </h1>
        </header>

        {/* Collection overview */}
        <section aria-label="Your collection" className="overflow-hidden rounded-2xl border border-[var(--color-border)] bg-[var(--color-panel)]">
          <Link href="/characters" className="block p-4 transition-colors active:bg-[var(--color-surface)]">
            <div className="flex items-end justify-between gap-3">
              <div>
                <p className="text-[0.7rem] font-medium uppercase tracking-wide text-[var(--color-text-faint)]">Arcanists owned</p>
                <p className="mt-1 text-[2rem] font-semibold leading-none tracking-tight text-[var(--color-text)]">
                  {hydrated ? stats.owned : "–"}
                  <span className="ml-1 text-[1rem] font-medium text-[var(--color-text-faint)]">/ {stats.total}</span>
                </p>
              </div>
              <span className="pb-0.5 text-[0.85rem] font-semibold text-[var(--color-accent-hover)]">
                {hydrated && stats.owned === 0 ? "Build your roster →" : `${pct}%`}
              </span>
            </div>
            <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-[var(--color-surface)]" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label="Roster completion">
              <div className="h-full rounded-full bg-[var(--color-accent)]" style={{ width: `${hydrated ? pct : 0}%` }} />
            </div>
          </Link>
          <div className="grid grid-cols-2 divide-x divide-[var(--color-border)] border-t border-[var(--color-border)]">
            <Link href="/teams" className="px-4 py-3 transition-colors active:bg-[var(--color-surface)]">
              <p className="text-[0.7rem] font-medium uppercase tracking-wide text-[var(--color-text-faint)]">Teams</p>
              <p className="mt-0.5 text-[1.15rem] font-semibold text-[var(--color-text)]">{hydrated ? teams : "–"}</p>
            </Link>
            <Link href="/psychubes" className="px-4 py-3 transition-colors active:bg-[var(--color-surface)]">
              <p className="text-[0.7rem] font-medium uppercase tracking-wide text-[var(--color-text-faint)]">Psychubes</p>
              <p className="mt-0.5 text-[1.15rem] font-semibold text-[var(--color-text)]">{hydrated ? psychubes : "–"}</p>
            </Link>
          </div>
        </section>

        <section aria-label="Quick access">
          <SectionLabel>Quick access</SectionLabel>
          <nav className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-3">
            {LINKS.map((l) => (
              <Tile key={l.href} {...l} />
            ))}
          </nav>
        </section>

        <section aria-label="Status">
          <SectionLabel>Status</SectionLabel>
          <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between sm:gap-7 sm:px-2">
            <div className="hidden sm:block">
              <DateBadge scale={1.8} />
            </div>
            <div className="flex flex-col gap-2.5 sm:flex-row sm:gap-8">
              <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-panel)] px-4 py-4 sm:border-0 sm:bg-transparent sm:p-0">
                <DailyResetCountdown />
              </div>
              <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-panel)] px-4 py-4 sm:border-0 sm:bg-transparent sm:p-0">
                <PatchCountdown />
              </div>
            </div>
          </div>
        </section>

        <footer className="flex items-center justify-between border-t border-[var(--color-border)] px-1 pt-4 text-[0.62rem] uppercase tracking-wider text-[var(--color-text-dim)]">
          <span>Gallery interface</span>
          <span>v1.0</span>
        </footer>
      </div>
    </main>
  );
}
