import Image from "next/image";
import { psychubeArtPath } from "@/lib/assets/psychubeAssets";
import { canAmplify } from "@/lib/types";
import type { Psychube, PsychubeProgress } from "@/lib/types";

interface PsychubeDetailedRowProps {
  psychube: Psychube;
  progress: PsychubeProgress;
}

export function PsychubeDetailedRow({ psychube, progress }: PsychubeDetailedRowProps) {
  const amplifiable = canAmplify(psychube.rarity);
  const showAmp = amplifiable && progress.amp > 0;

  return (
    <div className="flex min-h-[7rem] flex-col items-center gap-1 rounded-md border border-[var(--color-border)] bg-[var(--color-surface)] p-1.5 text-center sm:min-h-0 sm:flex-row sm:gap-2 sm:text-left">
      <div className="relative h-14 w-14 shrink-0 sm:h-12 sm:w-12">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={psychubeArtPath(psychube.id)} alt={psychube.name} className="h-full w-full object-contain" />
      </div>
      <div className="flex w-full min-w-0 flex-1 flex-col gap-0.5 sm:gap-1">
        <span className="line-clamp-2 text-[0.7rem] font-medium leading-tight text-[var(--color-text)]">
          {psychube.name}
        </span>
        <span className="text-[0.7rem] leading-tight text-white sm:text-[0.62rem]">
          Lv.{progress.level}
          {showAmp && <span className="ml-1.5 text-[var(--color-accent)]">A{progress.amp}</span>}
        </span>
      </div>
    </div>
  );
}
