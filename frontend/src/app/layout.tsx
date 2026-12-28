import type { Metadata } from "next";
import { Figtree, Fraunces, Geist_Mono } from "next/font/google";

import { getLanguage, getT, messagesFor } from "@/lib/i18n/server";
import { LanguageProvider } from "@/lib/i18n/client";
import { siteConfig } from "@/lib/site";
import { cn } from "@/lib/utils";
import "./globals.css";

const figtree = Figtree({ subsets: ["latin"], variable: "--font-figtree" });

/** Light display serif for headings. */
const fraunces = Fraunces({ subsets: ["latin"], variable: "--font-fraunces" });

/** Small labels, navigation and buttons. */
const geistMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-geist-mono",
});

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: { default: siteConfig.name, template: `%s · ${siteConfig.name}` },
    description: (await getT())(siteConfig.description),
  };
}

/** Reads the language, so every page is made for the person asking. */
export const instant = false;

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const language = await getLanguage();

  return (
    <html
      lang={language}
      className={cn(
        "h-full antialiased",
        figtree.variable,
        fraunces.variable,
        geistMono.variable,
      )}
    >
      <body>
        <LanguageProvider language={language} messages={messagesFor(language)}>
          {children}
        </LanguageProvider>
      </body>
    </html>
  );
}
