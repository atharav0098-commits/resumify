import type { CSSProperties, ReactNode } from "react";
import type { Resume, Customization, SectionId } from "./types";
import { SECTION_META } from "./types";

/* ---------- A4 constants ---------- */
export const A4_W = "210mm";
export const A4_H = "297mm";
export const A4_PX_H = (297 * 96) / 25.4; // 1122.52

/* ---------- data helpers ---------- */
export const uid2 = () =>
  `x_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;

/** millimetres -> css pixels (html2canvas-safe, avoids calc() in layout) */
export const MM = 96 / 25.4;
export const mm = (v: number) => v * MM;

/** hex + alpha -> rgba() */
export function hexA(hex: string, a: number): string {
  const h = hex.replace("#", "");
  const f = h.length === 3 ? h.split("").map((x) => x + x).join("") : h;
  const n = parseInt(f, 16);
  if (Number.isNaN(n)) return `rgba(37,99,235,${a})`;
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${a})`;
}

export function PhotoAvatar({
  r,
  size = 62,
  radius = 999,
}: {
  r: Resume;
  size?: number;
  radius?: number;
}) {
  const c = r.customization;
  if (!c.showPhoto || !r.personal.photo) return null;
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={r.personal.photo}
      alt=""
      width={size}
      height={size}
      style={{
        width: size,
        height: size,
        objectFit: "cover",
        borderRadius: radius,
        border: `2px solid ${hexA(c.primaryColor, 0.35)}`,
        flex: "0 0 auto",
        display: "block",
      }}
    />
  );
}

export function bullets(text: string): string[] {
  return text
    .split(/\n+/)
    .map((s) => s.replace(/^\s*(?:[-•*–]|\d+[.)])\s*/, "").trim())
    .filter(Boolean);
}

export function range(a: string, b: string): string {
  const A = (a || "").trim();
  const B = (b || "").trim();
  if (A && B) return `${A} — ${B}`;
  return A || B;
}

export function place(city?: string, state?: string, country?: string): string {
  return [city, state, country].map((s) => (s || "").trim()).filter(Boolean).join(", ");
}

export function contactLine(r: Resume): { label: string; href?: string }[] {
  const p = r.personal;
  const out: { label: string; href?: string }[] = [];
  if (p.email) out.push({ label: p.email, href: `mailto:${p.email}` });
  if (p.phone) out.push({ label: p.phone });
  const loc = place(p.city, p.state, p.country);
  if (loc) out.push({ label: loc });
  if (p.linkedin) out.push({ label: prettyUrl(p.linkedin), href: normUrl(p.linkedin) });
  if (p.github) out.push({ label: prettyUrl(p.github), href: normUrl(p.github) });
  if (p.portfolio) out.push({ label: prettyUrl(p.portfolio), href: normUrl(p.portfolio) });
  return out;
}

export function prettyUrl(u: string): string {
  return u.replace(/^https?:\/\//, "").replace(/\/$/, "");
}
export function normUrl(u: string): string {
  if (/^https?:\/\//.test(u)) return u;
  return `https://${u}`;
}

/* ---------- section visibility ---------- */
export function sectionHasContent(r: Resume, id: SectionId): boolean {
  switch (id) {
    case "personal":
      return true;
    case "summary":
      return r.summary.trim().length > 0;
    case "experience":
      return r.experience.length > 0;
    case "education":
      return r.education.length > 0;
    case "skills":
      return r.skills.length > 0;
    case "projects":
      return r.projects.length > 0;
    case "certifications":
      return r.certifications.length > 0;
    case "languages":
      return r.languages.length > 0;
    case "achievements":
      return r.achievements.length > 0;
    case "volunteer":
      return r.volunteer.length > 0;
    case "references":
      return r.references.length > 0;
  }
}

export function visibleSections(r: Resume): SectionId[] {
  return r.customization.sectionOrder.filter((s) => sectionHasContent(r, s));
}

/* ---------- typography presets ---------- */
export const FONT_STACKS: { label: string; value: string; css: string }[] = [
  { label: "Inter Tight", value: "inter", css: "'Inter Tight', system-ui, sans-serif" },
  { label: "Source Serif", value: "serif", css: "'Source Serif 4', Georgia, 'Times New Roman', serif" },
  { label: "Lora", value: "lora", css: "'Lora', Georgia, serif" },
  { label: "IBM Plex Mono", value: "mono", css: "'IBM Plex Mono', ui-monospace, monospace" },
];

export const SWATCHES = [
  "#2563EB", "#1D4ED8", "#0F766E", "#B45309", "#BE123C", "#4338CA", "#171717", "#525252",
];

/* ---------- shared sheet frame ---------- */
export interface SheetProps {
  r: Resume;
  guides?: boolean;
}

export function sheetRootStyle(r: Resume): CSSProperties {
  const c = r.customization;
  return {
    width: A4_W,
    minHeight: A4_H,
    boxSizing: "border-box",
    padding: `${c.margins}mm`,
    fontFamily: c.fontFamily,
    fontSize: `${c.fontSize}px`,
    lineHeight: c.lineHeight,
    color: c.textColor,
    background: "#ffffff",
    position: "relative",
    overflow: "hidden",
    WebkitFontSmoothing: "antialiased",
  };
}

export function PageGuides({ active }: { active: boolean }) {
  if (!active) return null;
  return (
    <div
      aria-hidden
      style={{
        position: "absolute",
        inset: 0,
        pointerEvents: "none",
        zIndex: 5,
        backgroundImage: `repeating-linear-gradient(to bottom, rgba(220,38,38,0) 0, rgba(220,38,38,0) calc(${A4_H} - 1px), rgba(220,38,38,0.45) calc(${A4_H} - 1px), rgba(220,38,38,0.45) ${A4_H})`,
      }}
    />
  );
}

/* ---------- generic building blocks ---------- */
export function SectionHeading({
  children,
  color,
  size = 11,
  rule = true,
  ruleColor,
  transform = "uppercase",
  letterSpacing = "0.14em",
  weight = 700,
  style,
}: {
  children: ReactNode;
  color: string;
  size?: number;
  rule?: boolean;
  ruleColor?: string;
  transform?: "uppercase" | "none";
  letterSpacing?: string;
  weight?: number;
  style?: CSSProperties;
}) {
  return (
    <div style={{ marginBottom: 7, ...style }}>
      <div
        style={{
          fontSize: size,
          fontWeight: weight,
          color,
          textTransform: transform,
          letterSpacing,
          lineHeight: 1.3,
        }}
      >
        {children}
      </div>
      {rule && (
        <div
          style={{
            height: 1,
            background: ruleColor ?? color,
            opacity: ruleColor ? 1 : 0.28,
            marginTop: 4,
          }}
        />
      )}
    </div>
  );
}

export function ItemRow({
  left,
  right,
  title,
  sub,
  body,
  c,
  accent,
}: {
  left?: string;
  right?: string;
  title: string;
  sub?: string;
  body?: string[];
  c: Customization;
  accent?: string;
}) {
  return (
    <div style={{ marginBottom: c.sectionSpacing * 0.75 }}>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "baseline",
          gap: 12,
        }}
      >
        <div style={{ fontWeight: 700, color: c.headingColor, fontSize: c.fontSize + 0.5 }}>
          {title}
        </div>
        {right && (
          <div
            style={{
              fontSize: c.fontSize - 1.5,
              color: accent ?? c.textColor,
              opacity: 0.75,
              whiteSpace: "nowrap",
              fontVariantNumeric: "tabular-nums",
            }}
          >
            {right}
          </div>
        )}
      </div>
      {(sub || left) && (
        <div
          style={{
            fontSize: c.fontSize - 0.5,
            color: accent ?? c.textColor,
            opacity: 0.92,
            marginTop: 1,
          }}
        >
          {[left, sub].filter(Boolean).join("  ·  ")}
        </div>
      )}
      {body && body.length > 0 && (
        <ul style={{ margin: "5px 0 0", padding: 0, listStyle: "none" }}>
          {body.map((b, i) => (
            <li
              key={i}
              style={{
                display: "flex",
                gap: 7,
                marginBottom: 2.5,
                fontSize: c.fontSize - 0.5,
                lineHeight: c.lineHeight,
              }}
            >
              <span style={{ color: accent ?? c.textColor, opacity: 0.55, flex: "0 0 auto" }}>
                ▪
              </span>
              <span>{b}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export function sectionLabel(id: SectionId): string {
  return SECTION_META[id].label;
}
