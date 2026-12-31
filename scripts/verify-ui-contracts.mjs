import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import postcss from "postcss";
import ts from "typescript";

const read = (path) => readFile(new URL(`../${path}`, import.meta.url), "utf8");
const [themeSource, themeCss, dashboardCss, globalsCss, editor] = await Promise.all([
  read("lib/storefront-theme.ts"), read("app/storefront-theme.css"),
  read("app/launch-audit.css"), read("app/globals.css"), read("app/dashboard/storefront/page.tsx"),
]);

const compiled = ts.transpileModule(themeSource, { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 } }).outputText;
const { storefrontTheme, normalizeStorefrontAccent } = await import(`data:text/javascript;base64,${Buffer.from(compiled).toString("base64")}`);

function luminance(hex) {
  const channels = hex.slice(1).match(/.{2}/g).map((value) => parseInt(value, 16) / 255)
    .map((value) => value <= .04045 ? value / 12.92 : ((value + .055) / 1.055) ** 2.4);
  return channels[0] * .2126 + channels[1] * .7152 + channels[2] * .0722;
}

function contrast(a, b) {
  const first = luminance(a), second = luminance(b);
  return (Math.max(first, second) + .05) / (Math.min(first, second) + .05);
}

const accents = new Set(["#FFFFFF", "#000000", "#C4F044", "#D8FF5F", "#151915", "#717171", "#808080", "#FFCBDB", "#ECDDBA", "#FF0000", "#00FF00", "#0000FF", "#FFB000", "#4B0082", "#345F7D", "#A8B4A7"]);
for (let r = 0; r <= 255; r += 17) for (let g = 0; g <= 255; g += 17) for (let b = 0; b <= 255; b += 17) {
  accents.add(`#${[r, g, b].map((value) => value.toString(16).padStart(2, "0")).join("").toUpperCase()}`);
}

for (const accent of accents) {
  const tokens = storefrontTheme(accent);
  assert.ok(contrast(accent, tokens["--barber-accent-contrast"]) >= 4.5, `Solid accent contrast failed: ${accent}`);
  assert.ok(contrast("#F0F4F1", tokens["--barber-accent-strong"]) >= 4.5, `Light surface contrast failed: ${accent}`);
}
assert.equal(normalizeStorefrontAccent("#fff"), "#FFFFFF");
assert.equal(normalizeStorefrontAccent("invalid"), "#C4F044");

const theme = postcss.parse(themeCss);
theme.walkRules((rule) => {
  const declarations = Object.fromEntries(rule.nodes.filter((node) => node.type === "decl").map((node) => [node.prop, node.value]));
  if (declarations.color === "var(--barber-accent-contrast)") {
    assert.equal(declarations.background, "var(--barber-accent)", `Solid accent foreground used on a non-solid background: ${rule.selector}`);
  }
});

const dashboard = postcss.parse(`${globalsCss}\n${dashboardCss}\n${themeCss}`);
const requiredClasses = ["policy-layout", "policy-card", "settings-toggle-list", "blocked-list", "communication-groups", "sticky-save-bar", "loading-card", "media-uploader-actions", "storefront-identity-media", "storefront-inline-upload-grid"];
for (const className of requiredClasses) {
  let defined = false;
  dashboard.walkRules((rule) => { if (new RegExp(`\\.${className}(?![\\w-])`).test(rule.selector)) defined = true; });
  assert.ok(defined, `Missing UI styling for .${className}`);
}

assert.ok(!editor.includes('className="storefront-media-bridge storefront-identity-media"'), "Legacy media bridge grid must not be applied to identity uploads");
assert.match(themeCss, /@media \(max-width: 760px\)[\s\S]*?\.storefront-identity-media > \.storefront-inline-upload-grid\s*\{\s*grid-template-columns: minmax\(0, 1fr\)/, "Storefront uploads must stack at mobile widths");
assert.match(dashboardCss, /\.dashboard-page\s*\{[\s\S]*?grid-template-columns: minmax\(0, 1fr\)/, "Dashboard pages need a shrink-safe content track");

const responsiveClasses = ["responsive-record", "record-label", "record-field", "date-stepper", "date-actions", "smart-match-pill", "section-leading-icon", "media-next-card"];
for (const className of responsiveClasses) {
  let defined = false;
  dashboard.walkRules((rule) => { if (rule.selector.includes(`.${className}`)) defined = true; });
  assert.ok(defined, `Missing responsive UI styling for .${className}`);
}
for (const route of ["login", "signup", "forgot-password", "reset-password"]) {
  assert.match(await read(`app/${route}/page.tsx`), /className="button secondary auth-home"/, `Missing button-style back navigation on /${route}`);
}
assert.ok(!globalsCss.includes(".storefront-editor>header>span{"), "Storefront icon styles must not target help wrappers");
assert.ok(!globalsCss.includes(".product-intelligence-banner>span{"), "Smart match badge must not style help wrappers");

console.log(`UI contract checks passed: ${accents.size} accent colors, themed foreground pairing, policy styles, and mobile uploader layout.`);
