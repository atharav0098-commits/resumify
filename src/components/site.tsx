"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { useResumes } from "@/lib/store";

export function Logo({ size = 26 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 28 28"
      fill="none"
      aria-hidden
      className="shrink-0"
    >
      <path
        d="M4.2 2.6h12.3L23.8 10v15.4H4.2z"
        fill="#ffffff"
        stroke="#171717"
        strokeWidth="1.7"
        strokeLinejoin="round"
      />
      <path
        d="M16.5 2.6V10h7.3"
        stroke="#171717"
        strokeWidth="1.7"
        strokeLinejoin="round"
        fill="none"
      />
      <rect x="7.6" y="13.2" width="8.6" height="2" fill="#2563EB" />
      <rect x="7.6" y="17.4" width="12.6" height="1.5" fill="#171717" opacity="0.32" />
      <rect x="7.6" y="20.6" width="10.4" height="1.5" fill="#171717" opacity="0.32" />
    </svg>
  );
}

export function Wordmark({ compact = false }: { compact?: boolean }) {
  return (
    <span className="flex items-center gap-2.5">
      <Logo />
      {!compact && (
        <span className="text-[15px] font-bold tracking-[0.16em] text-ink">
          RESUMIFY
        </span>
      )}
    </span>
  );
}

const LINKS = [
  { href: "/", label: "Home" },
  { href: "/templates", label: "Resume Templates" },
  { href: "/#features", label: "Features" },
  { href: "/#about", label: "About" },
];

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const path = usePathname();
  const { user, authReady, signOut } = useResumes();

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 8);
    requestAnimationFrame(on);
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  useEffect(() => {
    queueMicrotask(() => setOpen(false));
  }, [path]);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-colors duration-300 ${
        scrolled || open
          ? "border-b border-line bg-desk/85 backdrop-blur-md"
          : "border-b border-transparent"
      }`}
    >
      <div className="mx-auto flex h-16 max-w-[1240px] items-center justify-between px-5 sm:px-8">
        <Link href="/" aria-label="Resumify home">
          <Wordmark />
        </Link>

        <nav className="hidden items-center gap-8 lg:flex" aria-label="Primary">
          {LINKS.map((l) => {
            const active = l.href === "/" ? path === "/" : path === l.href.split("#")[0];
            return (
              <Link
                key={l.label}
                href={l.href}
                className={`relative text-[13.5px] font-medium transition-colors ${
                  active ? "text-ink" : "text-muted hover:text-ink"
                }`}
              >
                {l.label}
                {active && (
                  <span className="absolute -bottom-1.5 left-0 h-px w-full bg-blue" />
                )}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <Link
            href="/dashboard"
            className="hidden text-[13.5px] font-medium text-muted transition-colors hover:text-ink sm:block"
          >
            My Resumes
          </Link>
          {authReady &&
            (user ? (
              <button
                type="button"
                onClick={() => void signOut()}
                title={user.email}
                className="hidden text-[13.5px] font-medium text-muted transition-colors hover:text-ink sm:block"
              >
                Log out
              </button>
            ) : (
              <Link
                href="/login"
                className="hidden text-[13.5px] font-medium text-muted transition-colors hover:text-ink sm:block"
              >
                Log in
              </Link>
            ))}
          <Link
            href="/editor"
            className="hidden items-center gap-1.5 rounded-full bg-ink px-4 py-2 text-[13px] font-semibold text-white transition-transform hover:-translate-y-px sm:inline-flex"
          >
            Create Resume
            <ArrowUpRight size={14} strokeWidth={2.4} />
          </Link>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            className="grid h-9 w-9 place-items-center rounded-lg border border-line bg-white lg:hidden"
          >
            {open ? <X size={16} /> : <Menu size={16} />}
          </button>
        </div>
      </div>

      {open && (
        <div className="border-t border-line bg-desk px-5 pb-5 pt-3 lg:hidden">
          <nav className="flex flex-col" aria-label="Mobile">
            {LINKS.map((l) => (
              <Link
                key={l.label}
                href={l.href}
                className="border-b border-line py-3 text-[15px] font-medium text-ink"
              >
                {l.label}
              </Link>
            ))}
            <Link
              href="/dashboard"
              className="border-b border-line py-3 text-[15px] font-medium text-ink"
            >
              My Resumes
            </Link>
            {authReady &&
              (user ? (
                <button
                  type="button"
                  onClick={() => void signOut()}
                  className="border-b border-line py-3 text-left text-[15px] font-medium text-ink"
                >
                  Log out ({user.email})
                </button>
              ) : (
                <Link
                  href="/login"
                  className="border-b border-line py-3 text-[15px] font-medium text-ink"
                >
                  Log in / Sign up
                </Link>
              ))}
            <Link
              href="/editor"
              className="mt-4 inline-flex items-center justify-center gap-1.5 rounded-full bg-ink px-4 py-2.5 text-[14px] font-semibold text-white"
            >
              Create Resume
              <ArrowUpRight size={15} strokeWidth={2.4} />
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}

export function Footer() {
  const cols: { title: string; links: { label: string; href: string }[] }[] = [
    {
      title: "Product",
      links: [
        { label: "Home", href: "/" },
        { label: "Resume Templates", href: "/templates" },
        { label: "Features", href: "/#features" },
        { label: "Open the Editor", href: "/editor" },
      ],
    },
    {
      title: "Workspace",
      links: [
        { label: "Dashboard", href: "/dashboard" },
        { label: "Create Resume", href: "/editor" },
        { label: "FAQ", href: "/#faq" },
        { label: "About", href: "/#about" },
      ],
    },
    {
      title: "Promise",
      links: [
        { label: "100% free forever", href: "/#why" },
        { label: "Account optional", href: "/#why" },
        { label: "No watermarks", href: "/#why" },
        { label: "Local by default", href: "/#why" },
      ],
    },
  ];

  return (
    <footer className="border-t border-line bg-white">
      <div className="mx-auto max-w-[1240px] px-5 py-14 sm:px-8">
        <div className="grid gap-10 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div>
            <Wordmark />
            <p className="mt-4 max-w-[30ch] text-[14px] leading-relaxed text-muted">
              A free professional resume builder. Works in your browser with no account; sign in
              only if you want your resumes saved online. Nothing is sold or watermarked.
            </p>
            <p className="eyebrow mt-5">JOB TICKET · NO. 001 · FREE FOREVER</p>
          </div>
          {cols.map((c) => (
            <div key={c.title}>
              <h3 className="eyebrow mb-4 text-ink">{c.title}</h3>
              <ul className="space-y-2.5">
                {c.links.map((l) => (
                  <li key={l.label}>
                    <Link
                      href={l.href}
                      className="text-[14px] text-muted transition-colors hover:text-blue"
                    >
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="mt-12 flex flex-col gap-3 border-t border-line pt-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-[13px] text-muted">
            © {new Date().getFullYear()} Resumify. Built for everyone — no subscriptions.
          </p>
          <p className="eyebrow">A4 · 210 × 297 MM · SET IN INTER TIGHT &amp; INSTRUMENT SERIF</p>
        </div>
      </div>
    </footer>
  );
}
