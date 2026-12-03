import type { Metadata, Viewport } from "next";
import { Poppins } from "next/font/google";
import "./globals.css";
import QueryProvider from "@/shared/providers/QueryProvider";

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

export const viewport: Viewport = {
  themeColor: "#ffffff",
};

export const metadata: Metadata = {
  metadataBase: new URL("https://trade-lab-topaz.vercel.app"),
  title: "Hantecmarket | Structured Investment & Portfolio Platform",
  description:
    "Hantecmarket delivers clear investment plan terms, defined maturity timelines, transparent transfer records, and real-time portfolio tracking.",
  keywords: [
    "Hantecmarket",
    "investment plans",
    "portfolio management",
    "crypto and equities",
    "structured ROI",
    "trading platform",
  ],
  authors: [{ name: "Hantecmarket" }],
  openGraph: {
    title: "Hantecmarket | Build a Portfolio You Can Actually Understand",
    description:
      "Simple plan terms, clear timelines, and a transparent transaction flow designed to remove friction.",
    siteName: "Hantecmarket",
    type: "website",
    images: [
      {
        url: "/og-hantec.svg",
        alt: "Hantecmarket Portfolio Overview",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Hantecmarket | Build a Portfolio You Can Actually Understand",
    description:
      "Simple plan terms, clear timelines, and a transparent transaction flow designed to remove friction.",
    images: ["/og-hantec.svg"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased scroll-smooth">
      <body
        className={`${poppins.className} min-h-full flex flex-col bg-[#F1F5F9] text-slate-700`}
      >
        <QueryProvider>{children}</QueryProvider>
      </body>
    </html>
  );
}

// bc1q7m3k5n8r2t6v9x4y7z3c5d8e2f6g9h4j7k3m