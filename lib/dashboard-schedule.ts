export type ScheduleItem = { status: string; startsAt: string; endsAt: string; paymentStatus: string; depositCents: number; balanceCents: number };

export function businessTimezone(value?: string) {
  if (value) {
    try { new Intl.DateTimeFormat("en-US", { timeZone: value }); return value; } catch {}
  }
  return Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
}

function dateKey(date: Date, timezone: string) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: timezone, year: "numeric", month: "2-digit", day: "2-digit" }).format(date);
}

export function summarizeSchedule<T extends ScheduleItem>(bookings: T[], now: Date, timezone: string) {
  const active = new Set(["pending_deposit", "confirmed", "checked_in"]);
  const todayKey = dateKey(now, timezone);
  const valid = bookings.filter(b => Number.isFinite(Date.parse(b.startsAt)) && Number.isFinite(Date.parse(b.endsAt)));
  const today = valid.filter(b => b.status !== "cancelled" && b.status !== "no_show" && dateKey(new Date(b.startsAt), timezone) === todayKey);
  const upcoming = valid.filter(b => active.has(b.status) && Date.parse(b.endsAt) >= now.getTime())
    .sort((a, b) => Date.parse(a.startsAt) - Date.parse(b.startsAt));
  const pendingDeposits = upcoming.filter(b => b.status === "pending_deposit" && b.paymentStatus === "deposit_due").length;
  const openBalances = valid.filter(b => ["confirmed", "checked_in", "completed"].includes(b.status) && b.paymentStatus === "deposit_paid")
    .reduce((sum, b) => sum + Math.max(0, b.balanceCents), 0);
  return { today, upcoming, pendingDeposits, openBalances };
}
