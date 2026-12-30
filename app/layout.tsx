import type { Metadata, Viewport } from "next";
import { PwaRegistration } from "@/components/PwaRegistration";
import "./globals.css";
import "./cutflow-brand.css";
import "./launch-audit.css";
import "./storefront-theme.css";

export const metadata: Metadata = {
  title: "Cutflow | The business behind the chair",
  description: "Online booking, client profiles, direct Stripe payments, product pickup and organized business reporting for independent barbers.",
  manifest: "/manifest.webmanifest",
  applicationName: "Cutflow",
  appleWebApp: {
    capable: true,
    title: "Cutflow",
    statusBarStyle: "black-translucent",
  },
  icons: {
    icon: [
      { url: "/icons/cutflow-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/cutflow-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: "/icons/apple-touch-icon.png",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#151915",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body><PwaRegistration />{children}</body>
    </html>
  );
}

