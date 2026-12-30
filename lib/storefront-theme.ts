import type { CSSProperties } from "react";

const FALLBACK_ACCENT = "#C4F044";

function parseHex(value: string) {
  const raw = value.trim().replace(/^#/, "");
  const expanded = raw.length === 3 ? raw.split("").map((character) => `${character}${character}`).join("") : raw;
  if (!/^[0-9a-f]{6}$/i.test(expanded)) return null;
  return {
    hex: `#${expanded.toUpperCase()}`,
    red: Number.parseInt(expanded.slice(0, 2), 16),
    green: Number.parseInt(expanded.slice(2, 4), 16),
    blue: Number.parseInt(expanded.slice(4, 6), 16),
  };
}

export function normalizeStorefrontAccent(value?: string) {
  return parseHex(value || "")?.hex || FALLBACK_ACCENT;
}

function luminanceFor(red: number, green: number, blue: number) {
  const channels = [red, green, blue].map((channel) => {
    const normalized = channel / 255;
    return normalized <= 0.03928 ? normalized / 12.92 : ((normalized + 0.055) / 1.055) ** 2.4;
  });
  return channels[0] * 0.2126 + channels[1] * 0.7152 + channels[2] * 0.0722;
}

function contrastRatio(first: number, second: number) {
  return (Math.max(first, second) + 0.05) / (Math.min(first, second) + 0.05);
}

function contrastFor(red: number, green: number, blue: number) {
  const luminance = luminanceFor(red, green, blue);
  const whiteRatio = contrastRatio(luminance, 1);
  const blackRatio = contrastRatio(luminance, 0);
  return blackRatio >= whiteRatio ? "#000000" : "#FFFFFF";
}

// A solid accent and a translucent accent are different surfaces. Darken the
// original hue for links, text and focus indicators on light glass surfaces.
function strongAccent(red: number, green: number, blue: number) {
  const surface = luminanceFor(240, 244, 241);
  for (let step = 0; step <= 100; step += 1) {
    const channels = [red, green, blue].map((channel) => Math.round(channel * (1 - step / 100)));
    if (contrastRatio(luminanceFor(channels[0], channels[1], channels[2]), surface) >= 4.5) {
      return `#${channels.map((channel) => channel.toString(16).padStart(2, "0")).join("").toUpperCase()}`;
    }
  }
  return "#000000";
}

export function storefrontTheme(accent?: string): CSSProperties {
  const parsed = parseHex(accent || "") || parseHex(FALLBACK_ACCENT)!;
  const rgb = `${parsed.red}, ${parsed.green}, ${parsed.blue}`;
  return {
    "--barber-accent": parsed.hex,
    "--barber-accent-contrast": contrastFor(parsed.red, parsed.green, parsed.blue),
    "--barber-accent-strong": strongAccent(parsed.red, parsed.green, parsed.blue),
    "--barber-accent-soft": `rgba(${rgb}, .16)`,
    "--barber-accent-wash": `rgba(${rgb}, .08)`,
    "--barber-accent-line": `rgba(${rgb}, .38)`,
  } as CSSProperties;
}
