import Link from "next/link";

type LogoProps = { compact?: boolean; theme?: "light" | "dark"; href?: string; className?: string };

export function Logo({ compact = false, theme = "light", href = "/", className = "" }: LogoProps) {
  return (
    <Link href={href} className={`brand cf-brand ${compact ? "cf-brand-compact" : ""} ${className}`} aria-label="Cutflow home">
      <img src={`/brand/${compact ? "mark" : "primary"}-${theme}.svg`} alt="Cutflow" />
    </Link>
  );
}
