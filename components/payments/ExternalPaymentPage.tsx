"use client";

import { CalendarDays, CheckCircle2, Copy, ExternalLink, LoaderCircle, MapPin, Scissors, ShieldCheck, WalletCards } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import type { ExternalDepositState } from "@/lib/payments/external-status";
import { money } from "@/lib/format";
import { directPaymentLink } from "@/lib/payments/direct-payment-link";

const providerCopy: Record<string, string> = {
  cash_app: "Pay directly into your barber’s Cash App account. Include your booking code in the payment note so your deposit can be matched.",
  venmo: "Open Venmo, pay your barber’s Business Profile, and include the booking reference in the payment note.",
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
  initialState: ExternalDepositState;
  serviceName: string;
  appointmentDate: string;
  appointmentTime: string;
  address: string;
  city: string;
};

export function ExternalPaymentPage(props: ExternalPaymentPageProps) {
  const [state, setState] = useState(props.initialState);
  const [statusError, setStatusError] = useState(false);
  const checking = useRef(false);
  const confirmed = state === "confirmed";
  const [copied, setCopied] = useState("");
  const [copyError, setCopyError] = useState("");
  const [manualCopy, setManualCopy] = useState(false);
  const paymentLink = directPaymentLink(props);

  const checkPayment = useCallback(async (signal?: AbortSignal) => {
    if (state !== "pending" || checking.current) return;
    checking.current = true;
    try {
      const response = await fetch(`/api/payments/external/status?token=${encodeURIComponent(props.token)}`, { cache: "no-store", signal });
      if (signal?.aborted) return;
      if (response.status === 404 || response.status === 400) { setState("unavailable"); return; }
      if (!response.ok) throw new Error("Status unavailable");
      const data = await response.json();
      if (signal?.aborted) return;
      if (!["pending", "confirmed", "unavailable"].includes(data.state)) throw new Error("Invalid status");
      setState(data.state);
      setStatusError(false);
    } catch {
      if (!signal?.aborted) setStatusError(true);
    } finally { checking.current = false; }
  }, [state, props.token]);

  useEffect(() => {
    if (state !== "pending") return;
    const controller = new AbortController();
    const poll = () => { if (document.visibilityState === "visible") void checkPayment(controller.signal); };
    poll();
    const timer = window.setInterval(poll, 3500);
    window.addEventListener("focus", poll);
    document.addEventListener("visibilitychange", poll);
    return () => {
      controller.abort();
      window.clearInterval(timer);
      window.removeEventListener("focus", poll);
      document.removeEventListener("visibilitychange", poll);
    };
  }, [checkPayment, state]);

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
    if (await copy(props.bookingCode, "code")) {
      window.location.href = paymentLink.url;
    } else {
      setManualCopy(true);
    }
  }

  if (state === "unavailable") return <main className="external-pay-page"><section className="external-pay-card">
    <h1>Payment unavailable</h1><p>This appointment is no longer waiting for a deposit. Do not send another payment. Contact your barber if you already paid.</p>
    <Link className="button" href={`/manage/${props.token}`}>View appointment</Link>
  </section></main>;

  if (confirmed) {
    const location = [props.address, props.city].filter(Boolean).join(", ");
    return <main className="external-pay-page">
      <section className="external-pay-card confirmed booking-confirmation-card">
        <CheckCircle2 className="confirmation-check" />
        <h1>Booking confirmed</h1>
        <p>Your {money(props.amountCents)} {props.label} deposit was received and matched to this appointment. You can use this page as your confirmation.</p>

        <div className="onpage-confirmation-summary">
          <div><Scissors /><span><small>Service</small><b>{props.serviceName || "Appointment"}</b></span></div>
          <div><CalendarDays /><span><small>Date and time</small><b>{humanDate(props.appointmentDate)}</b><em>{humanTime(props.appointmentTime)}</em></span></div>
          <div><WalletCards /><span><small>Deposit paid</small><b>{money(props.amountCents)} / {props.label}</b></span></div>
          <div><ShieldCheck /><span><small>Booking reference</small><b>{props.bookingCode}</b></span></div>
          {location && <div><MapPin /><span><small>Location</small><b>{props.shopName || props.barberName}</b><em>{location}</em></span></div>}
        </div>

        <div className="confirmation-barber-note">
          <CheckCircle2 />
          <span><b>Your deposit is recorded.</b><small>Keep this page for your records.</small></span>
        </div>

        {copyError && <p className="form-error" role="alert">{copyError}</p>}
        <div className="confirmation-actions">
          <Link className="button" href={`/manage/${props.token}`}>View appointment</Link>
          <button className="button secondary" onClick={() => copy(props.bookingCode, "confirmation-code")}><Copy /> {copied === "confirmation-code" ? "Copied" : "Copy booking reference"}</button>
        </div>
        <small className="confirmation-save-note">Keep this page open, bookmark it, or take a screenshot for your records.</small>
      </section>
    </main>;
  }

  return <main className="external-pay-page"><section className="external-pay-card"><div className={`external-provider-mark ${props.provider}`}>{props.provider === "cash_app" ? "$" : "V"}</div><h1>Pay {money(props.amountCents)} with {props.label}.</h1><p>{providerCopy[props.provider]}</p>
    <div className="external-pay-details">
      <div><span>Deposit</span><strong>{money(props.amountCents)}</strong><button onClick={() => copy((props.amountCents / 100).toFixed(2), "amount")}><Copy/> {copied === "amount" ? "Copied" : "Copy"}</button></div>
      <div><span>Pay to</span><strong>{props.accountHandle || props.barberName}</strong><button onClick={() => copy(props.accountHandle, "account")}><Copy/> {copied === "account" ? "Copied" : "Copy"}</button></div>
      <div className="booking-code-row"><span>Payment note</span><strong>{props.bookingCode}</strong><button onClick={() => copy(props.bookingCode, "code")}><Copy/> {copied === "code" ? "Copied" : "Copy"}</button></div>
    </div>
    <p className="external-note"><ShieldCheck/> Put <b>{props.bookingCode}</b> in the payment note. This is how CutFlow safely matches your payment to the correct appointment.</p>
    <button className="button external-pay-open" onClick={openPayment}>Copy booking code & open {props.label} <ExternalLink/></button>
    <small className="external-open-hint">{paymentLink.prefillsAmount
      ? `We’ll open Cash App with the recipient and ${money(props.amountCents)} in the payment link, and copy your booking code. Check the recipient and amount, paste the code into the payment note, then tap Pay.`
      : `Your booking code is copied automatically. In ${props.label}, enter ${money(props.amountCents)}, paste the code into the payment note, and send.`}</small>
    {copyError && <p className="form-error" role="alert">{copyError}</p>}
    {manualCopy && <a className="button secondary" href={paymentLink.url}>I copied the code. Open {props.label} <ExternalLink/></a>}
    <div className="external-waiting" role="status">{!statusError && <LoaderCircle className="spin" aria-hidden="true"/>}<span><b>{statusError ? "Could not check payment" : "Waiting for payment"}</b><small>{statusError ? "We’ll keep trying. Do not send another payment." : "Return here after paying to see your confirmation."}</small></span></div>
    <button className="button secondary" type="button" onClick={() => void checkPayment()}>Check payment status</button>
    <p className="external-safety">Do not pay twice if confirmation is delayed. Your appointment stays pending until the deposit is matched, and your barber can verify it if needed.</p>
  </section></main>;
}
