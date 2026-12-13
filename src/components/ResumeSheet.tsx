"use client";

import { useEffect, useLayoutEffect, useRef, useState, type RefObject } from "react";
import { A4_PX_H, PageGuides, sheetRootStyle } from "@/lib/sheet";

/* avoid the React SSR warning for useLayoutEffect during static prerender */
const useIsoLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;
import { getTemplate } from "@/lib/templates";
import type { Resume } from "@/lib/types";

interface Props {
  resume: Resume;
  guides?: boolean;
  /** when false the sheet keeps natural height (used by the export layer) */
  paginate?: boolean;
  rootRef?: RefObject<HTMLDivElement | null>;
  className?: string;
}

/**
 * The A4 sheet. Renders the selected template inside true 210×297mm geometry
 * and — in preview — grows the paper to a whole number of pages so page-break
 * guides line up exactly with where the PDF will cut.
 */
export default function ResumeSheet({
  resume,
  guides = false,
  paginate = true,
  rootRef,
  className,
}: Props) {
  const innerRef = useRef<HTMLDivElement>(null);
  const [height, setHeight] = useState<number | null>(null);
  const Template = getTemplate(resume.templateId).Render;
  const rootStyle = sheetRootStyle(resume);

  useIsoLayoutEffect(() => {
    if (!paginate) {
      setHeight(null);
      return;
    }
    const node = innerRef.current;
    if (!node) return;

    const measure = () => {
      const h = node.offsetHeight;
      if (!h) return;
      const pages = Math.max(1, Math.ceil(h / A4_PX_H - 0.01));
      setHeight((prev) => (prev === pages * A4_PX_H ? prev : pages * A4_PX_H));
    };

    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(node);
    return () => ro.disconnect();
  }, [paginate, resume]);

  // re-measure once webfonts land so pagination matches the exported PDF
  useEffect(() => {
    if (!paginate) return;
    let cancelled = false;
    document.fonts?.ready.then(() => {
      if (cancelled) return;
      const node = innerRef.current;
      if (!node) return;
      const h = node.offsetHeight;
      const pages = Math.max(1, Math.ceil(h / A4_PX_H - 0.01));
      setHeight(pages * A4_PX_H);
    });
    return () => {
      cancelled = true;
    };
  }, [paginate]);

  return (
    <div
      ref={rootRef}
      className={`sheet ${className ?? ""}`}
      style={{
        ...rootStyle,
        padding: 0,
        height: height ? `${height}px` : undefined,
        minHeight: A4_PX_H,
      }}
    >
      <div
        ref={innerRef}
        style={{
          padding: `${resume.customization.margins}mm`,
          minHeight: `${A4_PX_H}px`,
          boxSizing: "border-box",
        }}
      >
        <Template r={resume} />
      </div>
      <PageGuides active={guides} />
      {guides && height && height > A4_PX_H + 4 && (
        <div
          aria-hidden
          style={{
            position: "absolute",
            left: 0,
            top: A4_PX_H,
            width: "100%",
            zIndex: 6,
            pointerEvents: "none",
          }}
        >
          {Array.from({
            length: Math.round(height / A4_PX_H) - 1,
          }).map((_, i) => (
            <div
              key={i}
              style={{
                position: "absolute",
                top: i * A4_PX_H,
                left: 6,
                fontFamily: "'IBM Plex Mono', monospace",
                fontSize: 8,
                letterSpacing: "0.16em",
                color: "#dc2626",
                background: "#fff",
                padding: "1px 4px",
                border: "1px solid rgba(220,38,38,0.45)",
              }}
            >
              PAGE {i + 2}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
