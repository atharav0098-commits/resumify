"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import {
  ArrowUpRight,
  Copy,
  Download,
  FileJson,
  Loader2,
  Pencil,
  Plus,
  Trash2,
  Upload,
} from "lucide-react";
import { Footer, Navbar } from "@/components/site";
import Thumb from "@/components/Thumb";
import { useResumes } from "@/lib/store";
import { exportJson, exportPdf, readJsonFile } from "@/lib/pdf";
import { getTemplate } from "@/lib/templates";
import type { Resume } from "@/lib/types";

function timeAgo(ts: number): string {
  const s = Math.floor((Date.now() - ts) / 1000);
  if (s < 60) return "just now";
  const m = Math.floor(s / 60);
  if (m < 60) return `${m} min ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h} hr ago`;
  const d = Math.floor(h / 24);
  if (d < 30) return `${d} day${d === 1 ? "" : "s"} ago`;
  return new Date(ts).toLocaleDateString();
}

function wordCount(r: Resume): number {
  const parts = [
    r.summary,
    ...r.experience.map((e) => e.description),
    ...r.education.map((e) => e.description),
    ...r.projects.map((p) => p.description),
  ];
  return parts.join(" ").split(/\s+/).filter(Boolean).length;
}

export default function DashboardPage() {
  const {
    resumes,
    hydrated,
    status,
    user,
    createResume,
    updateResume,
    deleteResume,
    duplicateResume,
    setActive,
    importResumes,
  } = useResumes();

  const router = useRouter();
  const [busy, setBusy] = useState<string | null>(null);
  const [note, setNote] = useState<string | null>(null);
  const [renaming, setRenaming] = useState<string | null>(null);
  const [confirming, setConfirming] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const open = (r: Resume) => {
    setActive(r.id);
  };

  const download = async (r: Resume) => {
    setBusy(r.id);
    try {
      const res = await exportPdf(r);
      setNote(res ? `“${r.name}” exported · ${res.pages} page${res.pages > 1 ? "s" : ""}` : "Cancelled");
    } catch {
      setNote("PDF export failed — please retry");
    } finally {
      setBusy(null);
      setTimeout(() => setNote(null), 4000);
    }
  };

  const onImport = async (file?: File | null) => {
    if (!file) return;
    try {
      const data = await readJsonFile(file);
      const list = Array.isArray(data) ? data : [data];
      const n = importResumes(list as Resume[]);
      setNote(n > 0 ? `Imported ${n} resume${n > 1 ? "s" : ""}` : "No valid resume found in that file");
    } catch {
      setNote("That file is not valid Resumify JSON");
    } finally {
      setTimeout(() => setNote(null), 4000);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  const create = () => {
    createResume();
    router.push("/editor");
  };

  if (!hydrated) {
    return (
      <div className="grid min-h-screen place-items-center bg-desk">
        <Loader2 size={20} className="animate-spin text-blue" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-desk">
      <Navbar />

      <div className="mx-auto max-w-[1240px] px-5 pb-24 pt-28 sm:px-8 sm:pt-32">
        {/* header */}
        <div className="flex flex-wrap items-end justify-between gap-6 border-b border-line pb-7">
          <div>
            <p className="eyebrow mb-3 flex items-center gap-3">
              <span className="text-reg">00</span>
              <span className="h-px w-8 bg-line" />
              <span>Local workspace · this device only</span>
            </p>
            <h1 className="font-display text-[clamp(2.25rem,4.5vw,3.5rem)] leading-[1] tracking-[-0.03em]">
              My Resumes
            </h1>
            <p className="mt-3 max-w-[52ch] text-[15px] leading-relaxed text-muted">
              {resumes.length === 0
                ? "Nothing here yet. Create your first resume — it saves automatically."
                : `${resumes.length} resume${resumes.length === 1 ? "" : "s"} ${user ? "saved to your account" : "saved in this browser. Nothing is uploaded anywhere"}.`}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <input
              ref={fileRef}
              type="file"
              accept="application/json,.json"
              className="hidden"
              onChange={(e) => onImport(e.target.files?.[0])}
            />
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="inline-flex items-center gap-2 rounded-full border border-line bg-white px-4 py-2.5 text-[13.5px] font-semibold transition-colors hover:border-ink"
            >
              <Upload size={14} />
              Import JSON
            </button>
            <button
              type="button"
              onClick={create}
              className="inline-flex items-center gap-2 rounded-full bg-ink px-5 py-2.5 text-[14px] font-semibold text-white transition-all hover:-translate-y-0.5 hover:bg-blue"
            >
              <Plus size={15} strokeWidth={2.6} />
              New resume
            </button>
          </div>
        </div>

        {/* status strip */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
          <p
            role="status"
            className="inline-flex items-center gap-2 rounded-full border border-line bg-white px-3.5 py-1.5 font-mono text-[10.5px] uppercase tracking-[0.14em] text-muted"
          >
            <span
              key={status}
              className={`ink-dot h-1.5 w-1.5 rounded-full ${
                status === "saving" ? "bg-blue" : status === "error" ? "bg-reg" : "bg-emerald-500"
              }`}
            />
            {status === "saving"
              ? "Autosaving…"
              : status === "error"
                ? "Could not save — export a JSON backup"
                : user
                  ? "Autosaved to your account"
                  : "Autosaved to this device"}
          </p>
          {note && (
            <span className="rounded-full bg-blue-soft px-3.5 py-1.5 font-mono text-[10.5px] uppercase tracking-[0.14em] text-blue-deep">
              {note}
            </span>
          )}
        </div>

        {/* grid */}
        {resumes.length === 0 ? (
          <div className="mt-10 rounded-2xl border border-dashed border-line bg-white px-6 py-16 text-center">
            <div className="mx-auto mb-6 h-px w-16 bg-line" />
            <h2 className="font-display text-[2rem] leading-tight">A blank desk.</h2>
            <p className="mx-auto mt-3 max-w-[46ch] text-[15px] leading-relaxed text-muted">
              Start from a filled-in sample resume so you can see exactly how each template
              behaves, then replace the content with your own.
            </p>
            <button
              type="button"
              onClick={create}
              className="mt-7 inline-flex items-center gap-2 rounded-full bg-ink px-6 py-3.5 text-[14.5px] font-semibold text-white transition-all hover:-translate-y-0.5 hover:bg-blue"
            >
              Create My Resume
              <ArrowUpRight size={15} strokeWidth={2.4} />
            </button>
          </div>
        ) : (
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {resumes.map((r) => {
              const t = getTemplate(r.templateId);
              return (
                <article
                  key={r.id}
                  className="group flex flex-col overflow-hidden rounded-2xl border border-line bg-white transition-all hover:-translate-y-1 hover:border-ink/25 hover:shadow-[0_22px_44px_-28px_rgba(23,23,23,0.5)]"
                >
                  <Link
                    href="/editor"
                    onClick={() => open(r)}
                    className="relative block overflow-hidden bg-desk-deep"
                    aria-label={`Edit ${r.name}`}
                  >
                    <div className="flex justify-center transition-transform duration-500 ease-out group-hover:scale-[1.035]">
                      <Thumb resume={r} scale={0.245} />
                    </div>
                    <div className="absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-white/95 to-transparent" />
                    <span className="absolute right-3 top-3 rounded-full border border-line bg-white/95 px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.12em] text-muted backdrop-blur">
                      {t.ats ? "ATS ready" : t.structure.split(",")[0]}
                    </span>
                  </Link>

                  <div className="flex flex-1 flex-col p-4">
                    {renaming === r.id ? (
                      <input
                        autoFocus
                        defaultValue={r.name}
                        onBlur={(e) => {
                          const v = e.target.value.trim();
                          if (v && v !== r.name) updateResume(r.id, { name: v });
                          setRenaming(null);
                        }}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") (e.target as HTMLInputElement).blur();
                          if (e.key === "Escape") setRenaming(null);
                        }}
                        aria-label="Resume name"
                        className="field mb-2"
                      />
                    ) : (
                      <button
                        type="button"
                        onClick={() => setRenaming(r.id)}
                        className="mb-1 flex items-center gap-1.5 text-left text-[15.5px] font-semibold tracking-[-0.01em] hover:text-blue"
                        title="Rename"
                      >
                        <span className="truncate">{r.name}</span>
                        <Pencil size={12} className="shrink-0 text-muted opacity-0 transition-opacity group-hover:opacity-100" />
                      </button>
                    )}

                    <p className="eyebrow truncate">{t.name}</p>

                    <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 font-mono text-[10.5px] uppercase tracking-[0.1em] text-muted">
                      <span className="tnum">{wordCount(r)} words</span>
                      <span className="tnum">{r.experience.length} exp</span>
                      <span className="tnum">{r.education.length} edu</span>
                      <span>edited {timeAgo(r.updatedAt)}</span>
                    </div>

                    <div className="mt-4 flex flex-wrap gap-1.5 border-t border-line pt-3.5">
                      <Link
                        href="/editor"
                        onClick={() => open(r)}
                        className="inline-flex items-center gap-1.5 rounded-full bg-ink px-3.5 py-1.5 text-[12.5px] font-semibold text-white transition-colors hover:bg-blue"
                      >
                        <Pencil size={12} />
                        Edit
                      </Link>
                      <button
                        type="button"
                        onClick={() => download(r)}
                        disabled={busy === r.id}
                        className="inline-flex items-center gap-1.5 rounded-full border border-line px-3.5 py-1.5 text-[12.5px] font-semibold transition-colors hover:border-ink disabled:opacity-60"
                      >
                        {busy === r.id ? (
                          <Loader2 size={12} className="animate-spin" />
                        ) : (
                          <Download size={12} />
                        )}
                        PDF
                      </button>
                      <button
                        type="button"
                        onClick={() => duplicateResume(r.id)}
                        className="grid h-[30px] w-[30px] place-items-center rounded-full border border-line text-muted transition-colors hover:border-ink hover:text-ink"
                        aria-label={`Duplicate ${r.name}`}
                        title="Duplicate"
                      >
                        <Copy size={13} />
                      </button>
                      <button
                        type="button"
                        onClick={() => exportJson(r)}
                        className="grid h-[30px] w-[30px] place-items-center rounded-full border border-line text-muted transition-colors hover:border-ink hover:text-ink"
                        aria-label={`Export ${r.name} as JSON`}
                        title="Export JSON"
                      >
                        <FileJson size={13} />
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirming(confirming === r.id ? null : r.id)}
                        className="ml-auto grid h-[30px] w-[30px] place-items-center rounded-full border border-line text-muted transition-colors hover:border-reg hover:text-reg"
                        aria-label={`Delete ${r.name}`}
                        title="Delete"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>

                    {confirming === r.id && (
                      <div className="mt-3 rounded-lg border border-reg/40 bg-red-50 p-3">
                        <p className="text-[13px] text-ink">
                          Delete “{r.name}” permanently? This cannot be undone.
                        </p>
                        <div className="mt-2.5 flex gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              deleteResume(r.id);
                              setConfirming(null);
                            }}
                            className="rounded-full bg-reg px-3.5 py-1.5 text-[12.5px] font-semibold text-white"
                          >
                            Delete
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirming(null)}
                            className="rounded-full border border-line bg-white px-3.5 py-1.5 text-[12.5px] font-semibold"
                          >
                            Keep
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      <Footer />
    </div>
  );
}


