import type { Metadata, Viewport } from "next";

import { Suspense } from "react";
import { SiteFooter } from "@/components/site-footer";
import { RailNav } from "@/components/rail-ui";
import { Rail } from "@/components/rail";
import { SiteHeader } from "@/components/site-header";

import { SfxController } from "@/components/sfx";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Touchline — Live football scores, stats & tables",
    template: "%s · Touchline",
  },
  description:
    "Fast live football scores, fixtures, league tables, match stats, lineups and player data from every major competition.",
  applicationName: "Touchline",
  keywords: [
    "football scores",
    "live scores",
    "football stats",
    "league tables",
    "fixtures",
    "lineups",
    "Premier League",
    "Champions League",
  ],
  openGraph: {
    title: "Touchline — Live football scores, stats & tables",
    description: "Every match, every league, every number. Live scores, tables, lineups and deep stats.",
    type: "website",
    siteName: "Touchline",
  },
  twitter: {
    card: "summary_large_image",
    title: "Touchline — Live football scores, stats & tables",
    description: "Every match, every league, every number. Live scores, tables, lineups and deep stats.",
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f2f7f4" },
    { media: "(prefers-color-scheme: dark)", color: "#080d0b" },
  ],
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  colorScheme: "dark light",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" data-theme="dark" suppressHydrationWarning className="h-full antialiased">
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html:
              "(function(){try{var t=localStorage.getItem('touchline-theme')==='light'?'light':'dark';document.documentElement.dataset.theme=t;document.documentElement.style.colorScheme=t;}catch(e){}try{if(localStorage.getItem('touchline-rail')==='1')document.documentElement.dataset.rail='compact';}catch(e){}})();",
          }}
        />
      </head>
      <body className="min-h-dvh">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[200] focus:bg-ink focus:px-4 focus:py-2 focus:text-[11px] focus:font-semibold focus:uppercase focus:tracking-[0.08em] focus:text-accent"
        >
          Skip to content
        </a>
        <SiteHeader />
        <Suspense fallback={null}>
          <Rail />
        </Suspense>
        <div className="tl-stage flex min-h-dvh flex-col">
          <main id="main" className="flex-1">
            {children}
          </main>
          <SiteFooter />
        </div>
        <Suspense fallback={null}>
          <RailNav mobile />
        </Suspense>
        <SfxController />
      </body>
    </html>
  );
}
