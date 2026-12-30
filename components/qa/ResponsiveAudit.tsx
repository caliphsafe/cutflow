"use client";

import { useEffect, useRef, useState } from "react";
import DashboardPage from "@/app/dashboard/page";
import BookingsPage from "@/app/dashboard/bookings/page";
import ClientsPage from "@/app/dashboard/clients/page";
import ClientDetailPage from "@/app/dashboard/clients/[id]/page";
import PaymentsPage from "@/app/dashboard/payments/page";
import ConnectionsPage from "@/app/dashboard/connections/page";
import ReportsPage from "@/app/dashboard/reports/page";
import ServicesPage from "@/app/dashboard/services/page";
import ProductsPage from "@/app/dashboard/products/page";
import MediaPage from "@/app/dashboard/media/page";
import StorefrontPage from "@/app/dashboard/storefront/page";
import PoliciesPage from "@/app/dashboard/policies/page";
import SettingsPage from "@/app/dashboard/settings/page";
import SubscriptionPage from "@/app/dashboard/subscription/page";
import ReadinessPage from "@/app/dashboard/readiness/page";
import { DashboardShell } from "@/components/DashboardShell";
import { BookingWizard } from "@/components/BookingWizard";
import { StorefrontIdentity } from "@/components/StorefrontIdentity";
import { availability, bookings, customers, demoBarber, products, services, transactions } from "@/lib/demo-data";
import { storefrontTheme } from "@/lib/storefront-theme";

const screens = { overview: DashboardPage, bookings: BookingsPage, clients: ClientsPage, "client-detail": ClientDetailPage, payments: PaymentsPage, connections: ConnectionsPage, reports: ReportsPage, services: ServicesPage, products: ProductsPage, media: MediaPage, storefront: StorefrontPage, "storefront-populated": StorefrontPage, policies: PoliciesPage, settings: SettingsPage, subscription: SubscriptionPage, readiness: ReadinessPage };
const widths = [320, 360, 375, 390, 414, 430, 768, 820, 1024, 1280, 1440, 1920, 2560];
const allScreens = [...Object.keys(screens), "public-storefront"];
const fixtureProfile = { ...demoBarber, timezone: "America/New_York", depositCents: 1000, storefrontPublished: true, allowOnlineBalancePayment: true, allowCashPayment: true, profileImageUrl: "", coverImageUrl: "", shopImageUrl: "", logoImageUrl: "", galleryImageUrls: [] };
const policyFixture = { policy: { minimum_notice_minutes: 120, max_advance_days: 60, cancellation_window_hours: 24, reschedule_window_hours: 12, max_reschedules: 2, same_day_booking: true, customer_cancellation_enabled: true, customer_reschedule_enabled: true, retain_late_cancellation_deposit: true, retain_no_show_deposit: true, policy_text: "Your deposit reserves the appointment and is applied to your total." }, notifications: { customer_confirmation_email: true, reminder_24h_email: true, barber_new_booking_email: true }, blocks: [{ id: "fixture-block", reason: "Personal time", starts_at: "2027-01-12T15:00:00Z", ends_at: "2027-01-12T17:00:00Z" }], demo: true };

function FixtureFrame({ screen, accent }: { screen: string; accent: string }) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    const original = window.fetch;
    const recordError = (event: ErrorEvent | PromiseRejectionEvent) => {
      const message = "message" in event ? event.message : String(event.reason);
      document.documentElement.dataset.qaError = message;
    };
    window.addEventListener("error", recordError);
    window.addEventListener("unhandledrejection", recordError);
    const profile = { ...fixtureProfile, accent, ...(screen === "storefront-populated" ? {
      profileImageUrl: "data:image/svg+xml," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="240" height="360" viewBox="0 0 240 360"><rect width="240" height="360" fill="#dfe5e1"/><circle cx="120" cy="125" r="50" fill="#707b75"/><path d="M32 330v-44a88 88 0 0 1 176 0v44" fill="#707b75"/></svg>'),
      logoImageUrl: "/brand/primary-dark.svg"
    } : {}) };
    const resources: Record<string, unknown> = { profile, services, products, clients: customers, bookings, transactions, availability, setup: { steps: { profile: true, media: false, services: true, availability: true, payments: true, subscription: true }, ready: false, published: true }, subscription: { planCode: "pro", status: "active", hasBillingCustomer: true, hasSubscription: true } };
    window.fetch = async (input, init) => {
      const url = new URL(typeof input === "string" || input instanceof URL ? input : input.url, window.location.origin);
      // No fixture may call a real write, payment, authentication or external database API.
      if (url.origin !== window.location.origin || (init?.method || (input instanceof Request ? input.method : "GET")).toUpperCase() !== "GET") return Response.json({ error: "Preview only. External requests and writes are disabled." }, { status: 403 });
      if (!url.pathname.startsWith("/api/")) return original(input, init);
      if (url.pathname === "/api/dashboard/data") return Response.json({ data: resources[url.searchParams.get("resource") || ""] ?? null, demo: true });
      if (url.pathname === "/api/dashboard/policies") return Response.json(policyFixture);
      if (url.pathname === "/api/payments/connections") return Response.json({ primaryProvider: "stripe", connections: [{ provider: "stripe", label: "Stripe", description: "Optional card and wallet payments.", customerMethods: ["Cards", "Apple Pay"], status: "not_connected", chargesEnabled: false, payoutsEnabled: false, verificationStatus: "not_started", environmentReady: false }] });
      if (url.pathname === "/api/payments/external-methods") return Response.json({ methods: [], receivingReady: false });
      if (url.pathname === "/api/availability") return Response.json({ slots: ["10:00", "11:00", "13:00"] });
      return Response.json({ data: null, demo: true });
    };
    setMounted(true);
    return () => { window.fetch = original; window.removeEventListener("error", recordError); window.removeEventListener("unhandledrejection", recordError); };
  }, [accent, screen]);
  if (!mounted) return <p>Loading synthetic fixture...</p>;
  if (screen === "public-storefront") return <div data-qa-ready="true"><main className="storefront-site booking-first-storefront" style={storefrontTheme(accent)}><nav className="storefront-nav"><a className="storefront-wordmark" href="#booking"><span>{fixtureProfile.shopName}</span></a><div><a href="#visit">Visit</a><a className="button small" href="#booking">Book now</a></div></nav><div className="storefront-content"><StorefrontIdentity barber={fixtureProfile}/><section id="booking" className="storefront-booking"><BookingWizard embedded preview barber={{ ...fixtureProfile, accent }} serviceItems={services} productItems={products}/></section><section id="visit" className="storefront-visit"><div><h2>{fixtureProfile.displayName}</h2><p>{fixtureProfile.bio}</p><address>{fixtureProfile.address}, {fixtureProfile.city}</address><div className="storefront-contact"><a href={`tel:${fixtureProfile.phone}`}>{fixtureProfile.phone}</a><a href={`mailto:${fixtureProfile.email}`}>Email the shop</a></div></div></section></div></main></div>;
  const Screen = screens[screen as keyof typeof screens] || PoliciesPage;
  return <div data-qa-ready="true"><DashboardShell><Screen /></DashboardShell></div>;
}

type AuditResult = { screen: string; width: number; issues: string[] };

function measure(frame: HTMLIFrameElement, screen: string, width: number): AuditResult {
  const doc = frame.contentDocument;
  const view = frame.contentWindow;
  if (!doc || !view || !doc.querySelector("[data-qa-ready]")) return { screen, width, issues: ["Fixture failed to render"] };
  const issues: string[] = [];
  const root = doc.documentElement;
  if (root.dataset.qaError) issues.push(`Runtime error: ${root.dataset.qaError}`);
  if (Math.max(root.scrollWidth, doc.body.scrollWidth) > width + 2) issues.push(`Page overflow: ${Math.max(root.scrollWidth, doc.body.scrollWidth)}px`);
  const cards = Array.from(doc.querySelectorAll<HTMLElement>(".dashboard-card, .glass-card"));
  for (const card of cards) {
    if (!card.getBoundingClientRect().width) continue;
    const rect = card.getBoundingClientRect();
    if (rect.right > width + 2 || rect.left < -2) issues.push(`Card outside viewport: ${card.className}`);
  }
  if (screen === "policies") {
    const card = doc.querySelector<HTMLElement>(".policy-card");
    if (!card || parseFloat(view.getComputedStyle(card).paddingLeft) < 14) issues.push("Policy card has missing padding");
  }
  if (screen === "storefront" || screen === "storefront-populated") {
    const uploads = Array.from(doc.querySelectorAll<HTMLElement>(".storefront-inline-upload-grid > .media-uploader"));
    if (uploads.length !== 2) issues.push("Identity uploaders missing");
    else {
      const [a, b] = uploads.map((upload) => upload.getBoundingClientRect());
      if (a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top) issues.push("Logo and profile uploader overlap");
      if (width <= 760 && b.top < a.bottom) issues.push("Mobile uploaders do not stack");
      if (Math.min(a.width, b.width) < 130) issues.push("Uploader too narrow");
      if (screen === "storefront-populated" && uploads.some((upload) => !upload.querySelector<HTMLImageElement>("img")?.naturalWidth)) issues.push("Uploaded image did not render");
    }
  }
  for (const element of Array.from(doc.querySelectorAll<HTMLElement>(".policy-card, .form-grid, .storefront-inline-upload-grid, .media-uploader, .page-header"))) {
    if (element.clientWidth && element.scrollWidth > element.clientWidth + 3 && !["auto", "scroll"].includes(view.getComputedStyle(element).overflowX)) issues.push(`Internal overflow: ${element.className}`);
  }
  if (width <= 760) {
    for (const control of Array.from(doc.querySelectorAll<HTMLElement>(".media-uploader-actions button, .sticky-save-bar .button"))) {
      const rect = control.getBoundingClientRect();
      if (rect.width && (rect.width < 43.5 || rect.height < 43.5)) issues.push("Upload or save control below 44px");
    }
  }
  return { screen, width, issues: [...new Set(issues)] };
}

export function ResponsiveAudit({ frame, screen, accent }: { frame: boolean; screen: string; accent: string }) {
  if (frame) return <FixtureFrame screen={screen} accent={accent}/>;
  return <AuditRunner />;
}

function AuditRunner() {
  const hidden = useRef<HTMLDivElement>(null);
  const [results, setResults] = useState<AuditResult[]>([]);
  const [running, setRunning] = useState(false);
  const [selected, setSelected] = useState("policies");
  const [width, setWidth] = useState(390);
  const [accent, setAccent] = useState("#715AA8");
  const frameUrl = (name: string, color = accent) => `/qa-preview/customer-1?frame=1&screen=${encodeURIComponent(name)}&accent=${encodeURIComponent(color)}`;
  async function run() {
    if (running || !hidden.current) return;
    setRunning(true); setResults([]);
    const tasks = allScreens.flatMap((name) => widths.map((size) => ({ name, size })));
    const audit = async ({ name, size }: { name: string; size: number }) => {
      const iframe = document.createElement("iframe");
      iframe.title = `Audit ${name} at ${size}px`;
      iframe.style.cssText = `width:${size}px;height:1000px;border:0;display:block;`;
      iframe.src = frameUrl(name, "#715AA8");
      hidden.current?.appendChild(iframe);
      const deadline = Date.now() + 10000;
      while (Date.now() < deadline) {
        await new Promise((resolve) => setTimeout(resolve, 150));
        const doc = iframe.contentDocument;
        if (doc?.querySelector("[data-qa-ready]")) {
          await new Promise((resolve) => setTimeout(resolve, 350));
          if (doc.querySelector("h1") && !doc.querySelector(".loading-card")) break;
        }
      }
      const result = measure(iframe, name, size);
      iframe.remove();
      setResults((current) => [...current, result]);
    };
    for (let index = 0; index < tasks.length; index += 6) await Promise.all(tasks.slice(index, index + 6).map(audit));
    setRunning(false);
  }
  const failures = results.filter((result) => result.issues.length);
  return <main style={{ padding: 20, maxWidth: 1600, margin: "auto", color: "#111", background: "#fff", minHeight: "100vh" }}><h1>CutFlow responsive QA fixtures</h1><p>Preview-only, synthetic data. No live records or API writes are accessible here.</p><div style={{ display: "flex", flexWrap: "wrap", gap: 12, alignItems: "end" }}><label><span>Screen</span><select value={selected} onChange={(event) => setSelected(event.target.value)}>{allScreens.map((name) => <option key={name}>{name}</option>)}</select></label><label><span>Width</span><select value={width} onChange={(event) => setWidth(Number(event.target.value))}>{widths.map((size) => <option key={size} value={size}>{size}px</option>)}</select></label><label><span>Accent</span><input type="color" value={accent} onChange={(event) => setAccent(event.target.value)}/></label><button className="button" onClick={run} disabled={running}>{running ? "Running geometry audit" : `Run all ${allScreens.length * widths.length} geometry checks`}</button></div><p role="status">{results.length} of {allScreens.length * widths.length} cases checked. {failures.length} flagged.</p>{failures.length > 0 && <ul>{failures.map((item) => <li key={`${item.screen}-${item.width}`}>{item.screen} at {item.width}px: {item.issues.join("; ")}</li>)}</ul>}<div style={{ maxWidth: "100%", overflow: "auto", border: "1px solid #bbb", marginTop: 18 }}><iframe title="Responsive fixture preview" src={frameUrl(selected)} style={{ width, height: 1050, border: 0, display: "block" }}/></div><div ref={hidden} aria-hidden="true" style={{ position: "fixed", left: -30000, top: 0, width: 3000, pointerEvents: "none" }}/></main>;
}
