 "use client";

import { FormEvent, useState } from "react";
import ReactMarkdown from "react-markdown";

type Source = { title: string; url: string };
type Report = { report: string; sources: Source[]; researchedAt: string };

export default function Home() {
  const [wine, setWine] = useState("");
  const [vintage, setVintage] = useState("");
  const [market, setMarket] = useState("United States");
  const [currency, setCurrency] = useState("USD");
  const [bottleSize, setBottleSize] = useState("750ml");
  const [condition, setCondition] = useState("Professionally stored; excellent condition");
  const [depth, setDepth] = useState("Standard");
  const [report, setReport] = useState<Report | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setReport(null);
    setLoading(true);
    try {
      const response = await fetch("/api/research", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ wine, vintage, market, currency, bottleSize, condition, depth })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Research could not be completed.");
      setReport(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="shell">
      <header className="topbar">
        <a className="wordmark" href="/" aria-label="Home"><span className="mark">W</span><span>VINTAGE INTELLIGENCE</span></a>
        <span className="topnote">MARKET RESEARCH · CELLAR GUIDANCE</span>
      </header>

      <section className="hero">
        <p className="eyebrow">THE FINE WINE RESEARCH DESK</p>
        <h1>Know the market.<br /><em>Choose the moment.</em></h1>
        <p className="intro">A considered view of a wine’s market evidence, provenance-sensitive value and drinking window — with sources you can inspect.</p>
      </section>

      <section className="workspace">
        <form className="form-card" onSubmit={submit}>
          <div className="card-heading">
            <div><p className="eyebrow">01 / WINE PROFILE</p><h2>What’s in your cellar?</h2></div>
            <span className="step">RESEARCH INPUT</span>
          </div>

          <label className="field full">
            <span>Wine name / producer / cuvée</span>
            <input value={wine} onChange={e => setWine(e.target.value)} placeholder="e.g. Joseph Phelps Insignia" required maxLength={180} />
          </label>

          <div className="fields two">
            <label className="field"><span>Vintage</span><input value={vintage} onChange={e => setVintage(e.target.value)} placeholder="e.g. 2007 or NV" required maxLength={12} /></label>
            <label className="field"><span>Market / region</span><input value={market} onChange={e => setMarket(e.target.value)} maxLength={80} required /></label>
          </div>

          <div className="fields three">
            <label className="field"><span>Currency</span><select value={currency} onChange={e => setCurrency(e.target.value)}><option>USD</option><option>EUR</option><option>GBP</option><option>HKD</option><option>SGD</option><option>CHF</option><option>CAD</option><option>AUD</option><option>JPY</option></select></label>
            <label className="field"><span>Bottle size</span><select value={bottleSize} onChange={e => setBottleSize(e.target.value)}><option>750ml</option><option>375ml</option><option>1.5L Magnum</option><option>3L Double Magnum</option><option>6L Imperial</option><option>Other / unspecified</option></select></label>
            <label className="field"><span>Research depth</span><select value={depth} onChange={e => setDepth(e.target.value)}><option>Standard</option><option>Deep dive</option></select></label>
          </div>

          <label className="field full">
            <span>Condition / provenance notes</span>
            <textarea value={condition} onChange={e => setCondition(e.target.value)} rows={3} maxLength={600} placeholder="Storage history, fill level, label/capsule condition, original packaging…" />
          </label>

          <button className="submit" type="submit" disabled={loading || !wine.trim() || !vintage.trim()}>
            {loading ? <><span className="spinner" /> Researching the market…</> : <>Generate wine intelligence <span>↗</span></>}
          </button>
          <p className="privacy-note">Research is generated on demand. Your API key stays on the server and is never sent to the browser.</p>
        </form>

        <aside className="side-note">
          <p className="eyebrow">A NOTE ON THE NUMBERS</p>
          <h3>Evidence first.<br /><em>Estimates clearly marked.</em></h3>
          <ul>
            <li><b>Retail offers</b><span>Current asking prices, not completed sales.</span></li>
            <li><b>Auction results</b><span>Completed transactions where a credible source is available.</span></li>
            <li><b>Drinking windows</b><span>Critic-published guidance separated from synthesis.</span></li>
          </ul>
          <div className="side-foot">Every bottle has a story. Storage, provenance, format and market matter.</div>
        </aside>
      </section>

      {error && <div className="error" role="alert"><b>Unable to complete research</b><p>{error}</p></div>}

      {report && <section className="results" aria-live="polite">
        <div className="result-head"><div><p className="eyebrow">02 / RESEARCH BRIEF</p><h2>Your wine report</h2></div><span className="timestamp">RESEARCHED {new Date(report.researchedAt).toLocaleString()}</span></div>
        <article className="markdown-report"><ReactMarkdown>{report.report}</ReactMarkdown></article>
        {report.sources.length > 0 && <div className="sources"><p className="eyebrow">SOURCE REGISTER</p><ol>{report.sources.map((s, i) => <li key={`${s.url}-${i}`}><a href={s.url} target="_blank" rel="noreferrer">{s.title || s.url} ↗</a></li>)}</ol></div>}
        <p className="disclaimer">Market research is informational, not an appraisal, investment recommendation or guarantee of realizable sale price. Prices can change and may exclude taxes, buyer’s premium, shipping and fees. Verify bottle condition and provenance independently.</p>
      </section>}

      <footer className="footer"><span>VINTAGE INTELLIGENCE</span><span>INDEPENDENT WINE RESEARCH · {new Date().getFullYear()}</span></footer>
    </main>
  );
}
