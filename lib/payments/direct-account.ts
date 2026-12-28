export type DirectProvider = "cash_app" | "venmo";
export function isDirectProvider(provider: unknown): provider is DirectProvider {
  return provider === "cash_app" || provider === "venmo";
}
export function directAccountHandle(provider: DirectProvider, value: string): string | null {
  const handle = value.trim().replace(provider === "cash_app" ? /^\$/ : /^@/, "");
  if (provider === "cash_app") return /^[a-z0-9]{1,20}$/i.test(handle) && /[a-z]/i.test(handle) ? handle : null;
  return /^[a-z0-9_-]{1,30}$/i.test(handle) ? handle : null;
}
export function directAccountLink(provider: DirectProvider, accountHandle: string, amountCents: number) {
  const handle = directAccountHandle(provider, accountHandle);
  if (!handle || !Number.isSafeInteger(amountCents) || amountCents <= 0) return null;
  return provider === "cash_app"
    ? { url: `https://cash.app/$${handle}/${(amountCents / 100).toFixed(2)}`, prefillsAmount: true }
    : { url: `https://venmo.com/u/${handle}`, prefillsAmount: false };
}
export function directMethodReady(method: { provider: unknown; account_handle?: string | null; enabled?: boolean }) {
  return method.enabled === true && isDirectProvider(method.provider) && !!directAccountHandle(method.provider, method.account_handle || "");
}
