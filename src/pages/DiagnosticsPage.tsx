/*
 * TEMPORARY DIAGNOSTICS PAGE (Phase 2 verification only).
 * Reachable at /diagnostics. Not linked from navigation.
 * Must be removed before Phase 2 is finalised.
 */
import { useCallback, useEffect, useState } from 'react';
import { SEASONS } from '../config/seasons';
import { battingConsistency, bowlingConsistency, type ConsistencyNote } from '../domain/cricket/consistency';
import {
  parseBattingSheet,
  parseBowlingSheet,
  parseMatchesSheet,
} from '../data/parsing/parseSeason';
import type { DataIssue, MatchRecord } from '../data/types';

type SourceKey = 'batting' | 'bowling' | 'matches';

interface SourceReport {
  seasonId: string;
  sheet: SourceKey;
  url: string;
  httpStatus: number | null;
  bytes: number | null;
  fetchError: string | null;
  rawText: string;
  parsedRows: number | null;
  parseError: string | null;
  issues: DataIssue[];
  consistency: ConsistencyNote[];
  dateRange: { min: string; max: string; byMonth: Record<string, number> } | null;
  sample: string;
}

async function checkSource(seasonId: string, sheet: SourceKey, url: string): Promise<SourceReport> {
  const report: SourceReport = {
    seasonId,
    sheet,
    url,
    httpStatus: null,
    bytes: null,
    fetchError: null,
    rawText: '',
    parsedRows: null,
    parseError: null,
    issues: [],
    consistency: [],
    dateRange: null,
    sample: '',
  };

  try {
    const response = await fetch(url);
    report.httpStatus = response.status;
    if (!response.ok) {
      report.fetchError = `HTTP ${response.status}`;
      return report;
    }
    report.rawText = await response.text();
    report.bytes = new TextEncoder().encode(report.rawText).length;
  } catch (error) {
    report.fetchError = error instanceof Error ? `${error.name}: ${error.message}` : String(error);
    return report;
  }

  const issues: DataIssue[] = [];
  try {
    if (sheet === 'batting') {
      const records = parseBattingSheet(report.rawText, issues);
      report.parsedRows = records.length;
      report.consistency = records.flatMap(battingConsistency);
      report.sample = JSON.stringify(records.slice(0, 2), null, 2).slice(0, 2500);
    } else if (sheet === 'bowling') {
      const records = parseBowlingSheet(report.rawText, issues);
      report.parsedRows = records.length;
      report.consistency = records.flatMap(bowlingConsistency);
      report.sample = JSON.stringify(records.slice(0, 2), null, 2).slice(0, 2500);
    } else {
      const records: MatchRecord[] = parseMatchesSheet(report.rawText, issues);
      report.parsedRows = records.length;
      const dates = records.map((r) => r.date).filter((d): d is string => d !== null).sort();
      const byMonth: Record<string, number> = {};
      for (const date of dates) {
        const month = date.slice(0, 7);
        byMonth[month] = (byMonth[month] ?? 0) + 1;
      }
      report.dateRange = dates.length
        ? { min: dates[0], max: dates[dates.length - 1], byMonth }
        : null;
      report.sample = JSON.stringify(records.slice(0, 2), null, 2).slice(0, 2500);
    }
  } catch (error) {
    report.parseError = error instanceof Error ? error.message : String(error);
  }
  report.issues = issues;
  return report;
}

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      className="text-button"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text);
          setCopied(true);
        } catch {
          setCopied(false);
        }
      }}
    >
      {copied ? 'Copied' : 'Copy raw CSV'}
    </button>
  );
}

export function DiagnosticsPage() {
  const [reports, setReports] = useState<SourceReport[] | null>(null);
  const [running, setRunning] = useState(false);

  const run = useCallback(async () => {
    setRunning(true);
    const jobs: Promise<SourceReport>[] = [];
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
      <p className="page-meta">Read-only checks of the six live CSVs. Remove before Phase 2 is finalised.</p>
      <button type="button" className="text-button" onClick={() => void run()} disabled={running}>
        {running ? 'Running…' : 'Run again'}
      </button>
      {reports === null && <p>Running checks…</p>}
      {reports?.map((r) => (
        <div key={`${r.seasonId}-${r.sheet}`} className="placeholder-card diag-card">
          <h2>
            {r.seasonId} · {r.sheet}
          </h2>
          <p>
            <strong>Fetch:</strong>{' '}
            {r.fetchError ? `FAILED: ${r.fetchError}` : `OK (HTTP ${r.httpStatus}, ${r.bytes} bytes)`}
          </p>
          <p>
            <strong>Parse:</strong>{' '}
            {r.parseError ? `FAILED: ${r.parseError}` : r.parsedRows === null ? '—' : `${r.parsedRows} records`}
          </p>
          <p>
            <strong>Validation issues:</strong> {r.issues.length}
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
          {r.sheet !== 'matches' && (
            <p>
              <strong>Consistency notes (precomputed stats, not changed):</strong> {r.consistency.length}
            </p>
          )}
          {r.consistency.length > 0 && (
            <ul className="diag-issues">
              {r.consistency.map((note, i) => (
                <li key={i}>
                  row {note.row} {note.player} · {note.check}: {note.detail}
                </li>
              ))}
            </ul>
          )}
          {r.dateRange && (
            <div>
              <p>
                <strong>Date range:</strong> {r.dateRange.min} to {r.dateRange.max}
              </p>
              <p>
                <strong>Matches per month:</strong>{' '}
                {Object.entries(r.dateRange.byMonth)
                  .map(([month, count]) => `${month}: ${count}`)
                  .join(' · ')}
              </p>
            </div>
          )}
          {r.sample && <pre className="diag-sample">{r.sample}</pre>}
          {r.rawText && (
            <details>
              <summary>Raw CSV ({r.rawText.length} characters)</summary>
              <div className="diag-copy">
                <CopyButton text={r.rawText} />
              </div>
              <pre className="diag-sample">{r.rawText}</pre>
            </details>
          )}
          <p className="muted diag-url">{r.url}</p>
        </div>
      ))}
    </section>
  );
}
