"use client";

import { useCallback, useRef } from "react";

/**
 * Swipe-down-to-dismiss for phone bottom sheets.
 *
 * Attach `sheetRef` to the sheet panel and spread `dragProps` on the drag
 * zone (the grabber and header). Only active at phone widths; buttons and
 * inputs inside the zone keep working normally.
 */
export function useSheetDrag(onClose: () => void) {
  const sheetRef = useRef<HTMLDivElement>(null);
  const d = useRef({ id: -1, startY: 0, lastY: 0, lastT: 0, v: 0, dy: 0, armed: false, active: false });

  const isPhone = () => typeof window !== "undefined" && window.matchMedia("(max-width: 639px)").matches;

  const onPointerDown = useCallback((e: React.PointerEvent<HTMLElement>) => {
    if (!isPhone()) return;
    if ((e.target as HTMLElement).closest("button, input, textarea, select, a")) return;
    const s = d.current;
    s.id = e.pointerId;
    s.startY = s.lastY = e.clientY;
    s.lastT = e.timeStamp;
    s.v = 0;
    s.dy = 0;
    s.armed = true;
    s.active = false;
  }, []);

  const onPointerMove = useCallback((e: React.PointerEvent<HTMLElement>) => {
    const s = d.current;
    const sheet = sheetRef.current;
    if (!s.armed || e.pointerId !== s.id || !sheet) return;
    const dy = e.clientY - s.startY;
    if (!s.active) {
      if (dy < -6) {
        s.armed = false;
        return;
      }
      if (dy <= 6) return;
      s.active = true;
      e.currentTarget.setPointerCapture(e.pointerId);
      sheet.style.transition = "none";
    }
    s.dy = Math.max(0, dy);
    const dt = e.timeStamp - s.lastT;
    if (dt > 0) s.v = (e.clientY - s.lastY) / dt;
    s.lastY = e.clientY;
    s.lastT = e.timeStamp;
    sheet.style.transform = `translateY(${s.dy}px)`;
  }, []);

  const finish = useCallback(
    (cancelled: boolean) => {
      const s = d.current;
      const sheet = sheetRef.current;
      const wasActive = s.active;
      s.armed = false;
      s.active = false;
      if (!wasActive || !sheet) return;
      const h = sheet.offsetHeight;
      const dismiss = !cancelled && (s.dy > h * 0.25 || s.v > 0.5);
      sheet.style.transition = "transform 220ms cubic-bezier(0.22, 1, 0.36, 1)";
      if (dismiss) {
        sheet.style.transform = `translateY(${h}px)`;
        window.setTimeout(onClose, 190);
      } else {
        sheet.style.transform = "translateY(0)";
        window.setTimeout(() => {
          sheet.style.transition = "";
          sheet.style.transform = "";
        }, 230);
      }
    },
    [onClose],
  );

  const dragProps = {
    onPointerDown,
    onPointerMove,
    onPointerUp: () => finish(false),
    onPointerCancel: () => finish(true),
    style: { touchAction: "none" as const },
  };

  return { sheetRef, dragProps };
}
