import { useEffect, type ReactNode } from "react";
import { Btn, SeverityBadge } from "../components/ui";
import { PublicShell } from "../components/layout";

const STEPS: { title: string; body: string }[] = [
  {
    title: "Index the repository",
    body: "tree-sitter parses Python, JavaScript and TypeScript into symbols and a call graph. Re-indexing only touches files whose hash changed.",
  },
  {
    title: "A pull request opens",
    body: "The webhook delivers the diff. Retrieval walks outward from each changed symbol to its callers, callees and tests, inside a token budget.",
  },
  {
    title: "Review with evidence",
    body: "Security, logic and style agents propose findings. Anything without a verified file, line and quoted evidence is dropped.",
  },
  {
    title: "Gate the merge",
    body: "Critical and high findings fail the check run until someone fixes them or an authorised reviewer dismisses them, on the record.",
  },
];

const CHECKS: { title: string; body: string }[] = [
  { title: "Cross-file data flow", body: "Follows a changed function into the code it calls, so a sink in another file still counts." },
  { title: "CWE and OWASP mapping", body: "Security findings carry a valid CWE id. Findings without one are not posted." },
  { title: "Patches that parse", body: "Suggested fixes are applied and compiled before you see them. A patch that breaks the file is withheld." },
  { title: "Secrets and dependencies", body: "Secret scanning shows masked values only. Dependency checks query OSV, and say so when it is unreachable." },
  { title: "Confidence and duplicates", body: "Low-confidence and duplicate findings are suppressed, and the reason is logged so you can audit it." },
  { title: "Feedback that sticks", body: "Accept, fixed, wrong, not worth it: each verdict feeds the precision numbers and an opt-in training set." },
];

const FAQS: { q: string; a: string }[] = [
  {
    q: "If it finds nothing, is my code safe?",
    a: "No. A clean review means nothing could be evidenced from the indexed code and the diff. It is not a guarantee.",
  },
  {
    q: "Does it merge or apply patches by itself?",
    a: "Never. Patches are suggestions in GitHub's suggestion format; a person applies them and a person merges.",
  },
  {
    q: "Which languages?",
    a: "Python, JavaScript and TypeScript. Other files are skipped, and the review says how much of the diff it covered.",
  },
  {
    q: "Do I need GitHub to try it?",
    a: "No. The demo seeds a small shop API and reviews PR #42 locally, with no token and no LLM key.",
  },
  {
    q: "Is my code used for training?",
    a: "Not unless you opt in, and that is off by default. Only feedback you explicitly record can enter the dataset.",
  },
];

/* A static rendering of the demo review: the real fixture code and the real finding. */
function ReviewPreview() {
  const Line = ({ n, mark, children, tone }: { n: number; mark?: string; children: ReactNode; tone?: "add" }) => (
    <div className={`flex ${tone === "add" ? "bg-[#eef6f1]" : ""}`}>
      <span className="w-9 shrink-0 select-none pr-2 text-right text-faint">{n}</span>
      <span className={`w-4 shrink-0 select-none ${tone === "add" ? "text-[#2f8a57]" : "text-faint"}`}>{mark ?? " "}</span>
      <span className="whitespace-pre text-ink">{children}</span>
    </div>
  );
  const kw = "text-[#8a3ffc]";
  const str = "text-[#b5501d]";
  return (
    <figure className="overflow-hidden rounded-md border border-line-strong bg-white text-left shadow-[0_1px_0_rgba(28,27,24,0.04)]">
      <div className="flex items-center justify-between gap-3 border-b border-line bg-wash px-3 py-2">
        <span className="truncate font-mono text-[12px] text-ink-soft">app/orders.py</span>
        <span className="font-mono text-[11px] text-muted">PR #42 · demo/shop-api</span>
      </div>
      <div className="overflow-x-auto py-2 font-mono text-[12.5px] leading-[1.7]">
        <Line n={1}><span className={kw}>from</span> app.db <span className={kw}>import</span> run_query</Line>
        <Line n={2}>{""}</Line>
        <Line n={3}>{""}</Line>
        <Line n={4} mark="+" tone="add"><span className={kw}>def</span> get_order(order_id):</Line>
        <Line n={5} mark="+" tone="add">    sql = <span className={str}>f"SELECT * FROM orders WHERE id = '{"{"}order_id{"}"}'"</span></Line>
        <Line n={6} mark="+" tone="add">    <span className={kw}>return</span> run_query(sql)</Line>
      </div>
      <div className="mx-3 mb-3 rounded-[5px] border border-line bg-[#fcfbf9] p-3.5">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <SeverityBadge severity="high" />
          <span className="font-mono text-[11px] text-muted">CWE-89 · conf 0.94</span>
        </div>
        <p className="mt-1.5 text-[13px] font-medium text-ink">SQL injection: <code className="text-[12px]">order_id</code> is interpolated into a query</p>
        <p className="mt-1 text-[12.5px] leading-relaxed text-ink-soft">
          The string reaches <code className="text-[12px]">cursor.execute</code> in{" "}
          <code className="text-[12px]">app/db.py:13</code> via <code className="text-[12px]">run_query</code>.
          That file isn't in this diff. It was found through the call graph.
        </p>
        <div className="mt-2.5 overflow-x-auto rounded-[4px] border border-line bg-white py-1 font-mono text-[12px] leading-[1.7]">
          <div className="flex bg-[#fbefed]"><span className="w-6 shrink-0 select-none text-center text-[#b42318]">-</span><span className="whitespace-pre">    sql = f"SELECT … WHERE id = '{"{"}order_id{"}"}'"</span></div>
          <div className="flex bg-[#eef6f1]"><span className="w-6 shrink-0 select-none text-center text-[#2f8a57]">+</span><span className="whitespace-pre">    sql = "SELECT * FROM orders WHERE id = ?"</span></div>
          <div className="flex bg-[#eef6f1]"><span className="w-6 shrink-0 select-none text-center text-[#2f8a57]">+</span><span className="whitespace-pre">    <span>return</span> run_query(sql, (order_id,))</span></div>
        </div>
      </div>
      <figcaption className="flex items-center justify-between gap-3 border-t border-line px-3 py-2 font-mono text-[11px]">
        <span className="flex items-center gap-1.5 text-[#a3231a]"><span className="h-2 w-2 rounded-[2px] bg-[#b42318]" aria-hidden="true" />codesentry / gate — failing</span>
        <span className="text-faint">merge blocked</span>
      </figcaption>
    </figure>
  );
}

function SectionHead({ id, kicker, title }: { id: string; kicker: string; title: string }) {
  return (
    <div className="mb-8 max-w-2xl">
      <div className="font-mono text-[12px] text-muted">{kicker}</div>
      <h2 id={id} className="mt-1.5 text-[26px] font-semibold leading-tight tracking-[-0.02em] text-ink">{title}</h2>
    </div>
  );
}

export function Landing({ go, scrollTo, scrollNonce }: {
  go: (view: string, anchor?: string) => void;
  scrollTo?: string;
  scrollNonce?: number;
}) {
  // Scroll to a landing section (features / how / faq) when the navbar or
  // footer navigates here with an anchor; re-runs when the nonce changes so
  // clicking the same link twice still scrolls.
  useEffect(() => {
    if (!scrollTo) return;
    const el = document.getElementById(scrollTo);
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [scrollTo, scrollNonce]);

  return (
    <PublicShell onNavigate={(v, anchor) => go(v, anchor)}>
      {/* Hero */}
      <section aria-labelledby="hero-heading" className="grid items-center gap-10 pb-16 pt-8 sm:pt-14 lg:grid-cols-[1fr_1.1fr] lg:gap-14">
        <div>
          <div className="font-mono text-[12px] text-muted">pull request review for python, js &amp; ts</div>
          <h1 id="hero-heading" className="mt-3 text-[40px] font-semibold leading-[1.08] tracking-[-0.03em] text-ink sm:text-[48px]">
            Catch the bug the diff doesn’t show.
          </h1>
          <p className="mt-5 max-w-[34rem] text-[16px] leading-relaxed text-ink-soft">
            CodeSentry reads your repository as a call graph, not a pile of text. When a pull
            request changes a function, it follows that change into the files it touches, and
            only comments when it can point at the exact line that proves it.
          </p>
          <div className="mt-7 flex flex-wrap items-center gap-2.5">
            <Btn onClick={() => go("login")} className="h-9 px-4">Run the demo review</Btn>
            <Btn variant="outline" onClick={() => go("docs")} className="h-9 px-4">Read the docs</Btn>
          </div>
          <p className="mt-3 text-[12.5px] text-muted">Runs locally. No GitHub token or LLM key needed.</p>
        </div>
        <ReviewPreview />
      </section>

      {/* How it works */}
      <section id="how" aria-labelledby="how-heading" className="scroll-mt-20 border-t border-line py-16">
        <SectionHead id="how-heading" kicker="how it works" title="From push to merge gate in four steps" />
        <ol className="grid gap-px overflow-hidden rounded-md border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((s, i) => (
            <li key={s.title} className="bg-white p-5">
              <span className="font-mono text-[12px] text-faint">{String(i + 1).padStart(2, "0")}</span>
              <div className="mt-3 text-[14px] font-semibold text-ink">{s.title}</div>
              <p className="mt-1.5 text-[13px] leading-relaxed text-ink-soft">{s.body}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* What it checks */}
      <section id="features" aria-labelledby="features-heading" className="scroll-mt-20 border-t border-line py-16">
        <div className="grid gap-10 lg:grid-cols-[1fr_2fr]">
          <SectionHead id="features-heading" kicker="what it checks" title="Fewer comments, each one checkable" />
          <dl className="grid gap-x-10 sm:grid-cols-2">
            {CHECKS.map((c) => (
              <div key={c.title} className="border-t border-line py-4">
                <dt className="text-[14px] font-semibold text-ink">{c.title}</dt>
                <dd className="mt-1 text-[13px] leading-relaxed text-ink-soft">{c.body}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* Numbers */}
      <section aria-labelledby="numbers-heading" className="border-t border-line py-16">
        <SectionHead id="numbers-heading" kicker="evaluation" title="What we’ve measured so far" />
        <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-md border border-line bg-line lg:grid-cols-4">
          {[
            { v: "1.00", l: "precision", s: "7 true positives / 7 posted" },
            { v: "1.00", l: "recall", s: "7 found / 7 expected" },
            { v: "24ms", l: "median review", s: "deterministic engine, local" },
            { v: "$0", l: "cost per PR", s: "no LLM calls in this mode" },
          ].map((m) => (
            <div key={m.l} className="bg-white px-5 py-5">
              <dd className="tnum font-mono text-[28px] font-medium leading-none text-ink">{m.v}</dd>
              <dt className="mt-2 text-[13px] font-medium text-ink">{m.l}</dt>
              <dd className="mt-0.5 text-xs text-muted">{m.s}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-4 max-w-2xl text-[13px] leading-relaxed text-muted">
          Measured on a labelled set of 8 pull requests: seeded vulnerabilities, a clean PR, a
          prompt-injection attempt, an oversized diff and a renamed symbol. That is a small sample;
          it shows the pipeline works end to end, not production precision.
        </p>
      </section>

      {/* FAQ */}
      <section id="faq" aria-labelledby="faq-heading" className="scroll-mt-20 border-t border-line py-16">
        <div className="grid gap-10 lg:grid-cols-[1fr_2fr]">
          <SectionHead id="faq-heading" kicker="faq" title="Questions people ask first" />
          <div className="border-b border-line">
            {FAQS.map((f) => (
              <details key={f.q} className="group border-t border-line">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 text-[14px] font-medium text-ink [&::-webkit-details-marker]:hidden">
                  {f.q}
                  <span aria-hidden="true" className="font-mono text-muted transition-transform group-open:rotate-45">+</span>
                </summary>
                <p className="-mt-1 pb-4 pr-8 text-[13.5px] leading-relaxed text-ink-soft">{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* Close */}
      <section className="mb-4 flex flex-wrap items-center justify-between gap-4 rounded-md border border-line bg-white px-6 py-5">
        <div>
          <div className="text-[15px] font-semibold text-ink">See it on a real pull request.</div>
          <p className="mt-0.5 text-[13px] text-muted">The demo indexes a sample shop API and reviews PR #42. It takes a few seconds.</p>
        </div>
        <div className="flex gap-2">
          <a href="https://github.com/Gautam825406/codesentry" target="_blank" rel="noreferrer"
            className="inline-flex h-9 items-center rounded-[5px] border border-line-strong bg-white px-4 text-[13px] font-medium text-ink hover:bg-wash">
            Source on GitHub
          </a>
          <Btn onClick={() => go("login")} className="h-9 px-4">Run the demo review</Btn>
        </div>
      </section>
    </PublicShell>
  );
}
