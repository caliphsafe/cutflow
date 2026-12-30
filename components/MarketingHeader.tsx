"use client";

import Link from "next/link";
import { Menu, X } from "lucide-react";
import { useEffect, useState } from "react";
import { Logo } from "./Logo";

export function MarketingHeader() {
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (!menuOpen) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [menuOpen]);

  function closeMenu() {
    setMenuOpen(false);
  }

  return (
    <header className={menuOpen ? "cf-marketing-header menu-open" : "cf-marketing-header"}>
      <div className="cf-header-inner">
        <Logo theme="dark" />
        <nav aria-label="Primary navigation">
          <a href="#platform" onClick={closeMenu}>What it does</a>
          <a href="#booking" onClick={closeMenu}>Booking</a>
          <a href="#pricing" onClick={closeMenu}>Pricing</a>
        </nav>
        <div className="cf-header-actions">
          <Link className="cf-sign-in" href="/login">Sign in</Link>
          <Link className="cf-action cf-action-lime" href="/signup">Start free</Link>
          <button
            className="cf-mobile-menu-button"
            type="button"
            aria-label={menuOpen ? "Close navigation" : "Open navigation"}
            aria-expanded={menuOpen}
            aria-controls="cf-mobile-navigation"
            onClick={() => setMenuOpen((current) => !current)}
          >
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>
      <div id="cf-mobile-navigation" className="cf-mobile-navigation" hidden={!menuOpen}>
        <nav aria-label="Mobile navigation">
          <a href="#platform" onClick={closeMenu}>What it does</a>
          <a href="#booking" onClick={closeMenu}>Booking</a>
          <a href="#pricing" onClick={closeMenu}>Pricing</a>
          <Link href="/login" onClick={closeMenu}>Sign in</Link>
        </nav>
      </div>
    </header>
  );
}
