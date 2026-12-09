"use client";
import { useState } from "react";
import type { Insights } from "@/services/userControls";

/** "2h 05m", "4m 10s", "12s". */
export function formatSeconds(total: number): string {
  const s = Math.max(0, Math.round(total));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  if (h > 0) return `${h}h ${String(m).padStart(2, "0")}m`;
  if (m > 0) return `${m}m ${String(sec).padStart(2, "0")}s`;
  return `${sec}s`;
}

function Unavailable({ error }: { error?: string }) {
  return (
    <p className="p-5 text-sm text-amber-700">
      {error ?? "Activity insights are unavailable right now. Refresh to retry."}
    </p>
  );
}

/**
 * The newest written summary of what this customer did, with the earlier ones
 * folded below it. Summaries are written on request from the activity records
 * (fxnod-backend docs/RUNBOOK-activity-summaries.md); each covers activity up
 * to its "covered until" time, and anything later is in the records only.
 */
export function ActivitySummaryCard({
  insights,
}: {
  insights: { available: boolean; data?: Insights; error?: string };
}) {
  const [showEarlier, setShowEarlier] = useState(false);
  const all = insights.data?.summaries ?? [];
  const [latest, ...earlier] = all;
  return (
    <section className="rounded-2xl border bg-white overflow-hidden">
      <div className="p-5 border-b flex flex-wrap justify-between gap-2">
        <h2 className="font-semibold">Activity summary</h2>
        {latest && (
          <span className="text-xs text-slate-500">
            Covers activity until{" "}
            {new Date(latest.covered_until).toLocaleString()} · written{" "}
            {new Date(latest.created_at).toLocaleString()} by {latest.author}
          </span>
        )}
      </div>
      {!insights.available ? (
        <Unavailable error={insights.error} />
      ) : !latest ? (
        <p className="p-5 text-sm text-slate-500">
          No summary has been written for this account yet. Pages viewed and
          other records are in the tabs below.
        </p>
      ) : (
        <div className="p-5 space-y-4">
          <p lang="si" className="whitespace-pre-wrap text-sm leading-7 text-slate-800">
            {latest.summary}
          </p>
          {earlier.length > 0 && (
            <div>
              <button
                onClick={() => setShowEarlier((v) => !v)}
                className="text-sm text-slate-600 underline"
              >
                {showEarlier ? "Hide" : "Show"} {earlier.length} earlier{" "}
                {earlier.length === 1 ? "summary" : "summaries"}
              </button>
              {showEarlier && (
                <ol className="mt-3 space-y-4 border-l pl-4">
                  {earlier.map((s) => (
                    <li key={s.created_at + s.covered_until}>
                      <p className="text-xs text-slate-500">
                        Until {new Date(s.covered_until).toLocaleString()}
                      </p>
                      <p lang="si" className="whitespace-pre-wrap text-sm leading-7 text-slate-700 mt-1">
                        {s.summary}
                      </p>
                    </li>
                  ))}
                </ol>
              )}
            </div>
          )}
        </div>
      )}
    </section>
  );
}

/** Time per page over the last 30 days, then the newest individual views. */
export function PagesViewed({
  insights,
}: {
  insights: { available: boolean; data?: Insights; error?: string };
}) {
  if (!insights.available || !insights.data) {
    return (
      <section className="rounded-2xl border bg-white">
        <Unavailable error={insights.error} />
      </section>
    );
  }
  const { page_time, page_views } = insights.data;
  return (
    <div className="space-y-6">
      <section className="rounded-2xl border bg-white overflow-hidden">
        <h2 className="p-5 font-semibold border-b">
          Time per page{" "}
          <span className="font-normal text-xs text-slate-500">
            · last 30 days, time the page was on screen
          </span>
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-500">
              <tr>
                <th className="p-4 font-medium">Page</th>
                <th className="p-4 font-medium">Visits</th>
                <th className="p-4 font-medium">Time</th>
                <th className="p-4 font-medium">Last visit</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {page_time.map((p) => (
                <tr key={p.path}>
                  <td className="p-4 font-mono text-xs">{p.path}</td>
                  <td className="p-4">{p.visits}</td>
                  <td className="p-4">{formatSeconds(p.seconds)}</td>
                  <td className="p-4">{new Date(p.last_visit).toLocaleString()}</td>
                </tr>
              ))}
              {!page_time.length && (
                <tr>
                  <td colSpan={4} className="p-8 text-center text-slate-500">
                    No pages recorded in the last 30 days.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
      <section className="rounded-2xl border bg-white overflow-hidden">
        <h2 className="p-5 font-semibold border-b">
          Recent page views{" "}
          <span className="font-normal text-xs text-slate-500">
            · newest {page_views.length}
          </span>
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-500">
              <tr>
                <th className="p-4 font-medium">Opened</th>
                <th className="p-4 font-medium">Page</th>
                <th className="p-4 font-medium">On screen</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {page_views.map((v, i) => (
                <tr key={`${v.entered_at}-${i}`}>
                  <td className="p-4 whitespace-nowrap">{new Date(v.entered_at).toLocaleString()}</td>
                  <td className="p-4 font-mono text-xs">{v.path}</td>
                  <td className="p-4">{formatSeconds(v.seconds)}</td>
                </tr>
              ))}
              {!page_views.length && (
                <tr>
                  <td colSpan={3} className="p-8 text-center text-slate-500">
                    No page views recorded. They are collected for signed-in
                    users from the release of 9 December 2026.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
