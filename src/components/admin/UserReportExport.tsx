"use client";
import { useState } from "react";
import { api } from "@/services/api";
import { activityDateRange, activityDateRangeError } from "@/lib/activityDateRange";
import { reportParameters } from "@/lib/userReportFilters";

export function UserReportExport(props: {
  search: string; state: string; activityKind: string; activeFrom: string; activeTo: string;
  matchingCount?: number; totalCount?: number;
}) {
  const [scope, setScope] = useState<"all" | "filtered">("filtered");
  const [format, setFormat] = useState("docx");
  const [details, setDetails] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const dateError = scope === "filtered" ? activityDateRangeError(props.activeFrom, props.activeTo) : undefined;
  async function download() {
    if (busy || dateError) return;
    setBusy(true); setError("");
    try {
      const range = scope === "filtered" ? activityDateRange(props.activeFrom, props.activeTo) : {};
      const response = await api.get<Blob>("/api/v1/admin/users/reports/export", {
        params: { ...reportParameters({ scope, search: props.search, state: props.state,
          activityKind: props.activityKind, activeSince: range.active_since, activeUntil: range.active_until }),
          file_format: format, include_details: details,
          timezone_name: Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC" },
        responseType: "blob", timeout: 180000,
      });
      const url = URL.createObjectURL(response.data);
      const link = document.createElement("a");
      link.href = url; link.download = `fxnod-users-${scope}-${new Date().toISOString().slice(0,10)}.${format}`;
      document.body.appendChild(link); link.click(); link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 60000);
    } catch (err: unknown) {
      const data = (err as { response?: { data?: unknown } }).response?.data;
      let message = "Report could not be downloaded. Please retry or choose a shorter date range.";
      if (data instanceof Blob) {
        try { const body = JSON.parse(await data.text()); if (typeof body.detail === "string") message = body.detail; } catch {}
      }
      setError(message);
    } finally { setBusy(false); }
  }
  return <section className="rounded-2xl border bg-white p-5 space-y-4" aria-label="Download user report">
    <div><h2 className="font-semibold">Download user report</h2>
      <p className="mt-1 text-sm text-slate-500">Individual activity, trading and wallet summaries for every matching account, across all pages.</p></div>
    <div className="flex flex-wrap items-end gap-3">
      <label className="grid gap-1 text-xs font-medium text-slate-500">Users
        <select aria-label="Report users" value={scope} onChange={e=>setScope(e.target.value as "all" | "filtered")} disabled={busy} className="border rounded-xl p-3 text-sm text-slate-800">
          <option value="filtered">Current filters{props.matchingCount !== undefined ? ` (${props.matchingCount})` : ""}</option>
          <option value="all">All users{props.totalCount !== undefined ? ` (${props.totalCount})` : ""}</option>
        </select></label>
      <label className="grid gap-1 text-xs font-medium text-slate-500">File format
        <select aria-label="Report format" value={format} onChange={e=>setFormat(e.target.value)} disabled={busy} className="border rounded-xl p-3 text-sm text-slate-800">
          <option value="docx">Word document (.docx)</option><option value="html">Printable report (.html / Save as PDF)</option>
          <option value="csv">User summary (.csv)</option><option value="json">Report data (.json)</option>
        </select></label>
      <label className="flex items-center gap-2 text-sm py-3"><input type="checkbox" checked={details} onChange={e=>setDetails(e.target.checked)} disabled={busy || format === "csv" || format === "json"} />Include transaction and trading records</label>
      <button type="button" onClick={download} disabled={busy || !!dateError} className="rounded-xl bg-slate-900 text-white px-5 py-3 text-sm font-semibold disabled:opacity-40">{busy ? "Preparing report…" : "Download report"}</button>
    </div>
    <p className="text-xs text-slate-500">Filters select users by recorded activity. Dated records in the report use that same period; balances, connections and memberships show current account context. Free trials are separate from paid purchases. API requests include automatic polling and are not a click count. JSON includes the collected records. Open the HTML report to print or save as PDF.</p>
    {dateError && <p role="alert" className="text-sm text-red-700">{dateError}</p>}
    {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
  </section>;
}
