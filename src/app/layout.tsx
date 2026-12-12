import type { Metadata, Viewport } from "next";
import "./globals.css";
import { clashDisplay, jetbrainsMono, satoshi } from "./fonts";
import { SideProvider } from "@/providers/SideProvider";
import { LenisProvider } from "@/providers/LenisProvider";
import { TransitionProvider } from "@/providers/TransitionProvider";
import { SiteNav } from "@/components/chrome/SiteNav";
import { CursorLayer } from "@/components/chrome/CursorLayer";
import { themeBootScript } from "@/lib/theme-script";
import { profile } from "@/content/profile";
import { SITE_NAME, SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${profile.name} / ${SITE_NAME}`,
    template: `%s / ${profile.name}`,
  },
  description: `${profile.pitch} ${profile.role} at JSS Science and Technology University, Mysuru. ${profile.seeking}`,
  applicationName: SITE_NAME,
  authors: [{ name: profile.name, url: SITE_URL }],
};

export const viewport: Viewport = {
  themeColor: "#08080a",
  colorScheme: "dark",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      data-side="hub"
      suppressHydrationWarning
      className={`${clashDisplay.variable} ${satoshi.variable} ${jetbrainsMono.variable} antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeBootScript() }} />
      </head>
      <body>
        <a href="#main" className="skip-link">
          Skip to content
        </a>
        <SideProvider>
          <LenisProvider>
            <TransitionProvider>
              <SiteNav />
              <main id="main" tabIndex={-1} className="outline-none">
                {children}
              </main>
              <CursorLayer />
            </TransitionProvider>
          </LenisProvider>
        </SideProvider>
        <div className="grain" aria-hidden />
      </body>
    </html>
  );
}
