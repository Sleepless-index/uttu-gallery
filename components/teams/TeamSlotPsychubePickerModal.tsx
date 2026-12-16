"use client";

import { useMemo, useState } from "react";
import { visiblePsychubes } from "@/lib/data/psychubes";
import { useTrackerState } from "@/lib/hooks/useTrackerState";
import { useBodyScrollLock } from "@/lib/hooks/useBodyScrollLock";
import { PsychubePickerTile } from "@/components/psychubes/PsychubePickerTile";
import type { PsychubeProgress } from "@/lib/types";
import { searchResultDelayStyle } from "@/lib/searchResultAnimation";
import { useSheetDrag } from "@/components/ui/useSheetDrag";

interface TeamSlotPsychubePickerModalProps {
  /** The character in this slot, used to compute "Recommended" sorting. */
  characterId: number;
  ownedPsychubes: Record<number, PsychubeProgress>;
  /** Psychube ids already equipped on OTHER slots in this same team — shown disabled. */
  disabledIds: Set<number>;
  currentPsychubeId?: number;
  onClose: () => void;
  onPick: (psychubeId: number | null) => void;
}

function IconClose() {
  return (
    <svg width="15" height="15" viewBox="0 0 16 16" fill="none">
      <path d="M4 4L12 12M12 4L4 12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

function IconSearch() {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
      <circle cx="7" cy="7" r="5" stroke="currentColor" strokeWidth="1.5" />
      <path d="M11 11L14.5 14.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

export function TeamSlotPsychubePickerModal({
  characterId,
  ownedPsychubes,
  disabledIds,
  currentPsychubeId,
  onClose,
  onPick,
}: TeamSlotPsychubePickerModalProps) {
  const { sheetRef, dragProps } = useSheetDrag(onClose);
  useBodyScrollLock();
  const [search, setSearch] = useState("");
  const { state } = useTrackerState();

  const owned = useMemo(
    () => visiblePsychubes(state.settings.hideCn).filter((p) => ownedPsychubes[p.id]),
    [ownedPsychubes, state.settings.hideCn]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return owned
      .filter((p) => !q || p.name.toLowerCase().includes(q))
      .sort((a, b) => {
        const aRec = a.characterIds?.includes(characterId) ? 1 : 0;
        const bRec = b.characterIds?.includes(characterId) ? 1 : 0;
        if (aRec !== bRec) return bRec - aRec;
        return b.rarity - a.rarity || b.id - a.id;
      });
  }, [owned, search, characterId]);

  return (
    <div
      data-sheet="" className="fixed inset-0 z-[70] flex items-end justify-center bg-black/70 p-0 sm:backdrop-blur-sm sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Choose a Psychube"
      onClick={onClose}
    >
      <div
        ref={sheetRef} className="sheet-panel flex h-[92dvh] w-full max-w-4xl flex-col overflow-hidden rounded-b-none rounded-t-3xl border border-b-0 border-[var(--color-border)] bg-[var(--color-panel)] shadow-2xl sm:h-auto sm:max-h-[88vh] sm:rounded-2xl sm:border-b"
        onClick={(e) => e.stopPropagation()}
      >
        <div {...dragProps} className="flex h-7 shrink-0 justify-center pt-2.5 sm:hidden"><div className="h-1 w-10 rounded-full bg-[var(--color-border-strong)]" /></div>
        <div {...dragProps} className="flex shrink-0 items-center justify-between gap-4 border-b border-[var(--color-border)] px-5 py-3 sm:py-4">
          <h2 className="text-[0.95rem] font-semibold text-[var(--color-text)]">Choose a Psychube</h2>
          <button
            onClick={onClose}
            aria-label="Close"
            className="flex h-10 w-10 items-center justify-center rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text-dim)] sm:h-8 sm:w-8 transition-colors hover:border-[var(--color-border-strong)] hover:bg-[var(--color-surface-hover)] hover:text-[var(--color-text)]"
          >
            <IconClose />
          </button>
        </div>

        <div className="flex shrink-0 items-center gap-2 px-5 py-3">
          <div className="relative min-w-0 flex-1 sm:w-56 sm:flex-none">
            <span className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-[var(--color-text-faint)]">
              <IconSearch />
            </span>
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              type="text"
              placeholder="Search your psychubes…"
              className="w-full min-w-0 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] py-3 pl-8 pr-3 text-[0.9rem] sm:py-2 sm:text-[0.78rem] text-[var(--color-text)] outline-none transition-colors focus:border-[var(--color-accent)] placeholder:text-[var(--color-text-faint)]"
            />
          </div>
          {currentPsychubeId != null && (
            <button
              type="button"
              onClick={() => onPick(null)}
              className="h-11 shrink-0 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-4 text-[0.8rem] font-medium text-[var(--color-text-dim)] sm:h-auto sm:px-3 sm:py-2 sm:text-[0.75rem] transition-colors hover:border-[var(--color-border-strong)] hover:text-[var(--color-text)]"
            >
              Unequip
            </button>
          )}
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4" style={{ paddingBottom: "max(1rem, env(safe-area-inset-bottom))" }}>
          {filtered.length === 0 ? (
            <p className="py-16 text-center text-[0.8rem] text-[var(--color-text-faint)]">
              {owned.length === 0 ? "You haven't added any psychubes yet." : "No psychubes match your search."}
            </p>
          ) : (
            <div key={search} className="grid grid-cols-3 gap-3 sm:grid-cols-5 md:grid-cols-6 lg:grid-cols-7">
              {filtered.map((p, i) => (
                <div key={p.id} className="animate-search-result" style={searchResultDelayStyle(i)}>
                  <PsychubePickerTile
                    id={p.id}
                    name={p.name}
                    rarity={p.rarity}
                    recommended={p.characterIds?.includes(characterId)}
                    disabled={disabledIds.has(p.id)}
                    selected={p.id === currentPsychubeId}
                    onToggle={() => onPick(p.id)}
                  />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
