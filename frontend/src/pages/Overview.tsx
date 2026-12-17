import { useEffect, useMemo, useState } from "react";
import { get, post } from "../api/client";
import {
  Badge, BarChart, Btn, Card, CardTitle, DataTable, DonutChart, EmptyState, MetricStrip,
  SEV_COLORS, SeverityBadge, Skeleton, type DataTableColumn,
} from "../components/ui";

const SEV_ORDER = ["critical", "high", "medium", "low"];
const BLOCKING = new Set(["critical", "high"]);

function GatePill({ gate }: { gate?: string | null }) {
  if (!gate) return <span className="font-mono text-[11px] text-faint">not reviewed</span>;
  if (gate === "fail") return <Badge tone="red">gate fail</Badge>;
  return <Badge tone="emerald">gate {gate}</Badge>;
}

export function Overview({ notify, go }: { notify: (m: string) => void; go: (page: string, arg?: any) => void }) {
  const [data, setData] = useState<any>(null);
  const [repos, setRepos] = useState<any[]>([]);
  const [findings, setFindings] = useState<any[]>([]);
  const [prs, setPrs] = useState<any[]>([]);
  const [err, setErr] = useState("");
  const [seeding, setSeeding] = useState(false);
  const [sortKey, setSortKey] = useState("full_name");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("asc");

  useEffect(() => {
    Promise.all([get("/metrics"), get("/api/repos"), get("/api/findings")])
      .then(async ([m, r, f]) => {
        setData(m); setFindings(f);
        // GET /api/repos omits the symbol count (only the detail endpoint
        // adds it), so enrich each row from its detail response — otherwise
        // the table shows a wrong 0 and a stale index status.
        const enriched = await Promise.all(r.map(async (repo: any) => {
          try {
            const d = await get(`/api/repos/${repo.id}`);
            return { ...repo, symbols: d.symbols ?? repo.symbols ?? 0, index_status: d.index_status ?? repo.index_status };
          } catch { return repo; }
        }));
        setRepos(enriched);
        const all: any[] = [];
        for (const repo of enriched) {
          const list = await get(`/api/repos/${repo.id}/prs`).catch(() => []);
          list.forEach((p: any) => all.push({ ...p, repo }));
        }
        all.sort((a, b) => (b.id ?? 0) - (a.id ?? 0));
        setPrs(all);
      })
      .catch((e) => setErr(e.message));
  }, []);

  const onSort = (key: string) => {
    if (key === sortKey) setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    else { setSortKey(key); setSortDir("asc"); }
  };

  const sortedRepos = useMemo(() => {
    const rows = [...repos];
    const dir = sortDir === "asc" ? 1 : -1;
    rows.sort((a, b) => {
      if (sortKey === "symbols") return ((a.symbols ?? 0) - (b.symbols ?? 0)) * dir;
      if (sortKey === "index_status") return String(a.index_status ?? "").localeCompare(String(b.index_status ?? "")) * dir;
      return String(a.full_name ?? "").localeCompare(String(b.full_name ?? "")) * dir;
    });
    return rows;
  }, [repos, sortKey, sortDir]);

  const posted = useMemo(() => findings.filter((f: any) => f.state !== "suppressed"), [findings]);

  const sevData = useMemo(
    () => SEV_ORDER.filter((s) => posted.some((f: any) => f.severity === s))
      .map((s) => ({ label: s, value: posted.filter((f: any) => f.severity === s).length, color: SEV_COLORS[s] })),
    [posted],
  );
  const agentData = useMemo(() => {
    const counts: Record<string, number> = {};
    posted.forEach((f: any) => { counts[f.source] = (counts[f.source] ?? 0) + 1; });
    return Object.entries(counts).map(([label, value]) => ({ label, value })).sort((a, b) => b.value - a.value);
  }, [posted]);
  const cweData = useMemo(() => {
    const counts: Record<string, { id: string; title: string; n: number }> = {};
    posted.forEach((f: any) => {
      if (!f.cwe_id) return;
      counts[f.cwe_id] ??= { id: f.cwe_id, title: f.cwe_title || "", n: 0 };
      counts[f.cwe_id].n += 1;
    });
    return Object.values(counts).sort((a, b) => b.n - a.n).slice(0, 5);
  }, [posted]);

  const blocking = posted.filter((f: any) => BLOCKING.has(f.severity)).length;
  const reviewed = prs.filter((p: any) => p.run);
  const failedGates = reviewed.filter((p: any) => p.run.gate_result === "fail").length;
  const latencies = reviewed.map((p: any) => p.run.latency_ms).filter((n: any) => typeof n === "number").sort((a: number, b: number) => a - b);
  const medianLatency = latencies.length ? latencies[Math.floor(latencies.length / 2)] : null;

  if (err) return <EmptyState title="Could not load the overview" body={err} />;
  if (!data) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-12 w-72" />
        <Skeleton className="h-20" />
        <div className="grid gap-4 lg:grid-cols-3"><Skeleton className="h-64" /><Skeleton className="h-64" /><Skeleton className="h-64" /></div>
      </div>
    );
  }

  const demoSeed = async () => {
    setSeeding(true);
    try { await post("/api/demo/seed"); notify("Demo seeded — reloading."); location.reload(); }
    catch (e: any) { notify(e.message); } finally { setSeeding(false); }
  };

  const repoColumns: DataTableColumn[] = [
    { key: "full_name", label: "Repository", sortable: true },
    { key: "index_status", label: "Index status", sortable: true },
    { key: "symbols", label: "Symbols", sortable: true },
    { key: "languages", label: "Languages" },
    { key: "actions", label: "" },
  ];

  const status = blocking > 0
    ? { dot: "bg-[#b42318]", text: `${blocking} blocking finding${blocking === 1 ? "" : "s"} — merges gated until fixed or dismissed` }
    : reviewed.length
      ? { dot: "bg-[#2f8a57]", text: `Nothing blocking across ${reviewed.length} reviewed pull request${reviewed.length === 1 ? "" : "s"}` }
      : { dot: "bg-faint", text: "No pull requests reviewed yet" };

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold tracking-[-0.01em] text-ink">Overview</h1>
          <p className="mt-1.5 flex items-center gap-2 text-[13px] text-ink-soft">
            <span className={`h-2 w-2 shrink-0 rounded-[2px] ${status.dot}`} aria-hidden="true" />
            {status.text}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {repos.length === 0 && <Btn variant="outline" onClick={demoSeed} disabled={seeding}>{seeding ? "Seeding demo…" : "Run demo review"}</Btn>}
          <Btn variant="outline" onClick={() => go("repos")}>Repositories</Btn>
          {blocking > 0 && <Btn onClick={() => go("findings")}>Triage findings</Btn>}
        </div>
      </header>

      <MetricStrip items={[
        { label: "Repositories", value: data.repos, sub: `${repos.filter((r) => r.index_status === "indexed").length} indexed` },
        { label: "PRs reviewed", value: reviewed.length, sub: `of ${prs.length} seen` },
        { label: "Findings posted", value: data.findings_posted, sub: `${data.findings - data.findings_posted} suppressed` },
        { label: "Gates failed", value: failedGates, sub: "merge blocked", tone: failedGates ? "bad" : undefined },
        { label: "Median latency", value: medianLatency != null ? `${medianLatency}ms` : "—", sub: "per review run" },
        { label: "Feedback", value: data.feedback_events, sub: "accept / reject" },
      ]} />

      {repos.length === 0 ? (
        <EmptyState
          title="No repositories connected yet"
          body="Connect a repository, or run the demo review to see CodeSentry work end to end on the sample shop API."
          action={<Btn onClick={demoSeed} disabled={seeding}>{seeding ? "Seeding demo…" : "Run demo review"}</Btn>}
        />
      ) : (
        <>
          <div className="grid gap-4 lg:grid-cols-3">
            <Card>
              <CardTitle title="Findings by severity" subtitle="Posted findings · hover to inspect" />
              {sevData.length === 0
                ? <p className="py-8 text-center text-sm text-[#6b6860]">No posted findings. Clean so far.</p>
                : <DonutChart data={sevData} centerLabel="findings" />}
            </Card>
            <Card>
              <CardTitle title="Findings by agent" subtitle="Which reviewer raised them" />
              {agentData.length === 0
                ? <p className="py-8 text-center text-sm text-[#6b6860]">No findings yet.</p>
                : <BarChart data={agentData} />}
            </Card>
            <Card>
              <CardTitle title="Top weaknesses" subtitle="Most frequent CWE classes"
                action={<button type="button" onClick={() => go("security")} className="text-xs text-link hover:underline">Security →</button>} />
              {cweData.length === 0 ? (
                <p className="py-8 text-center text-sm text-muted">No CWE-mapped findings yet.</p>
              ) : (
                <ul className="divide-y divide-line">
                  {cweData.map((c) => (
                    <li key={c.id} className="flex items-center gap-3 py-2">
                      <span className="w-[68px] shrink-0 font-mono text-xs font-medium text-ink">{c.id}</span>
                      <span className="min-w-0 flex-1 truncate text-[13px] text-ink-soft" title={c.title}>{c.title || "—"}</span>
                      <span className="tnum font-mono text-[13px] text-ink">{c.n}</span>
                    </li>
                  ))}
                </ul>
              )}
            </Card>
          </div>

          <div className="grid gap-4 lg:grid-cols-5">
            <Card className="lg:col-span-3">
              <CardTitle title="Recent pull requests" subtitle="Latest reviews and their merge gate"
                action={<Btn variant="ghost" onClick={() => go("prs")}>View all</Btn>} />
              {prs.length === 0 ? (
                <p className="py-8 text-center text-sm text-[#6b6860]">No pull requests reviewed yet. PR #42 on demo/shop-api is the seeded example.</p>
              ) : (
                <ul className="-mx-5 -mb-5 border-t border-line">
                  {prs.slice(0, 6).map((p: any) => (
                    <li key={`${p.repo.id}-${p.number}`} className="border-b border-line last:border-0">
                      <button type="button" onClick={() => go("review", { repoId: p.repo.id, number: p.number })}
                        className="flex w-full items-center gap-4 px-5 py-3 text-left hover:bg-[#faf9f6]">
                        <span className="w-10 shrink-0 font-mono text-[13px] text-muted">#{p.number}</span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-[13px] font-medium text-ink">{p.title}</span>
                          <span className="mt-0.5 block truncate font-mono text-[11.5px] text-muted">
                            {p.repo.full_name} · {p.author}{p.head_sha ? ` · ${String(p.head_sha).slice(0, 7)}` : ""}
                          </span>
                        </span>
                        <span className="hidden items-center gap-3 sm:flex">
                          {p.run && <span className="tnum font-mono text-[11px] text-faint">{p.run.latency_ms}ms</span>}
                          <GatePill gate={p.run?.gate_result} />
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </Card>
            <Card className="lg:col-span-2">
              <CardTitle title="Latest findings" subtitle="Cited, confidence-filtered"
                action={<Btn variant="ghost" onClick={() => go("findings")}>Open</Btn>} />
              {posted.length === 0 ? (
                <p className="py-8 text-center text-sm text-[#6b6860]">Nothing posted yet.</p>
              ) : (
                <ul className="-mx-5 -mb-5 border-t border-line">
                  {[...posted].sort((a: any, b: any) => (b.id ?? 0) - (a.id ?? 0)).slice(0, 5).map((f: any) => (
                    <li key={f.id} className="border-b border-line px-5 py-3 last:border-0">
                      <div className="flex items-center justify-between gap-2">
                        <SeverityBadge severity={f.severity} />
                        {typeof f.confidence === "number" && (
                          <span className="tnum font-mono text-[11px] text-faint">conf {f.confidence.toFixed(2)}</span>
                        )}
                      </div>
                      <div className="mt-1 line-clamp-2 text-[13px] font-medium text-ink">{f.title}</div>
                      <div className="mt-0.5 truncate font-mono text-[11.5px] text-muted">
                        {f.file_path}:{f.start_line}{f.cwe_id ? ` · ${f.cwe_id}` : ""}
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </Card>
          </div>

          <section aria-labelledby="repo-table">
            <div className="mb-3 flex items-baseline justify-between gap-3">
              <h2 id="repo-table" className="text-[13px] font-semibold text-ink">Repositories</h2>
              <span className="text-xs text-muted">Indexed by AST symbols and call graph</span>
            </div>
            <DataTable
              columns={repoColumns} rows={sortedRepos} sortKey={sortKey} sortDir={sortDir} onSort={onSort}
              empty="No repositories yet."
              renderCell={(row, col) => {
                if (col.key === "full_name") return (
                  <button type="button" onClick={() => go("repo", row.id)} className="flex items-center gap-2 font-mono text-[13px] font-medium text-ink hover:underline">
                    {row.full_name}{row.is_demo && <Badge tone="cyan">demo</Badge>}
                  </button>
                );
                if (col.key === "index_status") return <Badge tone={row.index_status === "indexed" ? "emerald" : "slate"}>{row.index_status}</Badge>;
                if (col.key === "symbols") return <span className="tabular-nums">{row.symbols ?? 0}</span>;
                if (col.key === "languages") return (
                  <span className="flex flex-wrap gap-1">
                    {(row.languages ?? []).length ? row.languages.map((l: string) => <Badge key={l}>{l}</Badge>) : <span className="text-[#9a978e]">—</span>}
                  </span>
                );
                if (col.key === "actions") return (
                  <span className="flex justify-end gap-2">
                    <Btn variant="outline" onClick={() => go("repo", row.id)}>Open</Btn>
                    <Btn variant="ghost" onClick={() => go("prs", row.id)}>Pull requests</Btn>
                  </span>
                );
                return String(row[col.key] ?? "—");
              }}
            />
          </section>
        </>
      )}
    </div>
  );
}
