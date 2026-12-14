"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useRef,
  useState,
} from "react";
import { emptyResume, sampleResume } from "./sample";
import type { Resume, SectionId } from "./types";

const KEY = "resumify.v1";

type Action =
  | { type: "hydrate"; resumes: Resume[]; activeId: string | null }
  | { type: "create"; resume: Resume; activate?: boolean }
  | { type: "patch"; id: string; patch: Partial<Resume> }
  | { type: "remove"; id: string }
  | { type: "duplicate"; id: string }
  | { type: "setActive"; id: string | null }
  | { type: "importMany"; resumes: Resume[] };

interface State {
  resumes: Resume[];
  activeId: string | null;
  hydrated: boolean;
}

const initialState: State = { resumes: [], activeId: null, hydrated: false };

function normalize(raw: unknown): Resume | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Partial<Resume>;
  if (!r.personal || typeof r.personal !== "object") return null;
  const base = emptyResume(typeof r.name === "string" ? r.name : "Imported Resume");
  return {
    ...base,
    ...r,
    id: typeof r.id === "string" ? r.id : base.id,
    personal: { ...base.personal, ...r.personal },
    customization: { ...base.customization, ...(r.customization ?? {}) },
    experience: Array.isArray(r.experience) ? r.experience : [],
    education: Array.isArray(r.education) ? r.education : [],
    skills: Array.isArray(r.skills) ? r.skills : [],
    projects: Array.isArray(r.projects) ? r.projects : [],
    certifications: Array.isArray(r.certifications) ? r.certifications : [],
    languages: Array.isArray(r.languages) ? r.languages : [],
    achievements: Array.isArray(r.achievements) ? r.achievements : [],
    volunteer: Array.isArray(r.volunteer) ? r.volunteer : [],
    references: Array.isArray(r.references) ? r.references : [],
    summary: typeof r.summary === "string" ? r.summary : "",
    updatedAt: typeof r.updatedAt === "number" ? r.updatedAt : Date.now(),
  };
}

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case "hydrate":
      return { resumes: action.resumes, activeId: action.activeId, hydrated: true };
    case "create":
      return {
        ...state,
        resumes: [action.resume, ...state.resumes],
        activeId: action.activate === false ? state.activeId : action.resume.id,
      };
    case "patch": {
      const resumes = state.resumes.map((r) =>
        r.id === action.id ? { ...r, ...action.patch, updatedAt: Date.now() } : r,
      );
      return { ...state, resumes };
    }
    case "remove": {
      const resumes = state.resumes.filter((r) => r.id !== action.id);
      return {
        ...state,
        resumes,
        activeId: state.activeId === action.id ? resumes[0]?.id ?? null : state.activeId,
      };
    }
    case "duplicate": {
      const src = state.resumes.find((r) => r.id === action.id);
      if (!src) return state;
      const copy: Resume = {
        ...structuredClone(src),
        id: `resume_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`,
        name: `${src.name} (copy)`,
        createdAt: Date.now(),
        updatedAt: Date.now(),
      };
      return { ...state, resumes: [copy, ...state.resumes], activeId: copy.id };
    }
    case "setActive":
      return { ...state, activeId: action.id };
    case "importMany": {
      const existing = new Set(state.resumes.map((r) => r.id));
      const fresh = action.resumes.filter((r) => !existing.has(r.id));
      return { ...state, resumes: [...fresh, ...state.resumes] };
    }
    default:
      return state;
  }
}

export type SaveStatus = "idle" | "saving" | "saved" | "error";

export interface AuthUser {
  id: string;
  email: string;
}

const JSON_HEADERS = { "Content-Type": "application/json" };

interface Store {
  resumes: Resume[];
  activeId: string | null;
  active: Resume | null;
  hydrated: boolean;
  status: SaveStatus;
  /** Signed-in account, or null when using the app locally. */
  user: AuthUser | null;
  /** True once we know whether the visitor is signed in. */
  authReady: boolean;
  /** Re-check the session and pull the account's resumes (call after login/signup). */
  refreshAuth: () => Promise<void>;
  signOut: () => Promise<void>;
  createResume: (name?: string, templateId?: string) => Resume;
  updateResume: (id: string, patch: Partial<Resume>) => void;
  deleteResume: (id: string) => void;
  duplicateResume: (id: string) => void;
  setActive: (id: string | null) => void;
  importResumes: (resumes: Resume[]) => number;
}

const Ctx = createContext<Store | null>(null);

export function ResumeProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(reducer, initialState);
  const [status, setStatus] = useState<SaveStatus>("idle");
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const writes = useRef<Promise<unknown>>(Promise.resolve());
  const [user, setUser] = useState<AuthUser | null>(null);
  const [authReady, setAuthReady] = useState(false);
  // "loading" blocks saving so we never overwrite the account with local data.
  const [cloud, setCloud] = useState<"off" | "loading" | "ready">("off");

  const refreshAuth = useCallback(async () => {
    try {
      const me = (await fetch("/api/auth/me").then((r) => r.json())) as { user: AuthUser | null };
      if (!me.user) {
        setUser(null);
        setCloud("off");
        return;
      }
      setUser(me.user);
      setCloud("loading");
      const res = await fetch("/api/resumes");
      if (!res.ok) throw new Error("load failed");
      const body = (await res.json()) as { resumes?: unknown[] };
      const list = (Array.isArray(body.resumes) ? body.resumes : [])
        .map(normalize)
        .filter(Boolean) as Resume[];
      // Empty account: keep what is on screen; the save effect uploads it.
      if (list.length) dispatch({ type: "hydrate", resumes: list, activeId: list[0].id });
      setCloud("ready");
    } catch {
      setCloud("off"); // fall back to local storage
    } finally {
      setAuthReady(true);
    }
  }, []);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as { resumes?: unknown[]; activeId?: string | null };
        const resumes = (Array.isArray(parsed.resumes) ? parsed.resumes : [])
          .map(normalize)
          .filter(Boolean) as Resume[];
        dispatch({ type: "hydrate", resumes, activeId: parsed.activeId ?? resumes[0]?.id ?? null });
      } else {
        const first = sampleResume();
        dispatch({ type: "hydrate", resumes: [first], activeId: first.id });
      }
    } catch {
      /* corrupted storage — start clean */
      const first = sampleResume();
      dispatch({ type: "hydrate", resumes: [first], activeId: first.id });
    }
    queueMicrotask(() => void refreshAuth());
  }, [refreshAuth]);

  useEffect(() => {
    if (!state.hydrated) return;
    if (user && cloud === "loading") return; // wait for the account's data
    queueMicrotask(() => setStatus("saving"));
    if (timer.current) clearTimeout(timer.current);
    const toCloud = !!user && cloud === "ready";
    timer.current = setTimeout(
      () => {
        if (toCloud) {
          const body = JSON.stringify({ resumes: state.resumes });
          // Chain writes so an older save can never land after a newer one.
          writes.current = writes.current.then(() =>
            fetch("/api/resumes", { method: "PUT", headers: JSON_HEADERS, body })
              .then((r) => setStatus(r.ok ? "saved" : "error"))
              .catch(() => setStatus("error")),
          );
          return;
        }
        try {
          localStorage.setItem(
            KEY,
            JSON.stringify({ resumes: state.resumes, activeId: state.activeId, v: 1 }),
          );
          setStatus("saved");
        } catch {
          setStatus("error");
        }
      },
      toCloud ? 800 : 450,
    );
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, [state.resumes, state.activeId, state.hydrated, user, cloud]);

  const signOut = useCallback(async () => {
    await writes.current; // let any pending save finish first
    await fetch("/api/auth/logout", { method: "POST", headers: JSON_HEADERS, body: "{}" }).catch(
      () => {},
    );
    try {
      localStorage.removeItem(KEY); // don't leave the account's data on a shared device
    } catch {
      /* ignore */
    }
    setUser(null);
    setCloud("off");
    const first = sampleResume();
    dispatch({ type: "hydrate", resumes: [first], activeId: first.id });
  }, []);

  const createResume = useCallback((name?: string, templateId?: string) => {
    const r = emptyResume(name || "Untitled Resume", templateId || "modern");
    dispatch({ type: "create", resume: r });
    return r;
  }, []);

  const updateResume = useCallback((id: string, patch: Partial<Resume>) => {
    dispatch({ type: "patch", id, patch });
  }, []);

  const active = useMemo(
    () => state.resumes.find((r) => r.id === state.activeId) ?? null,
    [state.resumes, state.activeId],
  );

  const value: Store = {
    resumes: state.resumes,
    activeId: state.activeId,
    active,
    hydrated: state.hydrated,
    status,
    user,
    authReady,
    refreshAuth,
    signOut,
    createResume,
    updateResume,
    deleteResume: (id) => dispatch({ type: "remove", id }),
    duplicateResume: (id) => dispatch({ type: "duplicate", id }),
    setActive: (id) => dispatch({ type: "setActive", id }),
    importResumes: (list) => {
      const valid = list.map(normalize).filter(Boolean) as Resume[];
      dispatch({ type: "importMany", resumes: valid });
      return valid.length;
    },
  };

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useResumes(): Store {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useResumes must be used inside ResumeProvider");
  return ctx;
}

export function useSectionOps<T extends { id: string }>(
  list: T[],
  onChange: (next: T[]) => void,
) {
  const add = useCallback(
    (item: T) => onChange([...list, item]),
    [list, onChange],
  );
  const update = useCallback(
    (id: string, patch: Partial<T>) =>
      onChange(list.map((it) => (it.id === id ? { ...it, ...patch } : it))),
    [list, onChange],
  );
  const remove = useCallback(
    (id: string) => onChange(list.filter((it) => it.id !== id)),
    [list, onChange],
  );
  const move = useCallback(
    (id: string, dir: -1 | 1) => {
      const idx = list.findIndex((it) => it.id === id);
      const next = idx + dir;
      if (idx < 0 || next < 0 || next >= list.length) return;
      const copy = [...list];
      [copy[idx], copy[next]] = [copy[next], copy[idx]];
      onChange(copy);
    },
    [list, onChange],
  );
  return { add, update, remove, move };
}

export function useSectionOrder(
  order: SectionId[],
  onChange: (next: SectionId[]) => void,
) {
  const move = (id: SectionId, dir: -1 | 1) => {
    const idx = order.indexOf(id);
    const next = idx + dir;
    if (idx < 0 || next < 0 || next >= order.length) return;
    const copy = [...order];
    [copy[idx], copy[next]] = [copy[next], copy[idx]];
    onChange(copy);
  };
  return { move };
}
