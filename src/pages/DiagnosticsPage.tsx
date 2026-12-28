/*
 * TEMPORARY DIAGNOSTICS PAGE (Phase 2 verification only).
 * Reachable at /diagnostics. Not linked from navigation.
 * Must be removed before Phase 2 is finalised.
 */
import { useCallback, useEffect, useState } from 'react';
import { SEASONS } from '../config/seasons';
import { parseBattingSheet, parseBowlingSheet, parseMatchesSheet } from '../data/parsing/parseSeason';
import type { DataIssue, SheetName } from '../data/types';

type SourceKey = 'batting' | 'bowling' | 'matches';

interface FetchReport {
  seasonId: string;
  sheet: SourceKey;
  url: string;
  httpStatus: number | null;
  bytes: number | null;
  fetchError: string | null;
  parsedRows: number | null;
  parseError: string | null;
  issueCount: number;
  issues: DataIssue[];
  sample: string;
}

const PARSERS: Record<SourceKey, (text: string, issues: DataIssue[]) => unknown[]> = {
  batting: parseBattingSheet,
  bowling: parseBowlingSheet,
  matches: parseMatchesSheet,
};

const SHEET_LABEL: Record<SourceKey, SheetName> = {
  batting: 'batting',
  bowling: 'bowling',
  matches: 'matches',
};

async function checkSource(seasonId: string, sheet: SourceKey, url: string): Promise<FetchReport> {
  const base: FetchReport = {
    seasonId,
    sheet,
    url,
    httpStatus: null,
    bytes: null,
    fetchError: null,
    parsedRows: null,
    parseError: null,
    issueCount: 0,
    issues: [],
    sample: '',
  };
  let text: string;
  try {
    const response = await fetch(url);
    base.httpStatus = response.status;
    if (!response.ok) {
      base.fetchError = `HTTP ${response.status}`;
      return base;
    }
    text = await response.text();
    base.bytes = new TextEncoder().encode(text).length;
  } catch (error) {
    base.fetchError =
      error instanceof Error ? `${error.name}: ${error.message}` : String(error);
    return base;
  }

  const issues: DataIssue[] = [];
  try {
    const records = PARSERS[sheet](text, issues);
    base.parsedRows = records.length;
    base.sample = JSON.stringify(records.slice(0, 2), null, 2).slice(0, 2500);
  } catch (error) {
    base.parseError = error instanceof Error ? error.message : String(error);
  }
  base.issues = issues.slice(0, 50);
  base.issueCount = issues.length;
  return base;
}

export function DiagnosticsPage() {
  const [reports, setReports] = useState<FetchReport[] | null>(null);
  const [running, setRunning] = useState(false);

  const run = useCallback(async () => {
    setRunning(true);
    const jobs: Promise<FetchReport>[] = [];
    for (const season of SEASONS) {
      for (const sheet of ['batting', 'bowling', 'matches'] as const) {
        jobs.push(checkSource(season.id, sheet, season.sources[sheet]));
      }
    }
    setReports(await Promise.all(jobs));
    setRunning(false);
  }, []);

  useEffect(() => {
    void run();
  }, [run]);

  return (
    <section aria-labelledby="page-title">
      <h1 id="page-title" className="page-title">Diagnostics (temporary)</h1>
      <p className="page-meta">
        Fetches each published CSV from the browser and runs the Phase 2 parsers. Read-only.
      </p>
      <button type="button" className="text-button" onClick={() => void run()} disabled={running}>
        {running ? 'Running…' : 'Run again'}
      </button>
      {reports === null && <p>Running checks…</p>}
      {reports?.map((r) => (
        <div key={`${r.seasonId}-${r.sheet}`} className="placeholder-card diag-card">
          <h2>
            {r.seasonId} · {SHEET_LABEL[r.sheet]}
          </h2>
          <p>
            <strong>Fetch:</strong>{' '}
            {r.fetchError ? `FAILED: ${r.fetchError}` : `OK (HTTP ${r.httpStatus}, ${r.bytes} bytes)`}
          </p>
          {r.fetchError && (
            <p className="muted">
              A TypeError here usually means the browser blocked the response (CORS) or the network
              failed. HTTP errors show the status code.
            </p>
          )}
          <p>
            <strong>Parse:</strong>{' '}
            {r.parseError ? `FAILED: ${r.parseError}` : r.parsedRows === null ? '—' : `${r.parsedRows} records`}
          </p>
          <p>
            <strong>Issues:</strong> {r.issueCount}
          </p>
          {r.issues.length > 0 && (
            <ul className="diag-issues">
              {r.issues.map((issue, i) => (
                <li key={i}>
                  row {issue.row}, col {issue.column}: {issue.message}
                </li>
              ))}
            </ul>
          )}
          {r.sample && <pre className="diag-sample">{r.sample}</pre>}
          <p className="muted diag-url">{r.url}</p>
        </div>
      ))}
    </section>
  );
}
