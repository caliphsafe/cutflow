export type ExternalDepositState = "pending" | "confirmed" | "unavailable";

// Payment must be explicitly recorded and the appointment must still be valid.
export function externalDepositState(status: string, paymentStatus: string): ExternalDepositState {
  if (["cancelled", "no_show"].includes(status) || paymentStatus === "refunded") return "unavailable";
  if (["confirmed", "checked_in", "completed"].includes(status) && ["deposit_paid", "paid"].includes(paymentStatus)) return "confirmed";
  if (status === "pending_deposit" && paymentStatus === "deposit_due") return "pending";
  return "unavailable";
}
