"use client";

import type { ReactNode } from "react";
import { ChevronDown, ChevronUp, Plus, Trash2 } from "lucide-react";

export function Field({
  label,
  hint,
  children,
  className = "",
}: {
  label: string;
  hint?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <label className={`block ${className}`}>
      <span className="label">{label}</span>
      {children}
      {hint && <span className="mt-1.5 block text-[12px] text-muted">{hint}</span>}
    </label>
  );
}

export function TextInput({
  value,
  onChange,
  placeholder,
  type = "text",
  invalid,
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  type?: string;
  invalid?: boolean;
}) {
  return (
    <input
      type={type}
      className="field"
      value={value}
      placeholder={placeholder}
      aria-invalid={invalid || undefined}
      style={invalid ? { borderColor: "#dc2626" } : undefined}
      onChange={(e) => onChange(e.target.value)}
    />
  );
}

export function AreaInput({
  value,
  onChange,
  placeholder,
  rows = 5,
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  rows?: number;
}) {
  return (
    <textarea
      className="field"
      rows={rows}
      value={value}
      placeholder={placeholder}
      onChange={(e) => onChange(e.target.value)}
    />
  );
}

export function SelectInput({
  value,
  onChange,
  options,
}: {
  value: string;
  onChange: (v: string) => void;
  options: { value: string; label: string }[];
}) {
  return (
    <div className="relative">
      <select
        className="field appearance-none pr-9"
        value={value}
        onChange={(e) => onChange(e.target.value)}
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      <ChevronDown
        size={15}
        className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-muted"
      />
    </div>
  );
}

export function Row({ children, cols = 2 }: { children: ReactNode; cols?: 2 | 3 }) {
  return (
    <div className={`grid gap-3 ${cols === 3 ? "sm:grid-cols-3" : "sm:grid-cols-2"}`}>
      {children}
    </div>
  );
}

export function ItemCard({
  index,
  title,
  onRemove,
  onMove,
  canUp,
  canDown,
  children,
}: {
  index: number;
  title: string;
  onRemove: () => void;
  onMove: (dir: -1 | 1) => void;
  canUp: boolean;
  canDown: boolean;
  children: ReactNode;
}) {
  return (
    <div className="rounded-xl border border-line bg-white p-4 transition-shadow hover:shadow-[0_10px_24px_-18px_rgba(23,23,23,0.5)]">
      <div className="mb-3.5 flex items-center justify-between gap-3 border-b border-line pb-3">
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="eyebrow tnum shrink-0 text-reg">
            {String(index + 1).padStart(2, "0")}
          </span>
          <span className="truncate text-[13.5px] font-semibold">{title}</span>
        </div>
        <div className="flex shrink-0 items-center gap-1">
          <IconBtn label="Move up" disabled={!canUp} onClick={() => onMove(-1)}>
            <ChevronUp size={14} />
          </IconBtn>
          <IconBtn label="Move down" disabled={!canDown} onClick={() => onMove(1)}>
            <ChevronDown size={14} />
          </IconBtn>
          <IconBtn label="Delete" danger onClick={onRemove}>
            <Trash2 size={14} />
          </IconBtn>
        </div>
      </div>
      <div className="space-y-3">{children}</div>
    </div>
  );
}

export function IconBtn({
  children,
  onClick,
  label,
  disabled,
  danger,
}: {
  children: ReactNode;
  onClick: () => void;
  label: string;
  disabled?: boolean;
  danger?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      disabled={disabled}
      className={`grid h-7 w-7 place-items-center rounded-md border border-line bg-white transition-colors disabled:cursor-not-allowed disabled:opacity-35 ${
        danger
          ? "text-muted hover:border-reg hover:text-reg"
          : "text-muted hover:border-ink hover:text-ink"
      }`}
    >
      {children}
    </button>
  );
}

export function AddBtn({ onClick, label }: { onClick: () => void; label: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-line bg-white/60 py-3.5 text-[13.5px] font-semibold text-muted transition-colors hover:border-blue hover:bg-blue-soft hover:text-blue"
    >
      <Plus size={15} strokeWidth={2.6} />
      {label}
    </button>
  );
}

export function EmptyHint({ text }: { text: string }) {
  return (
    <div className="rounded-xl border border-dashed border-line bg-white/50 px-5 py-7 text-center">
      <p className="text-[13.5px] leading-relaxed text-muted">{text}</p>
    </div>
  );
}

export function FormHead({
  index,
  title,
  desc,
}: {
  index: string;
  title: string;
  desc: string;
}) {
  return (
    <div className="mb-6 border-b border-line pb-5">
      <p className="eyebrow mb-2.5">
        <span className="text-reg">{index}</span>
        <span className="mx-2.5 h-px w-6 bg-line align-middle" />
        Editing section
      </p>
      <h2 className="text-[22px] font-semibold tracking-[-0.02em]">{title}</h2>
      <p className="mt-1.5 max-w-[62ch] text-[14px] leading-relaxed text-muted">{desc}</p>
    </div>
  );
}
