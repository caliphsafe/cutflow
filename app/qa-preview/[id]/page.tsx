import { notFound } from "next/navigation";
import { ResponsiveAudit } from "@/components/qa/ResponsiveAudit";

export const dynamic = "force-dynamic";

// This route is exclusively for an isolated Vercel preview (or local dev).
// It never renders a real dashboard, and intentionally does not grant access.
export default async function QAResponsivePage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  if (process.env.VERCEL_ENV !== "preview" && process.env.NODE_ENV !== "development") notFound();
  const query = await searchParams;
  return <ResponsiveAudit frame={query.frame === "1"} screen={query.screen || "policies"} accent={query.accent || "#715AA8"} />;
}
