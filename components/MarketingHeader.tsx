import Link from "next/link";
import { Logo } from "./Logo";

export function MarketingHeader() {
  return (
    <header className="cf-marketing-header">
      <div className="cf-header-inner">
        <Logo theme="dark" />
        <nav aria-label="Primary navigation">
          <a href="#platform">What it does</a>
          <a href="#booking">Booking</a>
          <a href="#pricing">Pricing</a>
        </nav>
        <div className="cf-header-actions">
          <Link className="cf-sign-in" href="/login">Sign in</Link>
          <Link className="cf-action cf-action-lime" href="/signup">Start free</Link>
        </div>
      </div>
    </header>
  );
}
