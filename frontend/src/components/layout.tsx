import { useEffect, useState, type ReactNode } from "react";
import { get } from "../api/client";
import { Avatar, Btn, Dropdown, SearchInput } from "./ui";

export const HONEST_LINE = "No auto-merge. No complete-security-coverage claim. Metrics come from persisted data only.";

/** Mark: a watched line of code — brackets around a single point. */
function LogoMark({ className = "h-[22px] w-[22px]" }: { className?: string }) {
  return (
    <span aria-hidden="true" className={`flex shrink-0 items-center justify-center rounded-[5px] bg-ink text-paper ${className}`}>
      <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="square" className="h-3.5 w-3.5">
        <path d="M5 3H3v10h2M11 3h2v10h-2" />
        <circle cx="8" cy="8" r="1.4" fill="currentColor" stroke="none" />
      </svg>
    </span>
  );
}

function Logo({ onClick }: { onClick?: () => void }) {
  const inner = (
    <>
      <LogoMark />
      <span className="text-[15px] font-semibold tracking-[-0.02em] text-ink">codesentry</span>
    </>
  );
  return onClick ? (
    <button type="button" onClick={onClick} className="flex items-center gap-2" aria-label="CodeSentry home">{inner}</button>
  ) : (
    <span className="flex items-center gap-2">{inner}</span>
  );
}

/* ------------------------------------------------------------------ */
/* Toasts (rendered by App.tsx)                                        */
/* ------------------------------------------------------------------ */

export type ToastKind = "success" | "error" | "info";
export type ToastItem = { id: number; message: string; kind: ToastKind };

const TOAST_MARK: Record<ToastKind, string> = {
  success: "bg-[#2f8a57]",
  error: "bg-[#b42318]",
  info: "bg-faint",
};

export function Toasts({ items }: { items: ToastItem[] }) {
  if (items.length === 0) return null;
  return (
    <div className="fixed bottom-4 right-4 z-[60] flex w-[calc(100%-2rem)] max-w-sm flex-col gap-2" aria-live="polite">
      {items.map((t) => (
        <div key={t.id} role="status"
          className="flex items-start gap-2.5 rounded-md border border-line-strong bg-white px-3.5 py-2.5 text-[13px] text-ink shadow-[0_8px_24px_-12px_rgba(28,27,24,0.35)]">
          <span className={`mt-[5px] h-2 w-2 shrink-0 rounded-[2px] ${TOAST_MARK[t.kind]}`} aria-hidden="true" />
          <span>{t.message}</span>
        </div>
      ))}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* PublicShell — logged-out pages                                      */
/* ------------------------------------------------------------------ */

export type PublicView = "landing" | "login" | "register" | "docs";
export type PublicAnchor = "features" | "how" | "faq";

export function PublicShell({ children, onNavigate }: { children: ReactNode; onNavigate: (view: PublicView, anchor?: PublicAnchor) => void }) {
  const link = "text-[13px] text-muted hover:text-ink";
  return (
    <div className="flex min-h-screen flex-col bg-paper">
      <header className="sticky top-0 z-40 border-b border-line bg-paper/95 backdrop-blur-sm">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          <div className="flex items-center gap-8">
            <Logo onClick={() => onNavigate("landing")} />
            <nav aria-label="Product" className="hidden items-center gap-6 md:flex">
              <button type="button" className={link} onClick={() => onNavigate("landing", "how")}>How it works</button>
              <button type="button" className={link} onClick={() => onNavigate("landing", "features")}>What it checks</button>
              <button type="button" className={link} onClick={() => onNavigate("landing", "faq")}>FAQ</button>
              <button type="button" className={link} onClick={() => onNavigate("docs")}>Docs</button>
            </nav>
          </div>
          <div className="flex items-center gap-1.5">
            <Btn variant="ghost" onClick={() => onNavigate("login")}>Sign in</Btn>
            <Btn onClick={() => onNavigate("register")}>Create account</Btn>
          </div>
        </div>
      </header>
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6">{children}</main>
      <footer className="border-t border-line">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-6 gap-y-3 px-4 py-6 text-[13px] text-muted sm:px-6">
          <div className="flex items-center gap-3">
            <Logo />
            <span className="text-faint">AST-aware pull request review.</span>
          </div>
          <nav aria-label="Footer" className="flex flex-wrap items-center gap-5">
            <button type="button" className={link} onClick={() => onNavigate("docs")}>Documentation</button>
            <a className={link} href="https://github.com/Gautam825406/codesentry" target="_blank" rel="noreferrer">Source</a>
            <button type="button" className={link} onClick={() => onNavigate("login")}>Sign in</button>
          </nav>
        </div>
      </footer>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* AppShell — authenticated desktop-website layout                     */
/* ------------------------------------------------------------------ */

const PAGE_TITLES: Record<string, string> = {
  overview: "Overview", repos: "Repositories", repo: "Repository", prs: "Pull requests",
  review: "Review", findings: "Findings", security: "Security", quality: "Quality",
  agents: "Agents", finetuning: "Fine-tuning", audit: "Audit log", settings: "Settings", docs: "Documentation",
};

function NavIcon({ name, className = "h-4 w-4 shrink-0" }: { name: string; className?: string }) {
  const paths: Record<string, ReactNode> = {
    overview: (<><path d="M3 12h4l3-8 4 16 3-8h4" /></>),
    repos: (<><path d="M4 7a2 2 0 0 1 2-2h4l2 2h6a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7z" /></>),
    prs: (<><circle cx="6" cy="6" r="2.5" /><circle cx="6" cy="18" r="2.5" /><circle cx="18" cy="18" r="2.5" /><path d="M6 8.5v7" /><path d="M18 15.5V9a3 3 0 0 0-3-3h-4" /><path d="M13 3.5 10.5 6 13 8.5" /></>),
    findings: (<><path d="M12 4 21 20H3z" /><path d="M12 10v4" /><path d="M12 17h.01" /></>),
    security: (<><path d="M12 3l7 3v5c0 4.5-3 8-7 10-4-2-7-5.5-7-10V6l7-3z" /></>),
    quality: (<><path d="M5 20v-8" /><path d="M11 20V5" /><path d="M17 20v-5" /></>),
    agents: (<><rect x="5" y="7" width="14" height="11" rx="2" /><path d="M12 3v4M9 12h.01M15 12h.01" /></>),
    finetuning: (<><path d="M4 8h9M19 8h1M4 16h3M13 16h7" /><circle cx="16" cy="8" r="2" /><circle cx="10" cy="16" r="2" /></>),
    audit: (<><path d="M8 6h13M8 12h13M8 18h13" /><path d="M3.5 6h.01M3.5 12h.01M3.5 18h.01" /></>),
    settings: (<><circle cx="12" cy="12" r="3" /><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M19.1 4.9L17 7M7 17l-2.1 2.1" /></>),
    docs: (<><path d="M6 3h9l4 4v14H6z" /><path d="M14 3v5h5" /></>),
  };
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"
      className={className} aria-hidden="true">{paths[name]}</svg>
  );
}

const NAV_SECTIONS: { label?: string; items: { id: string; label: string }[] }[] = [
  { items: [
    { id: "overview", label: "Overview" }, { id: "repos", label: "Repositories" },
    { id: "prs", label: "Pull requests" }, { id: "findings", label: "Findings" },
  ] },
  { label: "Analysis", items: [
    { id: "security", label: "Security" }, { id: "quality", label: "Quality" },
    { id: "agents", label: "Agents" }, { id: "finetuning", label: "Fine-tuning" },
  ] },
  { label: "Admin", items: [
    { id: "audit", label: "Audit log" }, { id: "settings", label: "Settings" }, { id: "docs", label: "Docs" },
  ] },
];

function activeNavId(page: string): string {
  if (page === "repo") return "repos";
  if (page === "review") return "prs";
  return page;
}

export function AppShell({ me, page, go, onSignOut, children }: {
  me: any; page: string; go: (page: string, arg?: any) => void; onSignOut: () => void; children: ReactNode;
}) {
  const [collapsed, setCollapsed] = useState(() => {
    try { return localStorage.getItem("cs_sidebar_collapsed") === "1"; } catch { return false; }
  });
  const [mobileOpen, setMobileOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [health, setHealth] = useState<any>(undefined);
  useEffect(() => { get("/health").then(setHealth).catch(() => setHealth(null)); }, []);
  const activeId = activeNavId(page);
  const displayName = me?.name || me?.email?.split("@")[0] || "Account";
  const role = me?.role || "member";

  const toggleCollapsed = () => {
    setCollapsed((c) => {
      const next = !c;
      try { localStorage.setItem("cs_sidebar_collapsed", next ? "1" : "0"); } catch { /* storage unavailable */ }
      return next;
    });
  };

  const submitSearch = () => {
    const q = search.trim();
    if (q) go("findings", { q });
  };

  const healthOk = health?.status === "ok";

  const sidebarContent = (forDrawer: boolean) => {
    const narrow = collapsed && !forDrawer;
    return (
      <>
        <div className={`flex h-14 items-center px-4 ${narrow ? "justify-center" : "justify-between"}`}>
          {narrow ? (
            <button type="button" onClick={() => go("overview")} aria-label="CodeSentry home"><LogoMark /></button>
          ) : (
            <Logo onClick={() => go("overview")} />
          )}
          {forDrawer && (
            <button type="button" onClick={() => setMobileOpen(false)} aria-label="Close navigation"
              className="rounded px-2 py-1 text-lg leading-none text-muted hover:bg-wash hover:text-ink">&times;</button>
          )}
        </div>
        <nav aria-label="Primary" className="scrollbar-thin flex-1 overflow-y-auto px-2.5 pt-1">
          {NAV_SECTIONS.map((section, i) => (
            <div key={section.label ?? i} className="mb-4">
              {section.label && !narrow && (
                <div className="px-2.5 pb-1 pt-1 text-[11px] font-medium text-faint">{section.label}</div>
              )}
              <ul className="space-y-px">
                {section.items.map((item) => {
                  const active = activeId === item.id;
                  return (
                    <li key={item.id}>
                      <button type="button" onClick={() => { go(item.id); setMobileOpen(false); }}
                        aria-current={active ? "page" : undefined}
                        aria-label={narrow ? item.label : undefined}
                        title={narrow ? item.label : undefined}
                        className={`flex h-8 w-full items-center gap-2.5 rounded-[5px] border px-2.5 text-[13px] ${
                          narrow ? "justify-center px-0" : ""
                        } ${active
                          ? "border-line bg-white font-medium text-ink"
                          : "border-transparent text-ink-soft hover:bg-[#ebe9e2] hover:text-ink"}`}>
                        <NavIcon name={item.id} className={`h-[15px] w-[15px] shrink-0 ${active ? "text-ink" : "text-muted"}`} />
                        {!narrow && <span className="truncate">{item.label}</span>}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>
        {!narrow && (
          <div className="mx-4 mb-3 border-t border-line pt-3 font-mono text-[11px] leading-relaxed text-muted">
            <div className="flex items-center gap-1.5">
              <span className={`h-1.5 w-1.5 rounded-full ${health === undefined ? "bg-faint" : healthOk ? "bg-[#2f8a57]" : "bg-[#b42318]"}`} aria-hidden="true" />
              {health === undefined ? "checking api…" : healthOk ? "api ok" : "api unreachable"}
            </div>
            {healthOk && <div className="text-faint">{health.llm_provider} · {health.parser}</div>}
          </div>
        )}
        <div className="border-t border-line p-2">
          <button type="button" onClick={toggleCollapsed} aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            className={`hidden h-8 w-full items-center gap-2.5 rounded-[5px] px-2.5 text-[13px] text-muted hover:bg-[#ebe9e2] hover:text-ink lg:flex ${collapsed ? "justify-center px-0" : ""}`}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
              className={`h-4 w-4 shrink-0 transition-transform ${collapsed ? "rotate-180" : ""}`} aria-hidden="true">
              <path d="M15 18l-6-6 6-6" />
            </svg>
            {!collapsed && <span>Collapse</span>}
          </button>
        </div>
      </>
    );
  };

  return (
    <div className="min-h-screen bg-paper lg:flex">
      {/* Desktop sidebar */}
      <aside aria-label="Sidebar"
        className={`sticky top-0 hidden h-screen shrink-0 flex-col border-r border-line bg-paper lg:flex ${collapsed ? "w-[60px]" : "w-[228px]"}`}>
        {sidebarContent(false)}
      </aside>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-ink/40" onClick={() => setMobileOpen(false)} aria-hidden="true" />
          <aside aria-label="Sidebar" className="absolute left-0 top-0 flex h-full w-64 flex-col border-r border-line bg-paper">
            {sidebarContent(true)}
          </aside>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col bg-[#fbfaf8]">
        <header className="sticky top-0 z-30 border-b border-line bg-[#fbfaf8]/95 backdrop-blur-sm">
          <div className="flex h-14 items-center gap-3 px-4 sm:px-6 lg:px-8">
            <button type="button" onClick={() => setMobileOpen(true)} aria-label="Open navigation"
              className="rounded p-1.5 text-ink-soft hover:bg-wash lg:hidden">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"
                className="h-5 w-5" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16" /></svg>
            </button>
            <div className="min-w-0 flex-1 truncate text-[13px] font-medium text-ink">{PAGE_TITLES[page] ?? "CodeSentry"}</div>
            <div className="hidden w-60 md:block lg:w-72">
              <SearchInput value={search} onChange={setSearch} onSubmit={submitSearch} placeholder="Search findings" />
            </div>
            <Dropdown
              trigger={
                <button type="button" aria-label="Account menu" className="flex items-center gap-2 rounded-[5px] p-1 hover:bg-wash">
                  <Avatar name={displayName} className="h-7 w-7 text-[11px]" />
                </button>
              }>
              <div className="border-b border-line px-3 py-2">
                <div className="truncate text-[13px] font-medium text-ink">{displayName}</div>
                <div className="truncate text-xs text-muted">{me?.email ?? ""}</div>
                <div className="mt-0.5 text-xs capitalize text-faint">{role}</div>
              </div>
              {[
                { label: "Settings", onClick: () => go("settings") },
                { label: "Documentation", onClick: () => go("docs") },
              ].map((item) => (
                <button key={item.label} type="button" role="menuitem" onClick={item.onClick}
                  className="block w-full rounded px-3 py-1.5 text-left text-[13px] text-ink-soft hover:bg-wash hover:text-ink">
                  {item.label}
                </button>
              ))}
              <button type="button" role="menuitem" onClick={onSignOut}
                className="block w-full rounded px-3 py-1.5 text-left text-[13px] text-[#b42318] hover:bg-[#fbefed]">
                Sign out
              </button>
            </Dropdown>
          </div>
          <div className="px-4 pb-3 md:hidden">
            <SearchInput value={search} onChange={setSearch} onSubmit={submitSearch} placeholder="Search findings" />
          </div>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">{children}</main>
      </div>
    </div>
  );
}
