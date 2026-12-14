"use client";

import Link from "next/link";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  ChevronDown,
  Download,
  Eye,
  Layers,
  LayoutTemplate,
  Lock,
  MousePointerClick,
  ScanText,
  Save,
  SlidersHorizontal,
  Sparkles,
} from "lucide-react";
import { Footer, Navbar } from "@/components/site";
import Thumb from "@/components/Thumb";
import ResumeSheet from "@/components/ResumeSheet";
import { sampleResume } from "@/lib/sample";
import { TEMPLATES } from "@/lib/templates";

const EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

function Reveal({
  children,
  delay = 0,
  className,
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
}) {
  const reduce = useReducedMotion();
  if (reduce) return <div className={className}>{children}</div>;
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.6, delay, ease: EASE }}
    >
      {children}
    </motion.div>
  );
}

function Eyebrow({ n, children }: { n: string; children: ReactNode }) {
  return (
    <p className="eyebrow mb-5 flex items-center gap-3">
      <span className="text-reg">{n}</span>
      <span className="h-px w-8 bg-line" />
      <span>{children}</span>
    </p>
  );
}

function useIsNarrow(query = "(max-width: 1023px)") {
  const [narrow, setNarrow] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia(query);
    const on = () => setNarrow(mq.matches);
    on();
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, [query]);
  return narrow;
}

const STEPS = [
  {
    n: "01",
    t: "Choose a template",
    d: "Eight genuinely different layouts — sidebar, banded, masthead, education-first. Switch any time without losing a word.",
  },
  {
    n: "02",
    t: "Enter your information",
    d: "Eleven sections, from work experience to references. Skip anything you don't need — nothing is required but your name.",
  },
  {
    n: "03",
    t: "Customize your resume",
    d: "Font, size, colours, line and section spacing, margins and section order. The sheet re-typesets as you go.",
  },
  {
    n: "04",
    t: "Download your PDF",
    d: "A clean A4 document, rasterised at 3×, sliced on exact page boundaries. No watermark, no branding, no cut-off lines.",
  },
];

const FEATURES = [
  {
    n: "01",
    icon: ScanText,
    t: "ATS-friendly templates",
    d: "Standard section headings, real selectable text and single-column flows that applicant tracking systems parse without mangling.",
  },
  {
    n: "02",
    icon: Eye,
    t: "Live resume preview",
    d: "A true 210 × 297 mm sheet re-typesets on every keystroke — margins, page breaks and all.",
  },
  {
    n: "03",
    icon: Download,
    t: "High-quality PDF export",
    d: "Rendered at 3× and sliced into exact A4 pages, so long resumes paginate instead of clipping.",
  },
  {
    n: "04",
    icon: Layers,
    t: "Eight real layouts",
    d: "Not eight colour swatches. Each template is a different DOM structure with its own typographic voice.",
  },
  {
    n: "05",
    icon: SlidersHorizontal,
    t: "Full customization",
    d: "Font family, size, primary, heading and text colour, line spacing, section spacing, margins and section order.",
  },
  {
    n: "06",
    icon: Save,
    t: "Local autosave",
    d: "Work is written to this device as you type, with a visible save status. Refresh and nothing is lost.",
  },
];

const WHY = [
  { icon: Check, t: "100% free", d: "Every template, every section, every export." },
  { icon: MousePointerClick, t: "Account optional", d: "Start typing now; sign in only to save online." },
  { icon: Layers, t: "No watermarks", d: "The PDF is yours, unbranded." },
  { icon: Lock, t: "Privacy-focused", d: "Local by default. Uploaded only if you sign in." },
  { icon: Sparkles, t: "Beginner-friendly", d: "Real sample content to learn from." },
];

const FAQ = [
  {
    q: "Is Resumify really free?",
    a: "Yes — completely. Every one of the eight templates, every editing section, unlimited resumes and unlimited PDF downloads are free. There is no paid tier, no trial, no credit card and no feature held back for later.",
  },
  {
    q: "Do I need to create an account?",
    a: "No. Without an account, Resumify works in your browser and saves your resumes to this device's local storage the moment you stop typing. Create a free account if you want to open them on other devices.",
  },
  {
    q: "Will my resume pass an ATS scan?",
    a: "Applicant tracking systems prefer single columns, standard headings and real text rather than images. ATS Simple, Classic Professional, Minimal Clean and Student / Fresher are built exactly that way — avoid the Creative template when a tracker is involved.",
  },
  {
    q: "Is there a watermark on the downloaded PDF?",
    a: "Never. The export renders your sheet at 3× and slices it into exact 210 × 297 mm pages. What you see in the preview is precisely what lands in the file.",
  },
  {
    q: "Where is my data stored?",
    a: "Without an account: in your browser's local storage on this device only, and nothing is sent to a server. With an account: in our database, tied to your login. Either way you can use Export JSON in the dashboard to keep a backup.",
  },
  {
    q: "Can I edit a resume after I download it?",
    a: "Always. Every resume stays in your dashboard where you can rename it, duplicate it into a variant for a different role, switch its template, or delete it outright.",
  },
];

export default function LandingPage() {
  const narrow = useIsNarrow();
  const reduce = useReducedMotion();
  const heroResume = useMemo(() => {
    const r = sampleResume();
    r.name = "Hero Preview";
    r.templateId = "modern";
    return r;
  }, []);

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

  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const heroScale = narrow ? 0.34 : 0.5;
  const sheetW = (210 * 96) / 25.4;
  const sheetH = (297 * 96) / 25.4;

  return (
    <div className="min-h-screen bg-desk">
      <Navbar />

      {/* ============ HERO ============ */}
      <section className="relative border-b border-line pt-16">
        <div className="grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.02fr)]">
          {/* text plane */}
          <div className="desk-grid relative z-10 px-5 pb-14 pt-14 sm:px-8 sm:pt-20 lg:pb-24 lg:pt-28 lg:pl-[max(2rem,calc((100vw-1240px)/2+2rem))] lg:pr-14">
            <motion.p
              className="eyebrow mb-7 flex flex-wrap items-center gap-3"
              initial={reduce ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: EASE }}
            >
              <span className="text-reg">00</span>
              <span className="h-px w-8 bg-line" />
              <span>Free resume builder · account optional · no watermark</span>
            </motion.p>

            <motion.h1
              className="max-w-[15ch] font-display text-[clamp(2.75rem,6.4vw,5.4rem)] leading-[0.95] tracking-[-0.03em] text-ink"
              initial={reduce ? false : { opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.06, ease: EASE }}
            >
              Build a Resume That{" "}
              <span className="italic text-blue">Gets You Noticed.</span>
            </motion.h1>

            <motion.p
              className="mt-7 max-w-[52ch] text-[16.5px] leading-relaxed text-muted sm:text-[17.5px]"
              initial={reduce ? false : { opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.14, ease: EASE }}
            >
              Create professional, ATS-friendly resumes in minutes. Choose a template,
              customize your details and download your resume for free.
            </motion.p>

            <motion.div
              className="mt-9 flex flex-wrap items-center gap-3"
              initial={reduce ? false : { opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.22, ease: EASE }}
            >
              <Link
                href="/editor"
                className="group inline-flex items-center gap-2 rounded-full bg-ink px-6 py-3.5 text-[14.5px] font-semibold text-white transition-all hover:-translate-y-0.5 hover:bg-blue"
              >
                Create My Resume
                <ArrowRight
                  size={16}
                  strokeWidth={2.4}
                  className="transition-transform group-hover:translate-x-0.5"
                />
              </Link>
              <Link
                href="/templates"
                className="inline-flex items-center gap-2 rounded-full border border-line bg-white px-6 py-3.5 text-[14.5px] font-semibold text-ink transition-all hover:-translate-y-0.5 hover:border-ink"
              >
                Explore Templates
              </Link>
            </motion.div>

            <motion.dl
              className="mt-12 grid max-w-[34rem] grid-cols-3 border-t border-line pt-6"
              initial={reduce ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.7, delay: 0.34 }}
            >
              {[
                ["08", "Templates"],
                ["11", "Resume sections"],
                ["₹0", "Forever, all of it"],
              ].map(([v, k]) => (
                <div key={k} className="pr-4">
                  <dt className="font-display text-[2rem] italic leading-none text-ink tnum">
                    {v}
                  </dt>
                  <dd className="eyebrow mt-2">{k}</dd>
                </div>
              ))}
            </motion.dl>
          </div>

          {/* desk plane — photographic, bleeds off the right edge */}
          <div className="relative min-h-[420px] overflow-hidden bg-desk-deep sm:min-h-[520px] lg:min-h-[720px]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/desk.jpg"
              alt=""
              className="absolute inset-0 h-full w-full object-cover"
              style={{ objectPosition: "58% 50%" }}
            />
            <div className="absolute inset-0 bg-gradient-to-r from-desk via-desk/10 to-transparent lg:from-desk lg:via-transparent" />
            <div className="absolute inset-0 grid place-items-center">
              <motion.div
                initial={reduce ? false : { opacity: 0, y: 34, rotate: -6 }}
                animate={{ opacity: 1, y: 0, rotate: -2.4 }}
                transition={{ duration: 1, delay: 0.2, ease: EASE }}
                style={{
                  width: sheetW * heroScale,
                  height: sheetH * heroScale,
                  position: "relative",
                }}
              >
                <div
                  className="sheet-shadow absolute left-0 top-0"
                  style={{
                    width: sheetW,
                    transformOrigin: "top left",
                    transform: `scale(${heroScale})`,
                  }}
                >
                  <ResumeSheet resume={heroResume} guides={false} />
                </div>
              </motion.div>
            </div>
            <div className="absolute bottom-4 right-5 text-right">
              <p className="eyebrow text-ink/60">Proof · A4 · 210 × 297 mm</p>
            </div>
          </div>
        </div>
      </section>

      {/* ============ HOW IT WORKS ============ */}
      <section id="how" className="border-b border-line bg-white">
        <div className="mx-auto max-w-[1240px] px-5 py-20 sm:px-8 sm:py-24">
          <Reveal>
            <Eyebrow n="01">How it works</Eyebrow>
            <h2 className="max-w-[18ch] font-display text-[clamp(2rem,4vw,3.25rem)] leading-[1.02] tracking-[-0.02em]">
              Four steps from blank page to finished document.
            </h2>
          </Reveal>

          <div className="mt-14 grid gap-px border-t border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((s, i) => (
              <Reveal key={s.n} delay={i * 0.06} className="bg-white">
                <div className="group h-full px-0 pt-7 sm:px-6 sm:pb-8 lg:px-7">
                  <div className="flex items-baseline gap-3">
                    <span className="font-display text-[2.75rem] italic leading-none text-blue">
                      {s.n}
                    </span>
                    <span className="h-px flex-1 bg-line transition-colors group-hover:bg-blue" />
                  </div>
                  <h3 className="mt-5 text-[16.5px] font-semibold tracking-[-0.01em]">
                    {s.t}
                  </h3>
                  <p className="mt-2.5 text-[14.5px] leading-relaxed text-muted">{s.d}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ============ TEMPLATES ============ */}
      <section id="templates" className="border-b border-line bg-desk">
        <div className="mx-auto max-w-[1240px] px-5 py-20 sm:px-8 sm:py-24">
          <Reveal className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <Eyebrow n="02">Resume templates</Eyebrow>
              <h2 className="max-w-[16ch] font-display text-[clamp(2rem,4vw,3.25rem)] leading-[1.02] tracking-[-0.02em]">
                Eight layouts, not eight colour swatches.
              </h2>
            </div>
            <Link
              href="/templates"
              className="group inline-flex items-center gap-2 border-b border-ink pb-1 text-[14px] font-semibold"
            >
              View all templates
              <ArrowUpRight
                size={15}
                strokeWidth={2.4}
                className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
              />
            </Link>
          </Reveal>

          <div className="mt-12 grid grid-cols-2 gap-5 md:grid-cols-3 lg:grid-cols-4">
            {gallery.map(({ t, r }, i) => (
              <Reveal key={t.id} delay={(i % 4) * 0.05}>
                <Link
                  href={`/editor?template=${t.id}`}
                  className="group block overflow-hidden rounded-xl border border-line bg-white transition-all hover:-translate-y-1 hover:border-ink/30 hover:shadow-[0_18px_36px_-20px_rgba(23,23,23,0.4)]"
                >
                  <div className="relative overflow-hidden bg-desk-deep">
                    <div className="transition-transform duration-500 ease-out group-hover:scale-[1.03]">
                      <Thumb resume={r} scale={0.3} />
                    </div>
                    <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-white to-transparent" />
                  </div>
                  <div className="border-t border-line px-4 py-3.5">
                    <p className="text-[14px] font-semibold leading-tight">{t.name}</p>
                    <p className="eyebrow mt-1.5 truncate">{t.structure}</p>
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ============ FEATURES ============ */}
      <section id="features" className="border-b border-line bg-white">
        <div className="mx-auto max-w-[1240px] px-5 py-20 sm:px-8 sm:py-24">
          <Reveal>
            <Eyebrow n="03">Features</Eyebrow>
            <h2 className="max-w-[20ch] font-display text-[clamp(2rem,4vw,3.25rem)] leading-[1.02] tracking-[-0.02em]">
              Everything a paid builder charges for.
            </h2>
          </Reveal>

          <div className="mt-12 grid gap-px border border-line bg-line md:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((f, i) => (
              <Reveal key={f.n} delay={(i % 3) * 0.05} className="bg-white">
                <div className="group h-full px-6 py-8 transition-colors hover:bg-desk">
                  <div className="flex items-center justify-between">
                    <f.icon
                      size={20}
                      strokeWidth={1.7}
                      className="text-blue transition-transform duration-300 group-hover:-translate-y-0.5"
                    />
                    <span className="eyebrow tnum">{f.n}</span>
                  </div>
                  <h3 className="mt-6 text-[16px] font-semibold tracking-[-0.01em]">{f.t}</h3>
                  <p className="mt-2 text-[14.5px] leading-relaxed text-muted">{f.d}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ============ WHY / ABOUT ============ */}
      <section id="why" className="border-b border-line bg-desk">
        <div className="mx-auto max-w-[1240px] px-5 py-20 sm:px-8 sm:py-24">
          <div className="grid items-center gap-12 lg:grid-cols-[1.05fr_1fr]">
            <Reveal>
              <Eyebrow n="04">Why choose Resumify?</Eyebrow>
              <h2 className="max-w-[16ch] font-display text-[clamp(2rem,4vw,3.25rem)] leading-[1.02] tracking-[-0.02em]">
                A tool, not a funnel.
              </h2>
              <p className="mt-5 max-w-[54ch] text-[15.5px] leading-relaxed text-muted">
                Most resume builders give you a form, hide the good templates behind a
                paywall and stamp a logo on your PDF. Resumify does the opposite: the whole
                product is open, your document is unmarked, and your information never
                leaves the device you typed it on.
              </p>

              <ul className="mt-9 grid gap-px border border-line bg-line sm:grid-cols-2">
                {WHY.map((w) => (
                  <li key={w.t} className="flex items-start gap-3 bg-white px-5 py-4">
                    <w.icon size={16} strokeWidth={2.4} className="mt-1 shrink-0 text-blue" />
                    <div>
                      <p className="text-[14.5px] font-semibold">{w.t}</p>
                      <p className="text-[13.5px] leading-snug text-muted">{w.d}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </Reveal>

            <Reveal delay={0.1}>
              <div id="about" className="relative overflow-hidden rounded-2xl border border-line">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/sheets.jpg"
                  alt="Printed resume proofs on a studio desk"
                  className="h-[340px] w-full object-cover sm:h-[440px]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-ink/70 via-ink/10 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-6 sm:p-8">
                  <p className="eyebrow text-white/70">About · job ticket 004</p>
                  <p className="mt-2 max-w-[34ch] font-display text-[1.6rem] leading-tight text-white sm:text-[1.9rem]">
                    Designed like a print proof, because that is what a resume is.
                  </p>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ============ FAQ ============ */}
      <section id="faq" className="border-b border-line bg-white">
        <div className="mx-auto max-w-[1240px] px-5 py-20 sm:px-8 sm:py-24">
          <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr]">
            <Reveal>
              <Eyebrow n="05">FAQ</Eyebrow>
              <h2 className="max-w-[12ch] font-display text-[clamp(2rem,4vw,3.25rem)] leading-[1.02] tracking-[-0.02em]">
                Questions, answered plainly.
              </h2>
              <p className="mt-5 max-w-[38ch] text-[15px] leading-relaxed text-muted">
                Still unsure? The editor opens with a filled-in sample resume, so you can
                see exactly what you get before typing anything.
              </p>
            </Reveal>

            <Reveal delay={0.08}>
              <div className="border-t border-line">
                {FAQ.map((f, i) => {
                  const open = openFaq === i;
                  return (
                    <div key={f.q} className="border-b border-line">
                      <button
                        type="button"
                        onClick={() => setOpenFaq(open ? null : i)}
                        aria-expanded={open}
                        className="flex w-full items-center justify-between gap-6 py-5 text-left"
                      >
                        <span className="flex items-baseline gap-4">
                          <span className="eyebrow tnum text-reg">
                            {String(i + 1).padStart(2, "0")}
                          </span>
                          <span className="text-[15.5px] font-semibold tracking-[-0.01em]">
                            {f.q}
                          </span>
                        </span>
                        <ChevronDown
                          size={17}
                          className={`shrink-0 text-muted transition-transform duration-300 ${
                            open ? "rotate-180 text-blue" : ""
                          }`}
                        />
                      </button>
                      <div
                        className="grid transition-all duration-300 ease-out"
                        style={{ gridTemplateRows: open ? "1fr" : "0fr" }}
                      >
                        <div className="overflow-hidden">
                          <p className="pb-6 pl-0 pr-10 text-[14.5px] leading-relaxed text-muted sm:pl-11">
                            {f.a}
                          </p>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ============ CTA ============ */}
      <section className="relative overflow-hidden bg-desk">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/paper.jpg"
          alt=""
          aria-hidden
          className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-55"
        />
        <div className="pointer-events-none absolute inset-0 bg-desk/72" />
        <div className="relative mx-auto max-w-[1240px] px-5 py-20 text-center sm:px-8 sm:py-24">
          <Reveal>
            <p className="eyebrow mb-6">
              <span className="text-reg">06</span>
              <span className="mx-3 h-px w-8 bg-line align-middle" />
              Start now
            </p>
            <h2 className="mx-auto max-w-[16ch] font-display text-[clamp(2.25rem,5vw,4rem)] leading-[1] tracking-[-0.03em]">
              Your next resume is four minutes away.
            </h2>
            <div className="mt-9 flex flex-wrap justify-center gap-3">
              <Link
                href="/editor"
                className="group inline-flex items-center gap-2 rounded-full bg-ink px-7 py-4 text-[15px] font-semibold text-white transition-all hover:-translate-y-0.5 hover:bg-blue"
              >
                Create My Resume
                <ArrowRight
                  size={16}
                  strokeWidth={2.4}
                  className="transition-transform group-hover:translate-x-0.5"
                />
              </Link>
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-2 rounded-full border border-line bg-white px-7 py-4 text-[15px] font-semibold transition-all hover:-translate-y-0.5 hover:border-ink"
              >
                Open Dashboard
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

      <Footer />
    </div>
  );
}
