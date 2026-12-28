"use client";

import Link from "next/link";
import { ArrowRight, CalendarCheck2, CircleDollarSign, Plus, UserPlus } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { StatusPill } from "@/components/StatusPill";
import { LaunchReadiness } from "@/components/LaunchReadiness";
import { initials, money } from "@/lib/format";
import { businessTimezone, summarizeSchedule } from "@/lib/dashboard-schedule";
import type { Booking, Customer, Product } from "@/lib/types";
import styles from "./overview.module.css";

type Profile = { displayName?: string; timezone?: string };
type Overview = { profile: Profile; bookings: Booking[]; clients: Customer[]; products: Product[]; demo: boolean };

async function resource(name: string, signal: AbortSignal) {
  const response = await fetch(`/api/dashboard/data?resource=${name}`, { cache: "no-store", signal });
  if (!response.ok) throw new Error("Could not load dashboard data.");
  const payload = await response.json();
  if (payload.error || payload.data == null) throw new Error("Could not load dashboard data.");
  return payload;
}

export default function DashboardPage() {
  const [overview, setOverview] = useState<Overview | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [now, setNow] = useState(() => new Date());
  const retry = useCallback(() => setAttempt(value => value + 1), []);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError(false);
    Promise.all(["profile", "bookings", "clients", "products"].map(name => resource(name, controller.signal)))
      .then(([profile, bookings, clients, products]) => {
        if (controller.signal.aborted) return;
        if (![bookings.data, clients.data, products.data].every(Array.isArray)) throw new Error("Invalid dashboard data.");
        setOverview({ profile: profile.data, bookings: bookings.data, clients: clients.data, products: products.data, demo: Boolean(profile.demo) });
        setNow(new Date());
      })
      .catch(() => { if (!controller.signal.aborted) setError(true); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [attempt]);

  useEffect(() => {
    const refresh = () => setNow(new Date());
    const timer = window.setInterval(refresh, 60_000);
    window.addEventListener("focus", refresh);
    return () => { window.clearInterval(timer); window.removeEventListener("focus", refresh); };
  }, []);

  if (loading && !overview) return <div className="dashboard-page" aria-busy="true"><h1>Overview</h1><section className="dashboard-card"><p role="status">Loading appointments…</p></section></div>;
  if (error || !overview) return <div className="dashboard-page"><h1>Overview</h1><section className="dashboard-card"><p role="alert">Your dashboard could not load. Try again.</p><button className="button" onClick={retry} disabled={loading}>{loading ? "Retrying…" : "Try again"}</button></section></div>;

  const timezone = businessTimezone(overview.profile.timezone);
  const dateFormatter = new Intl.DateTimeFormat("en-US", { timeZone: timezone, weekday: "short", month: "short", day: "numeric" });
  const timeFormatter = new Intl.DateTimeFormat("en-US", { timeZone: timezone, hour: "numeric", minute: "2-digit" });
  const { today, upcoming, pendingDeposits, openBalances } = summarizeSchedule(overview.bookings, now, timezone);
  const nextBooking = upcoming.find(b => b.status === "confirmed" || b.status === "checked_in");
  const nextClient = nextBooking ? overview.clients.find(c => c.id === nextBooking.customerId) : undefined;
  const lowStock = overview.products.filter(p => p.active && p.inventory < 7).sort((a, b) => a.inventory - b.inventory);

  return <div className={`dashboard-page ${styles.page}`}>
    <header className="page-header">
      <div><h1>Overview</h1><p>{dateFormatter.format(now)}</p></div>
      <div className="page-actions"><Link className="button secondary" href="/dashboard/clients"><UserPlus aria-hidden="true"/> Add client</Link><Link className="button" href="/dashboard/bookings"><Plus aria-hidden="true"/> Add booking</Link></div>
    </header>
    {overview.demo && <p className={styles.notice} role="status">Sample workspace. Finish setup to view your live business.</p>}
    <section className={styles.summary} aria-label="Today's schedule">
      <div><span>Today's appointments</span><strong>{today.length}</strong></div>
      {pendingDeposits > 0 && <Link href="/dashboard/bookings"><span>Pending deposits</span><strong>{pendingDeposits}</strong></Link>}
      {openBalances > 0 && <Link href="/dashboard/payments"><span>Outstanding balances</span><strong>{money(openBalances)}</strong></Link>}
    </section>
    <section className={styles.grid}>
      <article className="dashboard-card">
        <header className={styles.heading}><h2>Upcoming appointments</h2><Link href="/dashboard/bookings">Calendar <ArrowRight aria-hidden="true"/></Link></header>
        {upcoming.length ? <ul className={styles.appointments}>{upcoming.slice(0, 6).map(booking => <li key={booking.id}>
          <time dateTime={booking.startsAt}><b>{timeFormatter.format(new Date(booking.startsAt))}</b><small>{dateFormatter.format(new Date(booking.startsAt))}</small></time>
          <span className="avatar" aria-hidden="true">{initials(booking.customerName)}</span>
          <div className={styles.client}><b>{booking.customerName}</b><span>{booking.serviceName}</span></div>
          <div className={styles.payment}><StatusPill status={booking.paymentStatus}/>{booking.balanceCents > 0 && booking.paymentStatus !== "paid" && <small>{money(booking.balanceCents)} balance</small>}</div>
        </li>)}</ul> : <div className={styles.empty}><CalendarCheck2 aria-hidden="true"/><p>No upcoming appointments.</p></div>}
      </article>
      <aside className={styles.side}>
        {nextClient && <article className="dashboard-card">
          <header className={styles.heading}><h2>Next client</h2><Link href={`/dashboard/clients/${nextClient.id}`}>Profile <ArrowRight aria-hidden="true"/></Link></header>
          <div className={styles.nextClient}><span className="avatar" aria-hidden="true">{initials(nextClient.name)}</span><b>{nextClient.name}</b></div>
          {nextClient.preferredStyle || nextClient.lastRequest?.desiredStyle ? <p>{nextClient.lastRequest?.desiredStyle || nextClient.preferredStyle}</p> : null}
          {nextClient.lastRequest?.referenceNote || nextClient.notes ? <p>{nextClient.lastRequest?.referenceNote || nextClient.notes}</p> : null}
        </article>}
        <article className="dashboard-card"><header className={styles.heading}><h2>Business</h2></header><nav className={styles.links} aria-label="Business actions"><Link href="/dashboard/payments">Record payment <ArrowRight aria-hidden="true"/></Link><Link href="/dashboard/reports"><span><CircleDollarSign aria-hidden="true"/> Revenue and reports</span><ArrowRight aria-hidden="true"/></Link><Link href="/dashboard/connections">Payment methods <ArrowRight aria-hidden="true"/></Link></nav></article>
        {lowStock.length > 0 && <article className="dashboard-card"><header className={styles.heading}><h2>Low stock</h2><Link href="/dashboard/products">Products <ArrowRight aria-hidden="true"/></Link></header><ul className={styles.stock}>{lowStock.slice(0, 5).map(product => <li key={product.id}><span>{product.name}</span><b>{product.inventory} left</b></li>)}</ul></article>}
      </aside>
    </section>
    <LaunchReadiness/>
  </div>;
}
