import type { ComponentType } from "react";
import { Ats, Classic, Minimal, Modern } from "./tpl-a";
import { Corporate, Creative, Executive, Student } from "./tpl-b";
import type { SheetProps } from "./sheet";

export interface TemplateDef {
  id: string;
  name: string;
  blurb: string;
  structure: string;
  ats: boolean;
  Render: ComponentType<SheetProps>;
}

export const TEMPLATES: TemplateDef[] = [
  {
    id: "modern",
    name: "Modern Professional",
    blurb: "Tinted skills sidebar, strong name lockup, single accent rule.",
    structure: "Two column — sidebar + main",
    ats: false,
    Render: Modern,
  },
  {
    id: "classic",
    name: "Classic Professional",
    blurb: "Centred serif-style header, double rule, symmetric section titles.",
    structure: "Single column, centred header",
    ats: true,
    Render: Classic,
  },
  {
    id: "minimal",
    name: "Minimal Clean",
    blurb: "Hairline dividers, generous white space, no bullet glyphs.",
    structure: "Single column, airy",
    ats: true,
    Render: Minimal,
  },
  {
    id: "ats",
    name: "ATS Simple",
    blurb: "Zero decoration, plain headings, parses cleanly in any tracker.",
    structure: "Single column, machine-first",
    ats: true,
    Render: Ats,
  },
  {
    id: "corporate",
    name: "Corporate",
    blurb: "Full-bleed brand band, numbered sections, chip skills.",
    structure: "Banded header + indexed body",
    ats: false,
    Render: Corporate,
  },
  {
    id: "executive",
    name: "Executive",
    blurb: "Dark serif masthead with a credentials rail beside the narrative.",
    structure: "Dark masthead + 62/32 rail",
    ats: false,
    Render: Executive,
  },
  {
    id: "creative",
    name: "Creative",
    blurb: "Vertical accent rail, monogram tile, italic section numerals.",
    structure: "Accent rail + indexed body",
    ats: false,
    Render: Creative,
  },
  {
    id: "student",
    name: "Student / Fresher",
    blurb: "Education-first ordering with a fact-snapshot header block.",
    structure: "Education-first, snapshot header",
    ats: true,
    Render: Student,
  },
];

export function getTemplate(id?: string): TemplateDef {
  return TEMPLATES.find((t) => t.id === id) ?? TEMPLATES[0];
}
