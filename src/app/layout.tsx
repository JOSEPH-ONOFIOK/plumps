import type { Metadata, Viewport } from "next";
import { Bagel_Fat_One, Gabarito } from "next/font/google";
import { SessionProvider } from "@/components/Session";
import { site } from "@/lib/site";
import "./globals.css";

const fat = Bagel_Fat_One({ variable: "--font-fat", subsets: ["latin"], weight: "400" });
const text = Gabarito({ variable: "--font-text", subsets: ["latin"] });

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"),
  title: `${site.name}: ${site.tagline}`,
  description: site.description,
  openGraph: { title: `${site.name}: ${site.tagline}`, description: site.description, images: ["/art/og.jpg"] },
  twitter: { card: "summary_large_image", site: "@plumpshq", images: ["/art/og.jpg"] },
};
export const viewport: Viewport = { themeColor: "#ffc93c" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-scroll-behavior="smooth" className={`${fat.variable} ${text.variable} scroll-smooth antialiased`}>
      <body>
        <SessionProvider>{children}</SessionProvider>
      </body>
    </html>
  );
}
