"use client";

import Link from "next/link";
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
  Check,
  ChevronDown,
  Copy,
  Download,
  Loader2,
  Maximize2,
  Minus,
  Monitor,
  Plus,
  SlidersHorizontal,
  Sparkles,
} from "lucide-react";
import { Wordmark } from "@/components/site";
import ResumeSheet from "@/components/ResumeSheet";
import {
  AchievementsForm,
  CertificationsForm,
  EducationForm,
  ExperienceForm,
  LanguagesForm,
  PersonalForm,
  ProjectsForm,
  ReferencesForm,
  SkillsForm,
  SummaryForm,
  VolunteerForm,
} from "@/components/sectionForms";
import { useResumes } from "@/lib/store";
import { exportPdf } from "@/lib/pdf";
import { FONT_STACKS, SWATCHES, mm } from "@/lib/sheet";
import { TEMPLATES, getTemplate } from "@/lib/templates";
import { SECTION_META, type Resume, type SectionId } from "@/lib/types";

const A4_W_PX = mm(210);
const A4_H_PX = mm(297);

/* avoid React's SSR warning for useLayoutEffect during static prerender */
const useIsoLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;

type RailKey = SectionId | "customize";

const RAIL: { key: RailKey; label: string; index: string }[] = (
  Object.keys(SECTION_META) as SectionId[]
).map((id) => ({ key: id, label: SECTION_META[id].label, index: SECTION_META[id].index }));

export default function EditorPage() {
  const { active, hydrated, status, createResume, updateResume, resumes, duplicateResume } =
    useResumes();

  const [ready, setReady] = useState(false);
  const [section, setSection] = useState<RailKey>("personal");
  const [view, setView] = useState<"edit" | "preview">("edit");
  const [zoom, setZoom] = useState(1);
  const [guides, setGuides] = useState(true);
  const [exporting, setExporting] = useState(false);
  const [exportNote, setExportNote] = useState<string | null>(null);
  const [tplOpen, setTplOpen] = useState(false);
  const [pages, setPages] = useState(1);

  const previewRef = useRef<HTMLDivElement>(null);
  const sheetRef = useRef<HTMLDivElement>(null);
  const [fit, setFit] = useState(0.6);

  /* Apply ?template= once per distinct query string (works for client-side
     navigations too, since this effect re-reads location on every render). */
  const appliedQuery = useRef<string | null>(null);
  useEffect(() => {
    if (!hydrated) return;
    const s = window.location.search;
    if (appliedQuery.current !== s) {
      appliedQuery.current = s;
      const t = new URLSearchParams(s).get("template");
      if (t && TEMPLATES.some((x) => x.id === t)) {
        if (active) updateResume(active.id, { templateId: t });
        else createResume("Untitled Resume", t);
      }
    }
    if (!ready) queueMicrotask(() => setReady(true));
  });

  /* fit-to-width scale for the preview sheet */
  useIsoLayoutEffect(() => {
    const node = previewRef.current;
    if (!node) return;
    const measure = () => {
      const w = node.clientWidth - 56;
      if (w <= 0) return;
      setFit(Math.min(1.15, Math.max(0.28, w / A4_W_PX)));
    };
    const ro = new ResizeObserver(measure);
    ro.observe(node);
    return () => ro.disconnect();
  }, []);

  /* page count from the rendered sheet */
  useEffect(() => {
    const node = sheetRef.current;
    if (!node) return;
    const measure = () => setPages(Math.max(1, Math.round(node.offsetHeight / A4_H_PX)));
    const ro = new ResizeObserver(measure);
    ro.observe(node);
    return () => ro.disconnect();
  }, [active?.templateId, active?.id]);

  const set = useCallback(
    (patch: Partial<Resume>) => {
      if (active) updateResume(active.id, patch);
    },
    [active, updateResume],
  );

  const onDownload = async () => {
    if (!active || exporting) return;
    setExporting(true);
    setExportNote(null);
    try {
      const res = await exportPdf(active);
      setExportNote(res ? `Saved · ${res.pages} page${res.pages > 1 ? "s" : ""}` : "Export cancelled");
    } catch {
      setExportNote("Export failed — try again");
    } finally {
      setExporting(false);
      setTimeout(() => setExportNote(null), 4000);
    }
  };

  const tpl = getTemplate(active?.templateId);
  const scale = fit * zoom;

  const statusLabel = useMemo(() => {
    if (status === "saving") return "Saving…";
    if (status === "saved") return "All changes saved";
    if (status === "error") return "Couldn't save";
    return "Ready";
  }, [status]);

  if (!hydrated || !ready) {
    return (
      <div className="grid min-h-screen place-items-center bg-desk">
        <div className="flex flex-col items-center gap-3">
          <Loader2 size={20} className="animate-spin text-blue" />
          <p className="eyebrow">Loading your workspace…</p>
        </div>
      </div>
    );
  }

  if (!active) {
    return (
      <div className="grid min-h-screen place-items-center bg-desk px-6">
        <div className="max-w-md text-center">
          <h1 className="font-display text-4xl">No resume open</h1>
          <p className="mt-3 text-[15px] text-muted">
            Create one to start editing — it saves to this device automatically.
          </p>
          <button
            type="button"
            onClick={() => createResume()}
            className="mt-6 rounded-full bg-ink px-6 py-3 text-[14.5px] font-semibold text-white"
          >
            Create a resume
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-[100dvh] flex-col overflow-hidden bg-desk">
      {/* ================= TOP BAR ================= */}
      <header className="z-30 flex h-[60px] shrink-0 items-center justify-between gap-3 border-b border-line bg-white px-3 sm:px-5">
        <div className="flex min-w-0 items-center gap-3">
          <Link
            href="/dashboard"
            className="grid h-9 w-9 shrink-0 place-items-center rounded-lg border border-line text-muted transition-colors hover:border-ink hover:text-ink"
            aria-label="Back to dashboard"
            title="Back to dashboard"
          >
            <ArrowLeft size={16} />
          </Link>
          <span className="hidden sm:block">
            <Wordmark compact />
          </span>
          <span className="hidden h-5 w-px bg-line sm:block" />
          <input
            value={active.name}
            onChange={(e) => set({ name: e.target.value })}
            aria-label="Resume name"
            className="min-w-0 max-w-[38vw] truncate rounded-lg border border-transparent bg-transparent px-2 py-1.5 text-[14.5px] font-semibold tracking-[-0.01em] outline-none transition-colors hover:border-line focus:border-blue sm:max-w-[26vw]"
          />
          <span
            className={`hidden items-center gap-1.5 rounded-full border px-2.5 py-1 font-mono text-[10.5px] uppercase tracking-[0.12em] sm:inline-flex ${
              status === "error"
                ? "border-reg/40 bg-red-50 text-reg"
                : "border-line bg-desk text-muted"
            }`}
            role="status"
          >
            <span
              key={status}
              className={`ink-dot h-1.5 w-1.5 rounded-full ${
                status === "saving" ? "bg-blue" : status === "error" ? "bg-reg" : "bg-emerald-500"
              }`}
            />
            {statusLabel}
          </span>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          {/* template picker */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setTplOpen((v) => !v)}
              aria-expanded={tplOpen}
              className="flex items-center gap-2 rounded-full border border-line bg-white px-3 py-2 text-[13px] font-semibold transition-colors hover:border-ink"
            >
              <span className="hidden sm:inline">{tpl.name}</span>
              <span className="sm:hidden">Template</span>
              <ChevronDown size={14} className={tplOpen ? "rotate-180" : ""} />
            </button>
            {tplOpen && (
              <>
                <div
                  className="fixed inset-0 z-40"
                  onClick={() => setTplOpen(false)}
                  aria-hidden
                />
                <div className="absolute right-0 top-11 z-50 w-[290px] overflow-hidden rounded-xl border border-line bg-white shadow-[0_24px_48px_-24px_rgba(23,23,23,0.4)]">
                  <p className="eyebrow border-b border-line px-4 py-3">
                    Switch template — content is kept
                  </p>
                  <ul className="max-h-[60vh] overflow-y-auto thin-scroll">
                    {TEMPLATES.map((t) => (
                      <li key={t.id}>
                        <button
                          type="button"
                          onClick={() => {
                            set({ templateId: t.id });
                            setTplOpen(false);
                          }}
                          className={`flex w-full items-start gap-3 px-4 py-3 text-left transition-colors ${
                            t.id === tpl.id ? "bg-blue-soft" : "hover:bg-desk"
                          }`}
                        >
                          <span className="mt-0.5 w-4 shrink-0 text-blue">
                            {t.id === tpl.id && <Check size={14} strokeWidth={3} />}
                          </span>
                          <span className="min-w-0">
                            <span className="block text-[13.5px] font-semibold">{t.name}</span>
                            <span className="block text-[12.5px] leading-snug text-muted">
                              {t.blurb}
                            </span>
                            {t.ats && (
                              <span className="eyebrow mt-1 inline-block text-blue">ATS ready</span>
                            )}
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={() => duplicateResume(active.id)}
            className="hidden h-9 w-9 place-items-center rounded-full border border-line bg-white transition-colors hover:border-ink sm:grid"
            aria-label="Duplicate resume"
            title="Duplicate"
          >
            <Copy size={15} />
          </button>

          <button
            type="button"
            onClick={onDownload}
            disabled={exporting}
            className="flex items-center gap-2 rounded-full bg-ink px-4 py-2 text-[13px] font-semibold text-white transition-colors hover:bg-blue disabled:opacity-70"
          >
            {exporting ? (
              <Loader2 size={14} className="animate-spin" />
            ) : (
              <Download size={14} strokeWidth={2.4} />
            )}
            <span className="hidden sm:inline">
              {exporting ? "Rendering…" : exportNote ?? "Download PDF"}
            </span>
            <span className="sm:hidden">PDF</span>
          </button>
        </div>
      </header>

      {/* ================= MOBILE TABS ================= */}
      <div className="flex shrink-0 border-b border-line bg-white lg:hidden">
        {(["edit", "preview"] as const).map((v) => (
          <button
            key={v}
            type="button"
            onClick={() => setView(v)}
            className={`flex-1 py-3 text-[13.5px] font-semibold transition-colors ${
              view === v ? "border-b-2 border-blue text-ink" : "border-b-2 border-transparent text-muted"
            }`}
          >
            {v === "edit" ? "Edit" : "Preview"}
            {v === "preview" && <span className="tnum ml-1.5 text-[11px] text-muted">{pages}p</span>}
          </button>
        ))}
      </div>

      <div className="flex min-h-0 flex-1">
        {/* ================= LEFT RAIL ================= */}
        <aside className="hidden w-[228px] shrink-0 flex-col overflow-y-auto border-r border-line bg-white lg:flex thin-scroll">
          <p className="eyebrow sticky top-0 z-10 border-b border-line bg-white px-4 py-3.5">
            Resume sections
          </p>
          <nav className="flex flex-col py-2" aria-label="Resume sections">
            {RAIL.map((s) => {
              const activeSection = section === s.key;
              return (
                <button
                  key={s.key}
                  type="button"
                  onClick={() => setSection(s.key)}
                  className={`group relative flex items-center gap-3 px-4 py-2.5 text-left transition-colors ${
                    activeSection ? "bg-desk" : "hover:bg-desk/60"
                  }`}
                >
                  <span
                    className={`absolute left-0 top-0 h-full w-[3px] transition-colors ${
                      activeSection ? "bg-blue" : "bg-transparent"
                    }`}
                  />
                  <span
                    className={`eyebrow tnum w-5 shrink-0 ${
                      activeSection ? "text-blue" : "text-muted group-hover:text-ink"
                    }`}
                  >
                    {s.index}
                  </span>
                  <span
                    className={`truncate text-[13.5px] ${
                      activeSection ? "font-semibold text-ink" : "font-medium text-muted group-hover:text-ink"
                    }`}
                  >
                    {s.label}
                  </span>
                </button>
              );
            })}
          </nav>

          <div className="mt-auto border-t border-line p-3">
            <button
              type="button"
              onClick={() => setSection("customize")}
              className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-[13.5px] font-semibold transition-colors ${
                section === "customize"
                  ? "bg-blue text-white"
                  : "border border-line bg-white text-ink hover:border-ink"
              }`}
            >
              <SlidersHorizontal size={15} />
              Customize design
            </button>
            <p className="eyebrow mt-3 px-1 leading-relaxed">
              {resumes.length} resume{resumes.length === 1 ? "" : "s"} stored locally
            </p>
          </div>
        </aside>

        {/* ================= CENTRE: FORM ================= */}
        <main
          className={`min-w-0 flex-1 flex-col ${
            view === "edit" ? "flex" : "hidden"
          } lg:flex`}
        >
          {/* mobile section chips */}
          <div className="flex shrink-0 gap-2 overflow-x-auto border-b border-line bg-white px-3 py-2.5 lg:hidden thin-scroll">
            {RAIL.map((s) => (
              <button
                key={s.key}
                type="button"
                onClick={() => setSection(s.key)}
                className={`shrink-0 rounded-full border px-3 py-1.5 text-[12.5px] font-medium transition-colors ${
                  section === s.key
                    ? "border-blue bg-blue text-white"
                    : "border-line bg-white text-muted"
                }`}
              >
                {s.label}
              </button>
            ))}
            <button
              type="button"
              onClick={() => setSection("customize")}
              className={`shrink-0 rounded-full border px-3 py-1.5 text-[12.5px] font-medium transition-colors ${
                section === "customize"
                  ? "border-blue bg-blue text-white"
                  : "border-line bg-white text-muted"
              }`}
            >
              Customize
            </button>
          </div>

          <div className="min-h-0 flex-1 overflow-y-auto px-4 py-6 sm:px-8 lg:px-10 thin-scroll">
            <div className="mx-auto max-w-[680px] pb-24">
              <div className="mb-5 lg:hidden">
                <Link
                  href="/dashboard"
                  className="eyebrow inline-flex items-center gap-1.5 text-muted hover:text-ink"
                >
                  <ArrowLeft size={12} /> Dashboard
                </Link>
              </div>
              {section === "customize" ? (
                <CustomizePanel r={active} set={set} />
              ) : (
                <SectionSwitch section={section as SectionId} r={active} set={set} />
              )}
            </div>
          </div>
        </main>

        {/* ================= RIGHT: LIVE PREVIEW ================= */}
        <section
          ref={previewRef}
          className={`desk-grid min-w-0 flex-1 flex-col ${
            view === "preview" ? "flex" : "hidden"
          } lg:flex`}
        >
          {/* ruler strip */}
          <div className="flex shrink-0 items-center justify-between gap-3 border-b border-line bg-white/85 px-4 py-2 backdrop-blur">
            <div className="flex min-w-0 items-center gap-3">
              <span className="eyebrow truncate">
                A4 · 210 × 297 mm · {tpl.name}
              </span>
              <span className="hidden font-mono text-[10.5px] tracking-[0.14em] text-reg sm:inline">
                {String(pages).padStart(2, "0")} PAGE{pages > 1 ? "S" : ""}
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setGuides((g) => !g)}
                className={`rounded-md border px-2 py-1 font-mono text-[10.5px] uppercase tracking-[0.1em] transition-colors ${
                  guides ? "border-reg/50 bg-red-50 text-reg" : "border-line bg-white text-muted"
                }`}
                aria-pressed={guides}
                title="Toggle page-break guides"
              >
                Breaks
              </button>
              <button
                type="button"
                onClick={() => setZoom((z) => Math.max(0.5, +(z - 0.1).toFixed(2)))}
                className="grid h-7 w-7 place-items-center rounded-md border border-line bg-white text-muted hover:text-ink"
                aria-label="Zoom out"
              >
                <Minus size={13} />
              </button>
              <span className="tnum w-11 text-center font-mono text-[11px] text-muted">
                {Math.round(zoom * 100)}%
              </span>
              <button
                type="button"
                onClick={() => setZoom((z) => Math.min(2, +(z + 0.1).toFixed(2)))}
                className="grid h-7 w-7 place-items-center rounded-md border border-line bg-white text-muted hover:text-ink"
                aria-label="Zoom in"
              >
                <Plus size={13} />
              </button>
              <button
                type="button"
                onClick={() => setZoom(1)}
                className="grid h-7 w-7 place-items-center rounded-md border border-line bg-white text-muted hover:text-ink"
                aria-label="Reset zoom"
                title="Fit"
              >
                <Maximize2 size={12} />
              </button>
            </div>
          </div>

          {/* the sheet, floating on the desk */}
          <div className="min-h-0 flex-1 overflow-auto px-4 py-7 sm:px-7 thin-scroll">
            <div
              className="mx-auto"
              style={{
                position: "relative",
                width: A4_W_PX * scale,
                height: pages * A4_H_PX * scale,
              }}
            >
              <div
                style={{
                  position: "absolute",
                  left: 0,
                  top: 0,
                  width: A4_W_PX,
                  transform: `scale(${scale})`,
                  transformOrigin: "top left",
                }}
              >
                <div className="sheet-shadow">
                  <ResumeSheet rootRef={sheetRef} resume={active} guides={guides} />
                </div>
              </div>
            </div>
            <p className="mx-auto mt-6 pb-6 text-center font-mono text-[10.5px] uppercase tracking-[0.16em] text-muted">
              <Monitor size={11} className="mr-1.5 inline align-[-1px]" />
              Live preview · updates as you type
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
function SectionSwitch({
  section,
  r,
  set,
}: {
  section: SectionId;
  r: Resume;
  set: (p: Partial<Resume>) => void;
}) {
  switch (section) {
    case "personal":
      return <PersonalForm r={r} set={set} />;
    case "summary":
      return <SummaryForm r={r} set={set} />;
    case "experience":
      return <ExperienceForm r={r} set={set} />;
    case "education":
      return <EducationForm r={r} set={set} />;
    case "skills":
      return <SkillsForm r={r} set={set} />;
    case "projects":
      return <ProjectsForm r={r} set={set} />;
    case "certifications":
      return <CertificationsForm r={r} set={set} />;
    case "languages":
      return <LanguagesForm r={r} set={set} />;
    case "achievements":
      return <AchievementsForm r={r} set={set} />;
    case "volunteer":
      return <VolunteerForm r={r} set={set} />;
    case "references":
      return <ReferencesForm r={r} set={set} />;
    default:
      return null;
  }
}

/* ------------------------------------------------------------------ */
function ColorRow({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <div>
      <span className="label">{label}</span>
      <div className="flex flex-wrap items-center gap-2">
        {SWATCHES.map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => onChange(s)}
            aria-label={`${label} ${s}`}
            className={`h-7 w-7 rounded-full border-2 transition-transform hover:scale-110 ${
              value.toLowerCase() === s.toLowerCase() ? "border-ink" : "border-white"
            }`}
            style={{ background: s, boxShadow: "0 0 0 1px #E5E5E5" }}
          />
        ))}
        <label className="relative ml-1 h-7 w-7 cursor-pointer overflow-hidden rounded-full border border-line">
          <span className="pointer-events-none absolute inset-0 grid place-items-center font-mono text-[9px] text-muted">
            ⌘
          </span>
          <input
            type="color"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            aria-label={`${label} custom colour`}
            className="absolute -left-2 -top-2 h-12 w-12 cursor-pointer border-0 p-0"
          />
        </label>
        <span className="font-mono text-[11px] uppercase text-muted">{value}</span>
      </div>
    </div>
  );
}

function CustomizePanel({
  r,
  set,
}: {
  r: Resume;
  set: (p: Partial<Resume>) => void;
}) {
  const c = r.customization;
  const setC = (patch: Partial<typeof c>) => set({ customization: { ...c, ...patch } });

  const move = (id: SectionId, dir: -1 | 1) => {
    const order = [...c.sectionOrder];
    const i = order.indexOf(id);
    const j = i + dir;
    if (i < 0 || j < 0 || j >= order.length) return;
    [order[i], order[j]] = [order[j], order[i]];
    setC({ sectionOrder: order });
  };

  return (
    <div>
      <div className="mb-6 border-b border-line pb-5">
        <p className="eyebrow mb-2.5">
          <span className="text-reg">—</span>
          <span className="mx-2.5 h-px w-6 bg-line align-middle" />
          Design controls
        </p>
        <h2 className="text-[22px] font-semibold tracking-[-0.02em]">Customize your resume</h2>
        <p className="mt-1.5 max-w-[62ch] text-[14px] leading-relaxed text-muted">
          Every control applies to the live sheet immediately. If something looks cramped,
          widen the margins or drop the font size a notch rather than fighting it.
        </p>
      </div>

      <div className="space-y-6">
        <div className="rounded-xl border border-line bg-white p-4">
          <span className="label">Typeface</span>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {FONT_STACKS.map((f) => (
              <button
                key={f.value}
                type="button"
                onClick={() => setC({ fontFamily: f.css })}
                className={`rounded-lg border px-3 py-3 text-left transition-colors ${
                  c.fontFamily === f.css
                    ? "border-blue bg-blue-soft"
                    : "border-line hover:border-ink"
                }`}
              >
                <span className="block text-[15px] leading-tight" style={{ fontFamily: f.css }}>
                  {f.label}
                </span>
                <span className="eyebrow mt-1 block">Aa 0123</span>
              </button>
            ))}
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-xl border border-line bg-white p-4">
            <div className="mb-3 flex items-center justify-between">
              <span className="label mb-0">Font size</span>
              <span className="tnum font-mono text-[12px] text-blue">{c.fontSize}px</span>
            </div>
            <input
              type="range"
              min={9}
              max={14}
              step={0.5}
              value={c.fontSize}
              onChange={(e) => setC({ fontSize: Number(e.target.value) })}
              className="w-full accent-[#2563EB]"
              aria-label="Font size"
            />
          </div>
          <div className="rounded-xl border border-line bg-white p-4">
            <div className="mb-3 flex items-center justify-between">
              <span className="label mb-0">Page margins</span>
              <span className="tnum font-mono text-[12px] text-blue">{c.margins} mm</span>
            </div>
            <input
              type="range"
              min={10}
              max={25}
              step={1}
              value={c.margins}
              onChange={(e) => setC({ margins: Number(e.target.value) })}
              className="w-full accent-[#2563EB]"
              aria-label="Page margins"
            />
          </div>
          <div className="rounded-xl border border-line bg-white p-4">
            <div className="mb-3 flex items-center justify-between">
              <span className="label mb-0">Line spacing</span>
              <span className="tnum font-mono text-[12px] text-blue">{c.lineHeight.toFixed(2)}</span>
            </div>
            <input
              type="range"
              min={1.2}
              max={2}
              step={0.05}
              value={c.lineHeight}
              onChange={(e) => setC({ lineHeight: Number(e.target.value) })}
              className="w-full accent-[#2563EB]"
              aria-label="Line spacing"
            />
          </div>
          <div className="rounded-xl border border-line bg-white p-4">
            <div className="mb-3 flex items-center justify-between">
              <span className="label mb-0">Section spacing</span>
              <span className="tnum font-mono text-[12px] text-blue">{c.sectionSpacing}px</span>
            </div>
            <input
              type="range"
              min={6}
              max={30}
              step={1}
              value={c.sectionSpacing}
              onChange={(e) => setC({ sectionSpacing: Number(e.target.value) })}
              className="w-full accent-[#2563EB]"
              aria-label="Section spacing"
            />
          </div>
        </div>

        <div className="rounded-xl border border-line bg-white p-4">
          <ColorRow label="Primary colour" value={c.primaryColor} onChange={(v) => setC({ primaryColor: v })} />
          <div className="my-4 h-px bg-line" />
          <ColorRow label="Heading colour" value={c.headingColor} onChange={(v) => setC({ headingColor: v })} />
          <div className="my-4 h-px bg-line" />
          <ColorRow label="Text colour" value={c.textColor} onChange={(v) => setC({ textColor: v })} />
        </div>

        <div className="rounded-xl border border-line bg-white p-4">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-[14px] font-semibold">Profile photo</p>
              <p className="text-[13px] text-muted">
                Show the uploaded photo where the template supports it.
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={c.showPhoto}
              onClick={() => setC({ showPhoto: !c.showPhoto })}
              className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${
                c.showPhoto ? "bg-blue" : "bg-line"
              }`}
            >
              <span
                className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${
                  c.showPhoto ? "left-[22px]" : "left-0.5"
                }`}
              />
            </button>
          </div>
        </div>

        <div className="rounded-xl border border-line bg-white p-4">
          <span className="label">Section order</span>
          <p className="mb-3 text-[13px] text-muted">
            This is the order sections appear on the sheet. Empty sections are skipped
            automatically.
          </p>
          <ul className="space-y-1.5">
            {c.sectionOrder.map((id, i) => (
              <li
                key={id}
                className="flex items-center gap-3 rounded-lg border border-line px-3 py-2"
              >
                <span className="eyebrow tnum w-5 text-reg">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span className="flex-1 truncate text-[13.5px] font-medium">
                  {SECTION_META[id].label}
                </span>
                <button
                  type="button"
                  onClick={() => move(id, -1)}
                  disabled={i === 0}
                  aria-label={`Move ${SECTION_META[id].label} up`}
                  className="grid h-7 w-7 place-items-center rounded-md border border-line text-muted disabled:opacity-30 hover:text-ink"
                >
                  <ChevronDown size={13} className="rotate-180" />
                </button>
                <button
                  type="button"
                  onClick={() => move(id, 1)}
                  disabled={i === c.sectionOrder.length - 1}
                  aria-label={`Move ${SECTION_META[id].label} down`}
                  className="grid h-7 w-7 place-items-center rounded-md border border-line text-muted disabled:opacity-30 hover:text-ink"
                >
                  <ChevronDown size={13} />
                </button>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-xl border border-dashed border-line bg-white/60 p-4">
          <p className="flex items-start gap-2.5 text-[13.5px] leading-relaxed text-muted">
            <Sparkles size={15} className="mt-0.5 shrink-0 text-blue" />
            <span>
              Templates share one data model — switching layout, colour or typeface never
              changes what you have written. Everything autosaves to this device only.
            </span>
          </p>
        </div>
      </div>
    </div>
  );
}
