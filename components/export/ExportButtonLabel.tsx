interface ExportButtonLabelProps {
  exporting: boolean;
  exportProgress: { loaded: number; total: number } | null;
}

/** Content shown inside the Export/Download button — split out so the
 * file-size readout can sit on its own line under "Download" instead of
 * inline, which was cramped on mobile. */
export function ExportButtonLabel({ exporting, exportProgress }: ExportButtonLabelProps) {
  if (exporting) {
    return (
      <span>
        {exportProgress && exportProgress.total > 0
          ? `Exporting… ${exportProgress.loaded}/${exportProgress.total}`
          : "Exporting…"}
      </span>
    );
  }

  return <span>Export</span>;
}
