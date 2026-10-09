"use client";

import Image from "next/image";
import { useMemo } from "react";
import { NumberField } from "@/components/ui/NumberField";
import { MilestoneRow } from "@/components/planner/MilestoneRow";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { useConfirmDialog } from "@/lib/hooks/useConfirmDialog";
import { usePlannerState } from "@/lib/hooks/usePlannerState";
import { calculateMilestones } from "@/lib/calculations/pullPlanner";
import { CLEARDROP_RATES } from "@/lib/types";
import { CURRENCY_ICONS } from "@/lib/assets/currencyAssets";

export function PlannerView() {
  const { state, hydrated, update, reset } = usePlannerState();
  const { requestConfirm, dialogProps } = useConfirmDialog();

  const totalPulls =
    Math.floor(state.cleardrops / CLEARDROP_RATES.perPull) +
    Math.floor(state.crystalDrops / CLEARDROP_RATES.perPull) +
    state.unilog;

  const milestones = useMemo(
    () =>
      calculateMilestones(totalPulls, 6, {
        pity: state.currentPity,
        guaranteed: state.guaranteed,
        copies: state.currentCopies,
      }),
    [totalPulls, state.currentPity, state.guaranteed, state.currentCopies]
  );

  if (!hydrated) {
    return (
      <div className="flex flex-1 items-center justify-center">
        <span className="text-[0.75rem] text-[var(--color-text-faint)]">Loading…</span>
      </div>
    );
  }

  return (
    <>
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-panel)] p-5">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-base font-semibold text-[var(--color-text)]">
              Pulls &amp; Target
            </h2>
            <button
              type="button"
              aria-label="Reset planner"
              title="Reset planner"
              onClick={() =>
                requestConfirm(
                  { title: "Reset the pull planner?", confirmLabel: "Reset", danger: true },
                  reset
                )
              }
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text-dim)] transition-colors hover:border-[var(--color-danger)] hover:bg-[var(--color-danger)] hover:text-white"
            >
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                <path
                  d="M13.2 8A5.2 5.2 0 1 1 11.6 4.3"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                />
                <path
                  d="M12.4 1.6v3h-3"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
          </div>
          <div className="flex flex-wrap gap-4">
            <NumberField
              label="Cleardrops"
              icon={CURRENCY_ICONS.cleardrops}
              value={state.cleardrops}
              onChange={(v) => update({ cleardrops: v })}
              min={0}
            />
            <NumberField
              label="Crystal Drops"
              icon={CURRENCY_ICONS.crystalDrops}
              value={state.crystalDrops}
              onChange={(v) => update({ crystalDrops: v })}
              min={0}
            />
            <NumberField
              label="Unilog"
              icon={CURRENCY_ICONS.unilog}
              value={state.unilog}
              onChange={(v) => update({ unilog: v })}
              min={0}
            />
            <NumberField
              label="Copies owned now"
              value={state.currentCopies}
              onChange={(v) => update({ currentCopies: Math.min(6, v) })}
              min={0}
              max={6}
            />
          </div>
        </div>

        <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-panel)] p-5">
          <div className="mb-3 flex h-8 items-center">
            <h2 className="text-base font-semibold text-[var(--color-text)]">
              Current pity
            </h2>
          </div>
          <div className="flex flex-wrap items-end gap-4">
            <NumberField
              label="Pity counter"
              value={state.currentPity}
              onChange={(v) => update({ currentPity: Math.min(69, v) })}
              min={0}
              max={69}
            />
            <div className="flex flex-col gap-1.5">
              <span className="text-[0.8rem] font-medium text-[var(--color-text-dim)] underline decoration-[var(--color-border-strong)] underline-offset-2">
                Guaranteed
              </span>
              <div className="flex overflow-hidden rounded-lg border border-[var(--color-border)]">
                <button
                  type="button"
                  onClick={() => update({ guaranteed: true })}
                  aria-pressed={state.guaranteed}
                  className={`flex h-9 w-14 items-center justify-center text-base font-semibold transition-colors
                    ${
                      state.guaranteed
                        ? "bg-[var(--color-accent)] text-white"
                        : "bg-[var(--color-surface)] text-[var(--color-text-faint)] hover:text-[var(--color-text)]"
                    }`}
                >
                  ✓
                </button>
                <button
                  type="button"
                  onClick={() => update({ guaranteed: false })}
                  aria-pressed={!state.guaranteed}
                  className={`flex h-9 w-14 items-center justify-center text-base font-semibold transition-colors
                    ${
                      !state.guaranteed
                        ? "bg-[var(--color-accent)] text-white"
                        : "bg-[var(--color-surface)] text-[var(--color-text-faint)] hover:text-[var(--color-text)]"
                    }`}
                >
                  ✗
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-4 rounded-xl border border-[var(--color-border)] bg-[var(--color-panel)] p-5">
        <div className="mb-3 grid grid-cols-[1fr_1.5fr_1.5fr] gap-4 px-0">
          <h2 className="text-base font-semibold text-[var(--color-text)]">
            Goal
          </h2>
          <span className="text-center text-xs font-medium uppercase tracking-wide text-[var(--color-text-faint)]">
            Chance w/ {totalPulls}
          </span>
          <span className="text-center text-xs font-medium uppercase tracking-wide text-[var(--color-text-faint)]">
            Avg Unilogs
          </span>
        </div>
        <div className="flex flex-col gap-1">
          {milestones.map((m) => (
            <MilestoneRow
              key={m.copies}
              label={m.label === "Base copy" ? "Base" : m.label}
              successChance={m.successChance}
              averagePulls={m.averagePulls}
              reached={state.currentCopies >= m.copies}
            />
          ))}
        </div>
      </div>

      {dialogProps && <ConfirmDialog {...dialogProps} />}
    </>
  );
}
