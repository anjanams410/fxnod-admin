"use client";
import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { commerceApi, errorMessage } from "@/services/commerceApi";

const settingsKey = ["admin-commerce-settings"];

/** Turns plans on or off for every customer, after a second, explicit press. */
export function PlansSwitch() {
  const client = useQueryClient();
  const settings = useQuery({
    queryKey: settingsKey,
    queryFn: commerceApi.settings,
  });
  const [confirming, setConfirming] = useState(false);
  const save = useMutation({
    mutationFn: commerceApi.setPlansEnabled,
    onSuccess: (saved) => {
      client.setQueryData(settingsKey, saved);
      void client.invalidateQueries({ queryKey: ["admin-commerce-audit"] });
      setConfirming(false);
      toast.success(
        saved.plans_enabled ? "Plans are on" : "Plans are off. Tools are open",
      );
    },
  });

  if (settings.isError)
    return (
      <div
        role="alert"
        className="rounded-2xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-700"
      >
        Could not read whether plans are on.{" "}
        <button onClick={() => settings.refetch()} className="underline">
          Retry
        </button>
      </div>
    );
  if (!settings.data)
    return (
      <p className="rounded-2xl border border-slate-200 bg-white p-5 text-sm text-slate-600">
        Loading plan status…
      </p>
    );

  const on = settings.data.plans_enabled;
  return (
    <section
      aria-labelledby="plans-switch-title"
      className={`rounded-2xl border p-5 ${on ? "border-slate-200 bg-white" : "border-amber-500/50 bg-amber-50"}`}
    >
      <div className="flex items-center justify-between gap-4">
        <div>
          <h2
            id="plans-switch-title"
            className="font-semibold text-slate-900"
          >
            Price plans are {on ? "on" : "off"}
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            {on
              ? "Customers need a plan to use a tool."
              : "Every published tool is open to every customer, on demo and real accounts. Nothing can be bought."}
          </p>
          {settings.data.updated_at && (
            <p className="mt-1 text-xs text-slate-500">
              Last changed{" "}
              {new Date(settings.data.updated_at).toLocaleString()}
            </p>
          )}
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={on}
          aria-labelledby="plans-switch-title"
          disabled={save.isPending}
          onClick={() => {
            save.reset();
            setConfirming(true);
          }}
          className="flex h-11 w-14 shrink-0 items-center justify-center disabled:opacity-50"
        >
          <span
            className={`flex h-7 w-12 items-center rounded-full p-1 transition-colors ${on ? "bg-emerald-600" : "bg-slate-400"}`}
          >
            <span
              className={`h-5 w-5 rounded-full bg-white transition-transform ${on ? "translate-x-5" : ""}`}
            />
          </span>
        </button>
      </div>
      {confirming && (
        <div className="mt-4 border-t border-slate-200 pt-4">
          <p className="text-sm text-slate-800">
            {on
              ? "Turn plans off? Every published tool opens for free at once, including bots on real accounts, and checkout stops. Prices and plans already bought are kept, but time on them keeps running."
              : "Turn plans on? Customers without a plan lose access at once, and their running bots pause before the next trade. Offers go back on sale at their current prices."}
          </p>
          {save.isError && (
            <p role="alert" className="mt-2 text-sm text-red-700">
              {errorMessage(save.error)}
            </p>
          )}
          <div className="mt-3 flex flex-wrap gap-2">
            <button
              type="button"
              disabled={save.isPending}
              onClick={() => save.mutate(!on)}
              className="min-h-11 rounded-xl bg-gold px-4 text-sm font-semibold text-slate-900 disabled:opacity-50"
            >
              {save.isPending
                ? "Saving…"
                : on
                  ? "Turn plans off"
                  : "Turn plans on"}
            </button>
            <button
              type="button"
              disabled={save.isPending}
              onClick={() => setConfirming(false)}
              className="min-h-11 rounded-xl border border-slate-300 px-4 text-sm text-slate-900"
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
