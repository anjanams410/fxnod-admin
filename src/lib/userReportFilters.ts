export const ACTIVITY_KINDS = [
  ["all", "Any activity"],
  ["sign_in", "Successful sign-in"],
  ["trade", "Trade submitted"],
  ["bot_run", "Bot run started"],
  ["checkout", "Package checkout"],
  ["wallet_action", "Wallet write request"],
  ["error", "API error"],
] as const;

export function reportParameters(input: {
  scope: "all" | "filtered"; search: string; state: string; activityKind: string;
  activeSince?: string; activeUntil?: string;
}) {
  return input.scope === "all" ? {} : {
    search: input.search.trim(), state: input.state, activity_kind: input.activityKind,
    active_since: input.activeSince, active_until: input.activeUntil,
  };
}
