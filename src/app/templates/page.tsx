"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowUpRight, Check, Filter as FilterIcon } from "lucide-react";
import { Footer, Navbar } from "@/components/site";
import Thumb from "@/components/Thumb";
import { sampleResume } from "@/lib/sample";
import { TEMPLATES } from "@/lib/templates";

type TplFilter = "all" | "ats";

export default function TemplatesPage() {
  const [filter, setFilter] = useState<TplFilter>("all");

  const gallery = useMemo(
    () =>
      TEMPLATES.map((t) => {
        const r = sampleResume();
        r.name = t.name;
        r.templateId = t.id;
        return { t, r };
      }),
    [],
  );

  const shown = gallery.filter(({ t }) => filter === "all" || t.ats);

  return (
    <div className="min-h-screen bg-desk">
      <Navbar />

      <div className="mx-auto max-w-[1240px] px-5 pb-24 pt-28 sm:px-8 sm:pt-32">
        <div className="flex flex-wrap items-end justify-between gap-7 border-b border-line pb-8">
          <div>
            <p className="eyebrow mb-3 flex items-center gap-3">
              <span className="text-reg">02</span>
              <span className="h-px w-8 bg-line" />
              <span>Eight layouts · one data model</span>
            </p>
            <h1 className="max-w-[14ch] font-display text-[clamp(2.25rem,5vw,4rem)] leading-[0.98] tracking-[-0.03em]">
              Resume Templates
            </h1>
            <p className="mt-4 max-w-[58ch] text-[15.5px] leading-relaxed text-muted">
              Each one is a genuinely different structure — sidebar, brand band, dark
              masthead, education-first — not a recoloured copy. Switch at any point and
              every word you have written carries over.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <FilterIcon size={14} className="text-muted" />
            {(["all", "ats"] as const).map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setFilter(f)}
                className={`rounded-full border px-4 py-2 text-[13px] font-semibold transition-colors ${
                  filter === f
                    ? "border-ink bg-ink text-white"
                    : "border-line bg-white text-muted hover:border-ink hover:text-ink"
                }`}
              >
                {f === "all" ? `All ${TEMPLATES.length}` : "ATS-ready only"}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-10 grid gap-7 md:grid-cols-2">
          {shown.map(({ t, r }) => (
            <article
              key={t.id}
              className="group overflow-hidden rounded-2xl border border-line bg-white transition-all hover:-translate-y-1 hover:border-ink/25 hover:shadow-[0_26px_52px_-30px_rgba(23,23,23,0.5)]"
            >
              <div className="desk-grid relative overflow-hidden bg-desk-deep px-6 py-8">
                <div className="flex justify-center">
                  <div className="sheet-shadow transition-transform duration-500 ease-out group-hover:-translate-y-1.5">
                    <Thumb resume={r} scale={0.44} />
                  </div>
                </div>
                <span className="absolute left-4 top-4 rounded-full border border-line bg-white/95 px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.12em] text-muted backdrop-blur">
                  {t.structure}
                </span>
              </div>

              <div className="border-t border-line p-6">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h2 className="text-[18px] font-semibold tracking-[-0.02em]">{t.name}</h2>
                    <p className="mt-1.5 text-[14.5px] leading-relaxed text-muted">{t.blurb}</p>
                  </div>
                  {t.ats && (
                    <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-blue-soft px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.1em] text-blue-deep">
                      <Check size={10} strokeWidth={3} />
                      ATS
                    </span>
                  )}
                </div>

                <div className="mt-5 flex flex-wrap items-center gap-2.5">
                  <Link
                    href={`/editor?template=${t.id}`}
                    className="inline-flex items-center gap-2 rounded-full bg-ink px-5 py-2.5 text-[13.5px] font-semibold text-white transition-all hover:-translate-y-0.5 hover:bg-blue"
                  >
                    Use this template
                    <ArrowUpRight size={14} strokeWidth={2.4} />
                  </Link>
                  <Link
                    href="/editor"
                    className="inline-flex items-center gap-2 rounded-full border border-line px-5 py-2.5 text-[13.5px] font-semibold transition-colors hover:border-ink"
                  >
                    Open current
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>

      <Footer />
    </div>
  );
}
