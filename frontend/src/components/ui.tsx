import { Component, useEffect, useRef, useState, type ReactNode } from "react";

/* ------------------------------------------------------------------ */
/* Panels                                                              */
/* ------------------------------------------------------------------ */

export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`surface rounded-md p-5 ${className}`}>{children}</div>;
}

export function CardTitle({ title, subtitle, action }: { title: string; subtitle?: string; action?: ReactNode }) {
  return (
    <div className="mb-4 flex items-baseline justify-between gap-3">
      <div className="min-w-0">
        <h3 className="text-[13px] font-semibold text-ink">{title}</h3>
        {subtitle && <p className="mt-0.5 text-xs text-muted">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

export type StatTone = "indigo" | "cyan" | "emerald" | "amber" | "rose" | "slate";

const STAT_TONES: Record<StatTone, string> = {
  indigo: "bg-[#f1efe9] text-[#1c1b18]",
  cyan: "bg-[#ecfeff] text-[#0e7490]",
  emerald: "bg-[#ecfdf5] text-[#047857]",
  amber: "bg-[#fffbeb] text-[#b45309]",
  rose: "bg-[#fff1f2] text-[#be123c]",
  slate: "bg-[#f1efe9] text-[#3d3b35]",
};

export function StatIcon({ name }: { name: string }) {
  const paths: Record<string, ReactNode> = {
    repo: (<><path d="M4 7a2 2 0 0 1 2-2h4l2 2h6a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7z" /></>),
    review: (<><path d="M9 11l3 3 8-8" /><path d="M20 12v6a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h9" /></>),
    finding: (<><path d="M12 3l7 3v5c0 4.5-3 8-7 10-4-2-7-5.5-7-10V6l7-3z" /><path d="M12 8v4M12 15.5h.01" /></>),
    feedback: (<><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" /></>),
    bolt: (<><path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" /></>),
  };
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"
      className="h-5 w-5" aria-hidden="true">{paths[name] ?? paths.bolt}</svg>
  );
}

/**
 * A single metric. `icon` and `tone` are accepted for API compatibility but
 * intentionally not rendered: decorative icon tiles add noise, not information.
 */
export function Stat({ label, value, sub }: {
  label: string; value: string | number; sub?: string; icon?: string; tone?: StatTone;
}) {
  return (
    <Card>
      <div className="eyebrow">{label}</div>
      <div className="tnum mt-2 font-mono text-[28px] font-medium leading-none tracking-tight text-ink">{value}</div>
      {sub && <div className="mt-2 text-xs text-muted">{sub}</div>}
    </Card>
  );
}

/** A row of metrics separated by hairlines — denser and calmer than a grid of cards. */
export function MetricStrip({ items }: { items: { label: string; value: string | number; sub?: string; tone?: "bad" | "good" }[] }) {
  return (
    <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-md border border-line bg-line lg:auto-cols-fr lg:grid-flow-col lg:grid-cols-none">
      {items.map((m) => (
        <div key={m.label} className="bg-white px-5 py-4">
          <dt className="eyebrow">{m.label}</dt>
          <dd className={`tnum mt-1.5 font-mono text-2xl font-medium leading-none ${m.tone === "bad" ? "text-[#b42318]" : "text-ink"}`}>{m.value}</dd>
          {m.sub && <dd className="mt-1.5 text-xs text-muted">{m.sub}</dd>}
        </div>
      ))}
    </dl>
  );
}

/** Status colours for severity — always paired with a text label. */
export const SEV_COLORS: Record<string, string> = {
  critical: "#b42318", high: "#d4622a", medium: "#c99a12", low: "#a8a59c",
};

const SEV: Record<string, string> = {
  critical: "text-[#b42318]",
  high: "text-[#b5501d]",
  medium: "text-[#8a6a07]",
  low: "text-muted",
};

/** Severity as a square marker + mono label: reads like a log level, not a sticker. */
export function SeverityBadge({ severity }: { severity: string }) {
  return (
    <span className={`inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-wide ${SEV[severity] || SEV.low}`}>
      <span className="h-2 w-2 rounded-[2px]" style={{ backgroundColor: SEV_COLORS[severity] ?? SEV_COLORS.low }} aria-hidden="true" />
      {severity}
    </span>
  );
}

export function Skeleton({ className = "h-24" }: { className?: string }) {
  return <div className={`animate-pulse rounded-md bg-line ${className}`} aria-hidden="true" />;
}

export function EmptyState({ title, body, action }: { title: string; body: string; action?: ReactNode }) {
  return (
    <div className="rounded-md border border-dashed border-line-strong px-6 py-10 text-center">
      <div className="text-sm font-semibold text-ink">{title}</div>
      <p className="mx-auto mt-1 max-w-md text-sm text-muted">{body}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Buttons, fields, inputs                                             */
/* ------------------------------------------------------------------ */

export function Btn({ children, onClick, variant = "primary", disabled, type = "button", className = "" }: {
  children: ReactNode; onClick?: () => void; variant?: "primary" | "ghost" | "danger" | "outline";
  disabled?: boolean; type?: "button" | "submit"; className?: string;
}) {
  const styles = {
    primary: "border border-ink bg-ink text-white hover:bg-[#3a3833]",
    ghost: "border border-transparent text-ink-soft hover:bg-wash hover:text-ink",
    danger: "border border-[#b42318] bg-[#b42318] text-white hover:bg-[#912018]",
    outline: "border border-line-strong bg-white text-ink hover:bg-wash",
  }[variant];
  return (
    <button type={type} disabled={disabled} onClick={onClick}
      className={`inline-flex h-8 items-center justify-center gap-2 rounded-[5px] px-3 text-[13px] font-medium disabled:cursor-not-allowed disabled:opacity-50 ${styles} ${className}`}>
      {children}
    </button>
  );
}

export function Field({ label, children }: { label: string; children: ReactNode }) {
  return <label className="block text-sm"><span className="text-[13px] font-medium text-ink-soft">{label}</span><div className="mt-1">{children}</div></label>;
}

export const inputCls = "w-full rounded-[5px] border border-line-strong bg-white px-3 py-[7px] text-sm text-ink placeholder:text-faint focus:outline-none focus:border-ink focus:ring-1 focus:ring-ink disabled:opacity-50";

/** Native <select> styling — identical to inputCls. */
export const selectCls = inputCls;

/* ------------------------------------------------------------------ */
/* Badge, spinner, alert                                               */
/* ------------------------------------------------------------------ */

export type BadgeTone = "slate" | "violet" | "cyan" | "emerald" | "amber" | "red";

// Only states that mean something get colour; decorative tones collapse to neutral.
const BADGE_TONES: Record<BadgeTone, string> = {
  slate: "border-line bg-wash text-ink-soft",
  violet: "border-line bg-wash text-ink-soft",
  cyan: "border-line bg-wash text-ink-soft",
  emerald: "border-[#c5dfcf] bg-[#eef6f1] text-[#1d6b40]",
  amber: "border-[#ecd9a4] bg-[#fbf5e4] text-[#7a5a05]",
  red: "border-[#efc6c1] bg-[#fbefed] text-[#a3231a]",
};

export function Badge({ children, tone = "slate", className = "" }: { children: ReactNode; tone?: BadgeTone; className?: string }) {
  return <span className={`inline-flex items-center gap-1 rounded-[4px] border px-1.5 py-px text-[11.5px] font-medium ${BADGE_TONES[tone]} ${className}`}>{children}</span>;
}

export function Spinner({ className = "h-4 w-4" }: { className?: string }) {
  return <span role="status" aria-label="Loading" className={`inline-block animate-spin rounded-full border-2 border-line border-t-ink ${className}`} />;
}

const ALERT_TONES = {
  error: "border-[#fecdca] bg-[#fef3f2] text-[#b42318]",
  success: "border-[#a6f4c5] bg-[#ecfdf3] text-[#067647]",
  info: "border-[#b2ddff] bg-[#eff8ff] text-[#2459a8]",
  warning: "border-[#fedf89] bg-[#fffaeb] text-[#b54708]",
} as const;

export function Alert({ tone, children }: { tone: "error" | "success" | "info" | "warning"; children: ReactNode }) {
  return (
    <div role={tone === "error" ? "alert" : "status"} className={`rounded-[5px] border px-4 py-3 text-sm ${ALERT_TONES[tone]}`}>
      {children}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Modal / ConfirmDialog                                               */
/* ------------------------------------------------------------------ */

export function Modal({ open, onClose, title, children, footer }: {
  open: boolean; onClose: () => void; title: string; children: ReactNode; footer?: ReactNode;
}) {
  const panelRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    document.addEventListener("keydown", onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    panelRef.current?.focus();
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-ink/40" onClick={onClose} aria-hidden="true" />
      <div ref={panelRef} role="dialog" aria-modal="true" aria-label={title} tabIndex={-1}
        className="relative w-full max-w-lg rounded-md border border-line-strong bg-white p-6 shadow-[0_12px_32px_-12px_rgba(28,27,24,0.35)] focus:outline-none">
        <div className="flex items-start justify-between gap-4">
          <h2 className="text-lg font-semibold text-[#1c1b18]">{title}</h2>
          <button type="button" onClick={onClose} aria-label="Close dialog"
            className="rounded-md px-2 py-1 text-lg leading-none text-[#6b6860] hover:bg-[#f1efe9] hover:text-[#1c1b18]">&times;</button>
        </div>
        <div className="mt-3 text-sm text-[#3d3b35]">{children}</div>
        {footer && <div className="mt-5 flex justify-end gap-2">{footer}</div>}
      </div>
    </div>
  );
}

export function ConfirmDialog({ open, onConfirm, onCancel, title, body, confirmLabel = "Confirm", danger }: {
  open: boolean; onConfirm: () => void; onCancel: () => void; title: string; body: string;
  confirmLabel?: string; danger?: boolean;
}) {
  return (
    <Modal open={open} onClose={onCancel} title={title}
      footer={
        <>
          <Btn variant="ghost" onClick={onCancel}>Cancel</Btn>
          <Btn variant={danger ? "danger" : "primary"} onClick={onConfirm}>{confirmLabel}</Btn>
        </>
      }>
      <p>{body}</p>
    </Modal>
  );
}

/* ------------------------------------------------------------------ */
/* Tabs, pagination, search                                            */
/* ------------------------------------------------------------------ */

export function Tabs({ tabs, active, onChange }: {
  tabs: { id: string; label: string }[]; active: string; onChange: (id: string) => void;
}) {
  return (
    <div role="tablist" aria-label="Sections" className="flex gap-4 overflow-x-auto border-b border-line">
      {tabs.map((t) => (
        <button key={t.id} type="button" role="tab" aria-selected={active === t.id} onClick={() => onChange(t.id)}
          className={`-mb-px whitespace-nowrap border-b-2 px-0.5 py-2.5 text-[13px] font-medium ${
            active === t.id ? "border-ink text-ink" : "border-transparent text-muted hover:text-ink"
          }`}>
          {t.label}
        </button>
      ))}
    </div>
  );
}

export function Pagination({ page, pageCount, onChange }: { page: number; pageCount: number; onChange: (page: number) => void }) {
  if (pageCount <= 1) return null;
  return (
    <nav aria-label="Pagination" className="flex items-center justify-between gap-3 text-sm">
      <Btn variant="outline" disabled={page <= 1} onClick={() => onChange(page - 1)}>Prev</Btn>
      <span className="text-[#6b6860]" aria-live="polite">Page {page} of {pageCount}</span>
      <Btn variant="outline" disabled={page >= pageCount} onClick={() => onChange(page + 1)}>Next</Btn>
    </nav>
  );
}

export function SearchInput({ value, onChange, placeholder = "Search…", onSubmit }: {
  value: string; onChange: (value: string) => void; placeholder?: string; onSubmit?: () => void;
}) {
  return (
    <form role="search" onSubmit={(e) => { e.preventDefault(); onSubmit?.(); }} className="relative w-full">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"
        className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9a978e]" aria-hidden="true">
        <circle cx="11" cy="11" r="7" /><path d="M21 21l-4.3-4.3" />
      </svg>
      <input type="text" value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder}
        aria-label={placeholder} className={`${inputCls} pl-9 pr-9`} />
      {value && (
        <button type="button" onClick={() => onChange("")} aria-label="Clear search"
          className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md px-1.5 py-0.5 text-[#6b6860] hover:bg-[#f1efe9] hover:text-[#1c1b18]">&times;</button>
      )}
    </form>
  );
}

/* ------------------------------------------------------------------ */
/* DataTable                                                           */
/* ------------------------------------------------------------------ */

export type DataTableColumn = { key: string; label: string; sortable?: boolean };

export function DataTable({ columns, rows, sortKey, sortDir = "asc", onSort, renderCell, empty }: {
  columns: DataTableColumn[]; rows: any[]; sortKey?: string; sortDir?: "asc" | "desc";
  onSort?: (key: string) => void; renderCell?: (row: any, col: DataTableColumn) => ReactNode; empty?: ReactNode;
}) {
  return (
    <div className="surface overflow-x-auto rounded-md">
      <table className="w-full min-w-[560px] border-collapse text-sm">
        <thead className="sticky top-0 bg-wash">
          <tr className="border-b border-line text-left">
            {columns.map((col) => (
              <th key={col.key} scope="col"
                aria-sort={col.sortable && sortKey === col.key ? (sortDir === "asc" ? "ascending" : "descending") : undefined}
                className="eyebrow px-4 py-2.5">
                {col.sortable && onSort ? (
                  <button type="button" onClick={() => onSort(col.key)}
                    className="inline-flex items-center gap-1 uppercase hover:text-ink">
                    {col.label}
                    <span aria-hidden="true" className={`text-[9px] ${sortKey === col.key ? "text-ink" : "text-faint"}`}>{sortKey === col.key ? (sortDir === "asc" ? "↑" : "↓") : "↕"}</span>
                  </button>
                ) : col.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 ? (
            <tr><td colSpan={columns.length} className="px-4 py-8 text-center text-[#6b6860]">{empty ?? "No rows to show."}</td></tr>
          ) : rows.map((row, i) => (
            <tr key={row.id ?? i} className="border-b border-line last:border-0 hover:bg-[#faf9f6]">
              {columns.map((col) => (
                <td key={col.key} className="px-4 py-3 text-[#3d3b35]">
                  {renderCell ? renderCell(row, col) : String(row[col.key] ?? "—")}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Charts (pure SVG, no dependencies)                                  */
/* ------------------------------------------------------------------ */

/** Horizontal bars as HTML: crisp at any width, hover shows the exact value. */
export function BarChart({ data, color = "#3d3b35" }: { data: { label: string; value: number; color?: string }[]; height?: number; color?: string }) {
  const max = Math.max(...data.map((d) => d.value), 1);
  const total = data.reduce((s, d) => s + d.value, 0) || 1;
  if (data.length === 0) return <p className="text-sm text-[#6b6860]">No data yet.</p>;
  return (
    <ul className="space-y-3" aria-label={`Bar chart: ${data.map((d) => `${d.label} ${d.value}`).join(", ")}`}>
      {data.map((d) => (
        <li key={d.label} className="group" title={`${d.label}: ${d.value} (${Math.round((d.value / total) * 100)}%)`}>
          <div className="mb-1 flex items-center justify-between gap-2 text-xs">
            <span className="truncate font-medium capitalize text-[#3d3b35]">{d.label}</span>
            <span className="tabular-nums text-[#6b6860]">
              <span className="font-semibold text-[#1c1b18]">{d.value}</span>
              <span className="ml-1.5">{Math.round((d.value / total) * 100)}%</span>
            </span>
          </div>
          <div className="h-1.5 overflow-hidden rounded-[1px] bg-wash">
            <div className="h-full rounded-[1px] transition-[width,opacity] duration-500 group-hover:opacity-80"
              style={{ width: `${Math.max(3, (d.value / max) * 100)}%`, backgroundColor: d.color ?? color }} />
          </div>
        </li>
      ))}
    </ul>
  );
}

export function DonutChart({ data, size = 168, centerLabel = "total" }: {
  data: { label: string; value: number; color: string }[]; size?: number; centerLabel?: string;
}) {
  const [hover, setHover] = useState<string | null>(null);
  const total = data.reduce((s, d) => s + d.value, 0);
  const summary = data.map((d) => `${d.label} ${d.value}`).join(", ") || "No data";
  const r = 70;
  const c = 2 * Math.PI * r;
  const gap = data.filter((d) => d.value > 0).length > 1 ? 3 : 0;
  const active = data.find((d) => d.label === hover);
  let offset = 0;
  return (
    <div className="flex flex-wrap items-center gap-8">
      <svg role="img" aria-label={`Donut chart, total ${total}: ${summary}`} width={size} height={size} viewBox="0 0 180 180" className="shrink-0">
        <circle cx="90" cy="90" r={r} fill="none" stroke="#f1efe9" strokeWidth="18" />
        {total > 0 && data.map((d) => {
          const len = (d.value / total) * c;
          const dashoffset = -offset;
          offset += len;
          const dim = hover && hover !== d.label;
          return (
            <circle key={d.label} cx="90" cy="90" r={r} fill="none" stroke={d.color}
              strokeWidth={hover === d.label ? 22 : 18} strokeLinecap="butt" opacity={dim ? 0.35 : 1}
              strokeDasharray={`${Math.max(0, len - gap)} ${c - Math.max(0, len - gap)}`} strokeDashoffset={dashoffset}
              transform="rotate(-90 90 90)" className="cursor-pointer transition-all duration-200"
              onMouseEnter={() => setHover(d.label)} onMouseLeave={() => setHover(null)}>
              <title>{`${d.label}: ${d.value}`}</title>
            </circle>
          );
        })}
        <text x="90" y="88" textAnchor="middle" fill="#1c1b18" fontSize="30" fontWeight="600">{active ? active.value : total}</text>
        <text x="90" y="110" textAnchor="middle" fill="#6b6860" fontSize="12" style={{ textTransform: "capitalize" }}>{active ? active.label : centerLabel}</text>
      </svg>
      <ul className="min-w-[140px] flex-1 space-y-2 text-sm">
        {data.map((d) => (
          <li key={d.label} onMouseEnter={() => setHover(d.label)} onMouseLeave={() => setHover(null)}
            className={`flex items-center gap-2.5 rounded-md px-2 py-1 ${hover === d.label ? "bg-[#f7f6f2]" : ""}`}>
            <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: d.color }} aria-hidden="true" />
            <span className="flex-1 capitalize text-[#3d3b35]">{d.label}</span>
            <span className="font-semibold tabular-nums text-[#1c1b18]">{d.value}</span>
            <span className="w-10 text-right text-xs tabular-nums text-[#9a978e]">{total ? Math.round((d.value / total) * 100) : 0}%</span>
          </li>
        ))}
        {data.length === 0 && <li className="text-[#6b6860]">No data yet.</li>}
      </ul>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Switch, copy, avatar, dropdown, page header                        */
/* ------------------------------------------------------------------ */

export function Switch({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label?: string }) {
  return (
    <button type="button" role="switch" aria-checked={checked} aria-label={label ?? "Toggle"}
      onClick={() => onChange(!checked)} className="inline-flex items-center gap-2">
      <span className={`relative inline-flex h-6 w-10 shrink-0 items-center rounded-full ${checked ? "bg-ink" : "bg-line-strong"}`}>
        <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${checked ? "translate-x-5" : "translate-x-1"}`} />
      </span>
      {label && <span className="text-sm text-[#3d3b35]">{label}</span>}
    </button>
  );
}

export function CopyButton({ text, label = "Copy" }: { text: string; label?: string }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1500);
  };
  return (
    <button type="button" onClick={copy} aria-live="polite"
      className="rounded-md border border-[#d6d3ca] px-2.5 py-1 text-xs font-medium text-[#3d3b35] hover:bg-[#f1efe9] hover:text-[#1c1b18]">
      {copied ? "Copied" : label}
    </button>
  );
}

export function Avatar({ name, className = "h-9 w-9 text-xs" }: { name: string; className?: string }) {
  const initials = name
    .split(/[\s@._-]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join("") || "?";
  return (
    <span aria-hidden="true"
      className={`inline-flex shrink-0 items-center justify-center rounded-full border border-line-strong bg-wash font-mono font-medium text-ink-soft ${className}`}>
      {initials}
    </span>
  );
}

export function Dropdown({ trigger, children, align = "right" }: {
  trigger: ReactNode; children: ReactNode; align?: "left" | "right";
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open ]);
  return (
    <div ref={ref} className="relative">
      <div onClick={() => setOpen((o) => !o)}>{trigger}</div>
      {open && (
        <div role="menu" className={`absolute z-50 mt-1.5 w-56 rounded-md border border-line-strong bg-white p-1 shadow-[0_8px_24px_-10px_rgba(28,27,24,0.3)] ${align === "right" ? "right-0" : "left-0"}`}>
          {children}
        </div>
      )}
    </div>
  );
}

export function PageHeader({ title, subtitle, actions }: { title: string; subtitle?: string; actions?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 className="text-xl font-semibold tracking-[-0.01em] text-ink">{title}</h1>
        {subtitle && <p className="mt-1 max-w-2xl text-sm text-muted">{subtitle}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Error boundary — one page's render error must never blank the app   */
/* ------------------------------------------------------------------ */

export class ErrorBoundary extends Component<
  { children: ReactNode; onReset?: () => void },
  { hasError: boolean; message: string }
> {
  state = { hasError: false, message: "" };
  static getDerivedStateFromError(err: Error) {
    return { hasError: true, message: err?.message || "Unknown error" };
  }
  componentDidCatch(err: Error) {
    console.error("CodeSentry page error:", err);
  }
  render() {
    if (!this.state.hasError) return this.props.children;
    return (
      <Card className="py-10 text-center">
        <div className="text-lg font-semibold text-[#1c1b18]">This page hit a problem</div>
        <p className="mx-auto mt-2 max-w-md text-sm text-[#6b6860]">
          {this.state.message} — the rest of the app is still fine. Try again, or go back to the Overview.
        </p>
        <div className="mt-4 flex justify-center gap-2">
          <Btn onClick={() => this.setState({ hasError: false, message: "" })}>Try again</Btn>
          {this.props.onReset && (
            <Btn variant="outline" onClick={() => { this.setState({ hasError: false, message: "" }); this.props.onReset?.(); }}>
              Back to Overview
            </Btn>
          )}
        </div>
      </Card>
    );
  }
}
