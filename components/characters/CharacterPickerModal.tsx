"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import { visibleRoster, parseDisplayName } from "@/lib/data/roster";
import { useTrackerState } from "@/lib/hooks/useTrackerState";
import { afflatusIconPath } from "@/lib/assets/characterAssets";
import type { Afflatus, RarityFilter } from "@/lib/types";
import { Dropdown } from "@/components/ui/Dropdown";
import { FilterSection } from "@/components/ui/FilterSection";
import { IconFilter } from "@/components/ui/IconFilter";
import { useBodyScrollLock } from "@/lib/hooks/useBodyScrollLock";
import { PickerCard } from "@/components/characters/PickerCard";
import { searchResultDelayStyle } from "@/lib/searchResultAnimation";
import { useSheetDrag } from "@/components/ui/useSheetDrag";

interface CharacterPickerModalProps {
  /** Currently-selected character ids (owned/added), used to pre-check and to diff on Done. */
  selectedIds: Set<number>;
  onClose: () => void;
  /** Called once with the final selection when the user presses Done. */
  onDone: (ids: Set<number>) => void;
}

const AFFLATUS_ORDER: Afflatus[] = ["Star", "Plant", "Mineral", "Beast", "Spirit", "Intelligence"];

const RARITY_LABEL: Record<string, string> = {
  all: "All rarities",
  "6": "6★",
  "5": "5★",
  "4": "4★",
  "3": "3★",
  "2": "2★",
};

function IconSearch() {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
      <circle cx="7" cy="7" r="5" stroke="currentColor" strokeWidth="1.5" />
      <path d="M11 11L14.5 14.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

function IconClose() {
  return (
    <svg width="15" height="15" viewBox="0 0 16 16" fill="none">
      <path d="M4 4L12 12M12 4L4 12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

export function CharacterPickerModal({ selectedIds, onClose, onDone }: CharacterPickerModalProps) {
  const { sheetRef, dragProps } = useSheetDrag(onClose);
  useBodyScrollLock();
  const [draft, setDraft] = useState<Set<number>>(() => new Set(selectedIds));
  const [search, setSearch] = useState("");
  const [rarity, setRarity] = useState<RarityFilter>("all");
  const [afflatus, setAfflatus] = useState<Afflatus | "all">("all");
  const { state } = useTrackerState();

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return visibleRoster(state.settings.hideCn)
      .filter((c) => {
        if (q && !c.name.toLowerCase().includes(q)) return false;
        if (rarity !== "all" && c.rarity !== rarity) return false;
        if (afflatus !== "all" && c.afflatus !== afflatus) return false;
        return true;
      })
      .sort((a, b) => b.rarity - a.rarity || b.id - a.id);
  }, [search, rarity, afflatus, state.settings.hideCn]);

  function toggle(id: number) {
    setDraft((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  return (
    <div data-sheet="" className="fixed inset-0 z-[60] flex items-end justify-center bg-black/70 p-0 sm:backdrop-blur-sm sm:items-center sm:p-4" role="dialog" aria-modal="true" aria-label="Add characters">
      <div ref={sheetRef} className="sheet-panel flex h-[92dvh] w-full max-w-4xl flex-col overflow-hidden rounded-b-none rounded-t-3xl border border-b-0 border-[var(--color-border)] bg-[var(--color-panel)] shadow-2xl sm:h-auto sm:max-h-[88vh] sm:rounded-2xl sm:border-b">
        <div {...dragProps} className="flex h-7 shrink-0 justify-center pt-2.5 sm:hidden"><div className="h-1 w-10 rounded-full bg-[var(--color-border-strong)]" /></div>
        {/* Header */}
        <div {...dragProps} className="flex shrink-0 items-center justify-between gap-4 border-b border-[var(--color-border)] px-5 py-3 sm:py-4">
          <div>
            <h2 className="text-[0.95rem] font-semibold text-[var(--color-text)]">Add Characters</h2>
            <p className="text-[0.8rem] text-[var(--color-text-faint)] sm:text-[0.72rem]">
              {draft.size} selected
            </p>
          </div>
          <button
            onClick={onClose}
            aria-label="Close"
            className="flex h-10 w-10 items-center justify-center rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text-dim)] sm:h-8 sm:w-8 transition-colors hover:border-[var(--color-border-strong)] hover:bg-[var(--color-surface-hover)] hover:text-[var(--color-text)]"
          >
            <IconClose />
          </button>
        </div>

        {/* Filters */}
        <div className="flex shrink-0 flex-wrap items-center gap-2 px-5 py-3">
          <div className="relative min-w-0 flex-1 sm:w-44 sm:flex-none">
            <span className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-[var(--color-text-faint)]">
              <IconSearch />
            </span>
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              type="text"
              placeholder="Search arcanists…"
              className="w-full min-w-0 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] py-3 pl-8 pr-3 text-[0.9rem] sm:py-2 sm:text-[0.78rem] text-[var(--color-text)] outline-none transition-colors focus:border-[var(--color-accent)] placeholder:text-[var(--color-text-faint)]"
            />
          </div>

          <Dropdown
            label="Filters"
            icon={<IconFilter />}
            active={rarity !== "all" || afflatus !== "all"}
            panelClassName="right-0 w-[min(18rem,calc(100vw-2rem))]"
          >
            {(close) => (
              <div>
                <FilterSection title="Rarity">
                  <div className="flex flex-wrap gap-1">
                    {(["all", 6, 5, 4, 3, 2] as RarityFilter[]).map((key) => (
                      <button
                        key={String(key)}
                        onClick={() => setRarity(key)}
                        className={`rounded-lg px-2.5 py-1.5 text-[0.72rem] font-medium transition-colors
                          ${rarity === key ? "bg-[var(--color-accent)] text-white" : "bg-[var(--color-surface)] text-[var(--color-text-dim)] hover:text-[var(--color-text)]"}`}
                      >
                        {RARITY_LABEL[String(key)]}
                      </button>
                    ))}
                  </div>
                </FilterSection>

                <FilterSection title="Afflatus">
                  <div className="flex flex-wrap gap-1">
                    <button
                      onClick={() => setAfflatus("all")}
                      className={`rounded-lg px-2.5 py-1.5 text-[0.72rem] font-medium transition-colors
                        ${afflatus === "all" ? "bg-[var(--color-accent)] text-white" : "bg-[var(--color-surface)] text-[var(--color-text-dim)] hover:text-[var(--color-text)]"}`}
                    >
                      All
                    </button>
                    {AFFLATUS_ORDER.map((a) => (
                      <button
                        key={a}
                        onClick={() => setAfflatus(a)}
                        className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[0.72rem] font-medium transition-colors
                          ${afflatus === a ? "bg-[var(--color-accent)] text-white" : "bg-[var(--color-surface)] text-[var(--color-text-dim)] hover:text-[var(--color-text)]"}`}
                      >
                        <span className="relative h-4 w-4 shrink-0">
                          <Image
                            src={afflatusIconPath(a)}
                            alt=""
                            fill
                            sizes="16px"
                            className="object-contain"
                            style={{ filter: afflatus === a ? "brightness(0) invert(1)" : undefined }}
                          />
                        </span>
                        {a}
                      </button>
                    ))}
                  </div>
                </FilterSection>

                <div className="p-2">
                  <button
                    onClick={() => {
                      setRarity("all");
                      setAfflatus("all");
                      close();
                    }}
                    className="w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-1.5 text-center text-[0.72rem] font-medium text-[var(--color-text-dim)] transition-colors hover:border-[var(--color-border-strong)] hover:bg-[var(--color-surface-hover)] hover:text-[var(--color-text)]"
                  >
                    Clear all filters
                  </button>
                </div>
              </div>
            )}
          </Dropdown>
        </div>

        {/* Grid */}
        <div className="flex-1 overflow-y-auto px-5 py-4">
          {filtered.length === 0 ? (
            <p className="py-16 text-center text-[0.8rem] text-[var(--color-text-faint)]">
              No arcanists match your filters.
            </p>
          ) : (
            <div key={`${search}|${rarity}|${afflatus}`} className="grid grid-cols-3 gap-3 sm:grid-cols-5 md:grid-cols-6 lg:grid-cols-7">
              {filtered.map((c, i) => {
                const displayName = parseDisplayName(c.name);
                return (
                  <div key={c.id} className="animate-search-result" style={searchResultDelayStyle(i)}>
                    <PickerCard
                      id={c.id}
                      name={displayName.text}
                      italic={displayName.italic}
                      rarity={c.rarity}
                      afflatus={c.afflatus}
                      selected={draft.has(c.id)}
                      onToggle={() => toggle(c.id)}
                    />
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer */}
        <div
          className="flex shrink-0 items-center justify-end gap-2 border-t border-[var(--color-border)] bg-[var(--color-panel)] px-5 py-3"
          style={{ paddingBottom: "max(0.75rem, env(safe-area-inset-bottom))" }}
        >
          <button
            onClick={onClose}
            className="h-12 flex-1 rounded-lg border border-[var(--color-border)] px-4 text-[0.9rem] font-medium text-[var(--color-text-dim)] transition-colors hover:bg-[var(--color-surface-hover)] hover:text-[var(--color-text)] sm:h-auto sm:flex-none sm:border-transparent sm:py-2 sm:text-[0.78rem]"
          >
            Cancel
          </button>
          <button
            onClick={() => onDone(draft)}
            className="h-12 flex-[2] rounded-lg bg-[var(--color-accent)] px-5 text-[0.9rem] font-semibold text-white transition-colors hover:bg-[var(--color-accent-hover)] sm:h-auto sm:flex-none sm:py-2 sm:text-[0.78rem]"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
