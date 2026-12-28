export type ExternalPaymentState = "pending" | "confirmed" | "review" | "expired" | "cancelled";

export function externalPaymentState(input: {
  bookingStatus: string;
  paymentStatus: string;
  bookingExpiresAt?: string | null;
  intentStatus: string;
  intentExpiresAt?: string | null;
  now?: number;
}): ExternalPaymentState {
  const { bookingStatus, paymentStatus, intentStatus } = input;
  const now = input.now ?? Date.now();
  if (bookingStatus === "cancelled" || bookingStatus === "no_show" || intentStatus === "cancelled") return "cancelled";
  const paid = paymentStatus === "deposit_paid" || paymentStatus === "paid";
  if (paid && intentStatus === "paid" && ["confirmed", "checked_in", "completed"].includes(bookingStatus)) return "confirmed";
  if (bookingStatus !== "pending_deposit" || paymentStatus !== "deposit_due") return "review";
  if (intentStatus === "expired") return "expired";
  if (intentStatus !== "pending" && intentStatus !== "needs_review") return "review";
  const expiry = [input.bookingExpiresAt, input.intentExpiresAt].map(value => value ? Date.parse(value) : NaN);
  if (expiry.some(value => Number.isFinite(value) && value <= now)) return "expired";
  if (expiry.some(value => !Number.isFinite(value))) return "review";
  return intentStatus === "needs_review" ? "review" : "pending";
}
