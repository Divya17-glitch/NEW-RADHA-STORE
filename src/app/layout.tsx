import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "@fontsource-variable/inter";
import "@fontsource/libre-caslon-text/latin-400.css";
import "@fontsource/libre-caslon-text/latin-400-italic.css";
import "@fontsource-variable/fraunces/standard.css";
import "@fontsource-variable/fraunces/standard-italic.css";
import "lenis/dist/lenis.css";
import "./globals.css";
import { Header } from "@/components/header";
import { ShopProvider } from "@/components/shop-context";
import { ShopPanels } from "@/components/panels";
import { Footer } from "@/components/footer";

export const metadata: Metadata = {
  title: { default: "Radha Store — Devotional & Lifestyle Collections, Vrindavan", template: "%s | Radha Store Vrindavan" },
  description: "Explore Radha Store in Vrindavan. Discover sacred idols, puja essentials, handcrafted decor, traditional fashion, musical instruments, toys and crystals.",
};
export const viewport: Viewport = { themeColor: "#151311" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en-IN">
      <body>
        <a className="skip-link" href="#main-content">Skip to content</a>
        <ShopProvider>
          <Header />
          {children}
          <Footer />
          <ShopPanels />
        </ShopProvider>
      </body>
    </html>
  );
}
