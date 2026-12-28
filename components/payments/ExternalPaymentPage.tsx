"use client";

import { CalendarDays, CheckCircle2, Copy, ExternalLink, LoaderCircle, MapPin, Scissors, ShieldCheck, WalletCards } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { money } from "@/lib/format";
import { directPaymentLink } from "@/lib/payments/direct-payment-link";
import type { ExternalPaymentState } from "@/lib/payments/external-payment-state";

const providerCopy: Record<string, string> = {
  cash_app: "Pay directly into your barber’s Cash App account. Include your booking code in the payment note so your deposit can be matched.",
  venmo: "Open Venmo, pay your barber’s Business Profile, and include the booking code in the payment note.",
};

function humanDate(value: string) {
  if (!value) return "";
  const date = new Date(`${value}T12:00:00`);
  return new Intl.DateTimeFormat("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric" }).format(date);
}

function humanTime(value: string) {
  if (!value) return "";
  const [hour, minute] = value.split(":").map(Number);
  const date = new Date();
  date.setHours(hour, minute, 0, 0);
  return new Intl.DateTimeFormat("en-US", { hour: "numeric", minute: "2-digit" }).format(date);
}

type ExternalPaymentPageProps = {
  token: string;
  bookingCode: string;
  customerName: string;
  amountCents: number;
  barberName: string;
  shopName: string;
  provider: string;
  label: string;
  accountHandle: string;
  paymentUrl: string;
  initialState: ExternalPaymentState;
  serviceName: string;
  appointmentDate: string;
  appointmentTime: string;
  address: string;
  city: string;
};

export function ExternalPaymentPage(props: ExternalPaymentPageProps) {
  const [state, setState] = useState(props.initialState);
  const [copied, setCopied] = useState("");
  const [copyError, setCopyError] = useState("");
  const [manualCopy, setManualCopy] = useState(false);
  const [pollError, setPollError] = useState("");
  const [checking, setChecking] = useState(false);
  const requestInFlight = useRef<AbortController | null>(null);
  const paymentLink = directPaymentLink(props);
  const confirmed = state === "confirmed";
  const canPoll = state === "pending" || state === "review";

  const checkPayment = useCallback(async () => {
    if (requestInFlight.current) return;
    const controller = new AbortController();
    requestInFlight.current = controller;
    setChecking(true);
    const timeout = window.setTimeout(() => controller.abort(), 10000);
    try {
      const response = await fetch(`/api/payments/external/status?token=${encodeURIComponent(props.token)}`, { cache: "no-store", signal: controller.signal });
      if (response.status === 404 || response.status === 400) {
        setState("review");
        setPollError("This payment link is no longer available. Contact your barber for help.");
        return;
      }
      if (!response.ok) throw new Error("Status unavailable");
      const data = await response.json();
      if (!["pending", "confirmed", "review", "expired", "cancelled"].includes(data.state)) throw new Error("Unknown status");
      setState(data.state);
      setPollError("");
    } catch {
      setPollError("Payment status is temporarily unavailable. Check again before sending a payment.");
    } finally {
      window.clearTimeout(timeout);
      if (requestInFlight.current === controller) requestInFlight.current = null;
      setChecking(false);
    }
  }, [props.token]);

  useEffect(() => {
    if (!canPoll) return;
    const checkVisible = () => { if (document.visibilityState === "visible") void checkPayment(); };
    checkVisible();
    const timer = window.setInterval(checkVisible, 3500);
    window.addEventListener("focus", checkVisible);
    document.addEventListener("visibilitychange", checkVisible);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener("focus", checkVisible);
      document.removeEventListener("visibilitychange", checkVisible);
    };
  }, [checkPayment, canPoll]);

  async function copy(value: string, label: string) {
    if (!value) return false;
    try {
      await navigator.clipboard.writeText(value);
      setCopied(label);
      setCopyError("");
      window.setTimeout(() => setCopied(""), 1600);
      return true;
    } catch {
      setCopyError("Your browser couldn’t copy this automatically. Select and copy the value shown above.");
      return false;
    }
  }

  async function openPayment() {
    if (state !== "pending" || pollError) return;
    if (await copy(props.bookingCode, "code")) {
      window.location.href = paymentLink.url;
    } else {
      setManualCopy(true);
    }
  }

  if (confirmed) {
    const location = [props.address, props.city].filter(Boolean).join(", ");
    return <main className="external-pay-page">
      <section className="external-pay-card confirmed booking-confirmation-card">
        <CheckCircle2 className="confirmation-check" />
        <h1>Booking confirmed</h1>
        <p>You’re booked, {props.customerName.split(" ")[0]}.</p>

        <div className="onpage-confirmation-summary">
          <div><Scissors /><span><small>Service</small><b>{props.serviceName || "Appointment"}</b></span></div>
          <div><CalendarDays /><span><small>Date and time</small><b>{humanDate(props.appointmentDate)}</b><em>{humanTime(props.appointmentTime)}</em></span></div>
          <div><WalletCards /><span><small>Deposit paid</small><b>{money(props.amountCents)} ({props.label})</b></span></div>
          <div><ShieldCheck /><span><small>Booking code</small><b>{props.bookingCode}</b></span></div>
          {location && <div><MapPin /><span><small>Location</small><b>{props.shopName || props.barberName}</b><em>{location}</em></span></div>}
        </div>

        <div className="confirmation-barber-note">
          <CheckCircle2 />
          <span><b>Your appointment is confirmed.</b><small>View your appointment for the latest details.</small></span>
        </div>

        {copyError && <p className="form-error" role="alert">{copyError}</p>}
        <div className="confirmation-actions">
          <Link className="button" href={`/manage/${props.token}`}>View appointment</Link>
          <button className="button secondary" onClick={() => copy(props.bookingCode, "confirmation-code")}><Copy /> {copied === "confirmation-code" ? "Copied" : "Copy booking code"}</button>
        </div>
        <small className="confirmation-save-note">Keep this page open, bookmark it, or take a screenshot for your records.</small>
      </section>
    </main>;
  }

  if (state !== "pending") return <main className="external-pay-page"><section className="external-pay-card">
    <h1>{state === "expired" ? "Reservation expired" : state === "cancelled" ? "Appointment unavailable" : "Payment needs review"}</h1>
    <p>{state === "expired" ? "Your reservation is no longer held. If you already paid, contact your barber before booking again." : state === "cancelled" ? "This appointment is no longer active. Contact your barber if you sent a payment." : "Your deposit or appointment needs to be checked. Contact your barber if you already paid."}</p>
    <p>Do not send another payment.</p><div className="external-pay-details"><div><span>Booking code</span><strong>{props.bookingCode}</strong></div></div>
    {pollError && <p className="form-error" role="status">{pollError}</p>}
    {state !== "cancelled" && <button className="button" disabled={checking} onClick={() => void checkPayment()}>{checking ? "Checking…" : "Check payment"}</button>}
    <Link className="button secondary" href={`/manage/${props.token}`}>View appointment</Link>
  </section></main>;

  return <main className="external-pay-page"><section className="external-pay-card"><div className={`external-provider-mark ${props.provider}`}>{props.provider === "cash_app" ? "$" : "V"}</div><h1>Pay {money(props.amountCents)} with {props.label}.</h1><p>{providerCopy[props.provider]}</p>
    <div className="external-pay-details">
      <div><span>Amount</span><strong>{money(props.amountCents)}</strong><button onClick={() => copy((props.amountCents / 100).toFixed(2), "amount")}><Copy/> {copied === "amount" ? "Copied" : "Copy"}</button></div>
      <div><span>Recipient</span><strong>{props.accountHandle || props.barberName}</strong><button onClick={() => copy(props.accountHandle, "account")}><Copy/> {copied === "account" ? "Copied" : "Copy"}</button></div>
      <div className="booking-code-row"><span>Payment note</span><strong>{props.bookingCode}</strong><button onClick={() => copy(props.bookingCode, "code")}><Copy/> {copied === "code" ? "Copied" : "Copy"}</button></div>
    </div>
    
    <button className="button external-pay-open" disabled={Boolean(pollError)} onClick={openPayment}>Copy booking code & open {props.label} <ExternalLink/></button>
    <small className="external-open-hint">{paymentLink.prefillsAmount
      ? `We’ll open Cash App with the recipient and ${money(props.amountCents)} in the payment link, and copy your booking code. Check the recipient and amount, paste the code into the payment note, then tap Pay.`
      : `Your booking code is copied automatically. In ${props.label}, enter ${money(props.amountCents)}, paste the code into the payment note, and send.`}</small>
    {copyError && <p className="form-error" role="alert">{copyError}</p>}
    {manualCopy && !pollError && <div><label htmlFor="manual-booking-code">Copy booking code</label><input id="manual-booking-code" readOnly value={props.bookingCode} onFocus={(event) => event.currentTarget.select()} /><a className="button secondary" href={paymentLink.url}>Open {props.label} <ExternalLink/></a></div>}
    <div className="external-waiting" role="status"><LoaderCircle className="spin" aria-hidden="true"/><span><b>Waiting for payment</b><small>Return here after paying to check your booking.</small></span></div>
    {pollError && <p className="form-error" role="status">{pollError}</p>}
    <button className="button secondary" disabled={checking} onClick={() => void checkPayment()}>{checking ? "Checking…" : "Check payment"}</button>
    <p className="external-safety">Do not pay twice if confirmation is delayed. Your appointment stays pending until the deposit is matched, and your barber can verify it if needed.</p>
  </section></main>;
}
