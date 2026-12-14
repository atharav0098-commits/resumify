"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Footer, Navbar } from "@/components/site";
import { useResumes } from "@/lib/store";

type Mode = "login" | "signup";

export default function LoginPage() {
  const router = useRouter();
  const { refreshAuth } = useResumes();
  const [mode, setMode] = useState<Mode>("signup");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const res = await fetch(`/api/auth/${mode}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setError(data.error ?? "Something went wrong. Please try again.");
        return;
      }
      await refreshAuth();
      router.push("/dashboard");
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  const isSignup = mode === "signup";

  return (
    <div className="min-h-screen bg-desk">
      <Navbar />
      <main className="mx-auto max-w-[440px] px-5 pb-24 pt-32 sm:pt-36">
        <p className="eyebrow mb-3">{isSignup ? "Create your account" : "Welcome back"}</p>
        <h1 className="font-display text-[40px] leading-[1.05] text-ink">
          {isSignup ? "Save your resumes " : "Log in to "}
          <em className="text-blue">{isSignup ? "anywhere." : "Resumify."}</em>
        </h1>
        <p className="mt-3 text-[14px] text-muted">
          An account is optional. It lets you open your resumes on any device. Your resumes on this
          device are uploaded to your account when you sign up.
        </p>

        <form onSubmit={submit} className="mt-8 space-y-4 rounded-2xl border border-line bg-white p-6">
          <div>
            <label htmlFor="email" className="label">
              Email
            </label>
            <input
              id="email"
              type="email"
              required
              autoComplete="email"
              className="field"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
            />
          </div>
          <div>
            <label htmlFor="password" className="label">
              Password
            </label>
            <input
              id="password"
              type="password"
              required
              minLength={isSignup ? 8 : undefined}
              autoComplete={isSignup ? "new-password" : "current-password"}
              className="field"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={isSignup ? "At least 8 characters" : "Your password"}
            />
          </div>
          {error && (
            <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-[13px] text-reg">
              {error}
            </p>
          )}
          <button
            type="submit"
            disabled={busy}
            className="w-full rounded-full bg-ink px-4 py-2.5 text-[14px] font-semibold text-white transition-opacity disabled:opacity-60"
          >
            {busy ? "Please wait…" : isSignup ? "Create account" : "Log in"}
          </button>
        </form>

        <p className="mt-5 text-center text-[14px] text-muted">
          {isSignup ? "Already have an account? " : "New here? "}
          <button
            type="button"
            onClick={() => {
              setMode(isSignup ? "login" : "signup");
              setError("");
            }}
            className="font-medium text-blue hover:underline"
          >
            {isSignup ? "Log in" : "Create an account"}
          </button>
        </p>
        <p className="mt-2 text-center text-[13px] text-muted">
          Or just{" "}
          <Link href="/editor" className="font-medium text-ink hover:underline">
            keep using it without an account
          </Link>
          .
        </p>
      </main>
      <Footer />
    </div>
  );
}
