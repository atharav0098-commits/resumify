"use client";

import type { CSSProperties } from "react";
import ResumeSheet from "./ResumeSheet";
import type { Resume } from "@/lib/types";

const A4_W_PX = (210 * 96) / 25.4; // 793.7

/**
 * A scaled, non-interactive view of a real resume sheet — used for template
 * gallery cards, dashboard thumbnails and the landing hero. Always renders the
 * genuine template DOM, never a screenshot.
 */
export default function Thumb({
  resume,
  scale = 0.3,
  className,
  style,
}: {
  resume: Resume;
  scale?: number;
  className?: string;
  style?: CSSProperties;
}) {
  return (
    <div
      className={className}
      style={{
        width: A4_W_PX * scale,
        height: (297 * 96) / 25.4 * scale,
        overflow: "hidden",
        position: "relative",
        background: "#fff",
        ...style,
      }}
      aria-hidden
    >
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          width: A4_W_PX,
          transform: `scale(${scale})`,
          transformOrigin: "top left",
        }}
      >
        <ResumeSheet resume={resume} guides={false} />
      </div>
    </div>
  );
}
