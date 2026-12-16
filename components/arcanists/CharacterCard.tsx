"use client";

import { useState } from "react";
import Image from "next/image";
import {
  characterArtPath,
  characterI2ArtPath,
  hasCharacterI2Art,
  afflatusIconPath,
  rarityPlatePath,
  insightIconPath,
} from "@/lib/assets/characterAssets";
import { garmentCardPath } from "@/lib/assets/garmentAssets";
import { visibleGarmentsForCharacter } from "@/lib/data/garments";
import { parseDisplayName } from "@/lib/data/roster";
import { useTrackerState } from "@/lib/hooks/useTrackerState";
import type { RosterCharacter, CharacterProgress } from "@/lib/types";

interface CharacterCardProps {
  character: RosterCharacter;
  progress: CharacterProgress;
  showI2Art?: boolean;
  priority?: boolean;
  galleryMode?: boolean;
  hideProgressStack?: boolean;
  isDropTarget?: boolean;
}

const RARITY_TINT: Record<number, string> = {
  6: "var(--color-rarity-6)",
  5: "var(--color-rarity-5)",
  4: "var(--color-rarity-4)",
  3: "var(--color-rarity-3)",
  2: "var(--color-rarity-2)",
};

function rarityTint(rarity: number): string {
  return RARITY_TINT[rarity] ?? RARITY_TINT[2];
}

function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0]?.toUpperCase() ?? "")
    .join("");
}

export function CharacterCard({
  character,
  progress,
  showI2Art = false,
  priority = false,
  galleryMode = false,
  hideProgressStack = false,
  isDropTarget = false,
}: CharacterCardProps) {
  const displayName = parseDisplayName(character.name);
  const [artLoaded, setArtLoaded] = useState(false);
  const [artErrored, setArtErrored] = useState(false);
  const [plateErrored, setPlateErrored] = useState(false);
  const hasLevelInfo = !galleryMode && !hideProgressStack && progress.level > 0;

  const { state } = useTrackerState();

  const selectedGarment =
    !galleryMode && typeof progress.selectedGarmentId === "number"
      ? visibleGarmentsForCharacter(character.id, state.settings.hideCn).find((g) => g.id === progress.selectedGarmentId)
      : undefined;
  const selectedInsight2 = !galleryMode && progress.selectedGarmentId === "insight2";
  const autoInsight2 =
    !galleryMode &&
    progress.selectedGarmentId == null &&
    progress.insight >= 2 &&
    hasCharacterI2Art(character.id);

  const artSrc = selectedGarment
    ? garmentCardPath(selectedGarment)
    : selectedInsight2 || autoInsight2 || (showI2Art && hasCharacterI2Art(character.id))
      ? characterI2ArtPath(character.id)
      : characterArtPath(character.id);

  return (
    <div className="group relative pt-3 transition-transform duration-200 ease-out hover:-translate-y-2 hover:z-30 hover:scale-[1.06] active:scale-[0.98]">
      <div className="absolute left-1.5 top-2 z-20 h-7 w-[1.1rem] sm:left-2 sm:top-1.5 sm:h-11 sm:w-7">
        <Image
          src={afflatusIconPath(character.afflatus)}
          alt={character.afflatus}
          fill
          sizes="28px"
          className="object-contain object-top sm:drop-shadow-md"
        />
      </div>

      <div
        className={`relative overflow-hidden rounded-md border border-[var(--color-border)] transition-all duration-200 group-hover:border-[var(--color-border-strong)] group-hover:shadow-2xl group-hover:shadow-black/60 group-focus-visible:outline group-focus-visible:outline-2 group-focus-visible:outline-offset-2 group-focus-visible:outline-[var(--color-accent)] ${isDropTarget ? "ring-2 ring-[var(--color-accent)]" : ""}`}
        style={{ aspectRatio: "224 / 524" }}
      >
        <div className="absolute inset-0 bg-[var(--color-surface)]" />

        <div
          className="absolute inset-0"
          style={{
            backgroundImage: `linear-gradient(to bottom, rgba(0,0,0,0) 0%, rgba(0,0,0,0.1) 55%, rgba(0,0,0,0.6) 100%), linear-gradient(to bottom, transparent 65%, color-mix(in srgb, ${rarityTint(character.rarity)} 8%, transparent) 100%)`,
          }}
        />

        {!artLoaded && !artErrored && (
          <div className="absolute inset-0 overflow-hidden">
            <div className="absolute inset-0 animate-[shimmer_1.6s_ease-in-out_infinite] bg-gradient-to-r from-transparent via-white/5 to-transparent" />
          </div>
        )}

        {!artErrored && (
          <Image
            src={artSrc}
            alt={displayName.text}
            fill
            sizes="(max-width: 640px) 33vw, (max-width: 1024px) 16vw, 140px"
            className={`origin-top scale-105 object-cover object-top transition-opacity duration-200 ${artLoaded ? "opacity-100" : "opacity-0"}`}
            priority={priority}
            onLoad={() => setArtLoaded(true)}
            onError={() => setArtErrored(true)}
          />
        )}

        {artErrored && (
          <div className="absolute inset-0 flex items-center justify-center bg-[var(--color-surface-hover)]">
            <span
              className="text-3xl text-[var(--color-text-faint)]"
              style={{ fontFamily: "var(--font-display)" }}
            >
              {initials(displayName.text)}
            </span>
          </div>
        )}

        {!galleryMode && !hideProgressStack && progress.resonance > 0 && (
          <div className="absolute right-1.5 top-1.5 z-20 flex items-center gap-px rounded-md bg-black/60 px-1 py-0.5 text-[var(--color-text)] sm:bg-black/45 sm:backdrop-blur-[2px] sm:right-2 sm:top-2 sm:gap-0.5 sm:px-1.5 sm:py-1">
            <span className="relative h-[8px] w-[8px] shrink-0 sm:h-[16px] sm:w-[16px]">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
                className="h-full w-full"
              >
                <path d="M4.222 21.995v-3.55c0-1.271-.333-1.932-.987-3.037A8.888 8.888 0 0 1 10.889 2a8.89 8.89 0 0 1 8.889 8.887c0 .58 0 .87.024 1.032.058.388.24.722.417 1.068L22 16.441l-1.4.7c-.405.202-.608.303-.749.49s-.181.399-.26.82l-.008.042c-.183.968-.384 2.036-.95 2.71-.2.237-.448.43-.727.567-.461.225-1.028.225-2.162.225-.525 0-1.051.012-1.576 0-1.243-.031-2.168-1.077-2.168-2.29" />
                <path d="M14.388 10.532c-.426 0-.815-.162-1.11-.427m1.11.426c0 1.146-.664 2.235-1.942 2.235s-1.942 1.088-1.942 2.234m3.884-4.469c2.15 0 2.15-3.35 0-3.35q-.294.001-.557.095c.105-2.498-3.496-3.176-4.312-.836m.985 1.857c0-.774-.39-1.456-.985-1.857m0 0c-1.852-1.25-4.32.993-3.146 2.993-1.97.295-1.76 3.333.247 3.333a1.66 1.66 0 0 0 1.362-.712" />
              </svg>
            </span>
            <span className="text-[0.4rem] font-bold leading-none sm:text-[0.78rem]">
              {progress.resonance}
            </span>
          </div>
        )}

        {!plateErrored && (
          <div className="absolute inset-x-0 bottom-0 h-[55%]">
            <Image
              src={rarityPlatePath(character.rarity)}
              alt=""
              fill
              sizes="140px"
              className="object-cover object-bottom"
              onError={() => setPlateErrored(true)}
            />
          </div>
        )}

        {hasLevelInfo ? (
          <div className="absolute inset-x-0 bottom-2 z-10 flex flex-col items-center gap-0.5">
            {progress.insight > 0 && (
              <span className="relative mb-0.5 h-3.5 w-3.5 shrink-0 sm:h-6 sm:w-6">
                <Image
                  src={insightIconPath(progress.insight as 1 | 2 | 3)}
                  alt={`Insight ${progress.insight}`}
                  fill
                  sizes="24px"
                  className="object-contain sm:drop-shadow-md"
                />
              </span>
            )}
            <span
              className="text-[0.6rem] font-semibold leading-tight text-white sm:text-[0.85rem]"
              style={{ textShadow: "0 1px 4px rgba(0,0,0,0.9)" }}
            >
              Lv.{progress.level}
            </span>
            <span
              className={`block w-full px-1 text-center text-[0.65rem] font-semibold leading-tight text-white sm:px-2 sm:text-[0.95rem] ${displayName.italic ? "italic" : ""}`}
              style={{
                textShadow: "0 1px 4px rgba(0,0,0,0.9)",
                fontFamily: "var(--font-display)",
              }}
              title={displayName.text}
            >
              {displayName.text}
            </span>
            {progress.portrait > 0 && (
              <div className="mt-1.5 flex w-full items-center justify-between px-3">
                {Array.from({ length: 5 }, (_, i) => i + 1).map((n) => (
                  <span
                    key={n}
                    className={`h-[3px] flex-1 rounded-full ${n <= progress.portrait ? "bg-[var(--color-portrait-bar)]" : "bg-black/45"} ${n > 1 ? "ml-1" : ""}`}
                  />
                ))}
              </div>
            )}
          </div>
        ) : (
          <div className="absolute inset-x-0 bottom-2 z-10 px-2">
            <span
              className={`block w-full px-1 text-center text-[0.65rem] font-semibold leading-tight text-white sm:px-2 sm:text-[0.95rem] ${displayName.italic ? "italic" : ""}`}
              style={{
                textShadow: "0 1px 4px rgba(0,0,0,0.9)",
                fontFamily: "var(--font-display)",
              }}
              title={displayName.text}
            >
              {displayName.text}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
