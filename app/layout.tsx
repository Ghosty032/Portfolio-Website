import type { Metadata } from "next";
import localFont from "next/font/local";
import { Geist, Geist_Mono } from "next/font/google";
import Cursor from "./components/Cursor";
import MotionProvider from "./components/MotionProvider";
import SmoothScroll from "./components/SmoothScroll";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const clash = localFont({
  src: "./fonts/ClashDisplay-Variable.woff2",
  variable: "--font-clash",
  display: "swap",
});

const title = "Sanskaar Thukral — Forward Deployed Engineer";
const siteDescription =
  "Sanskaar Thukral — Forward Deployed Engineer building LLM pipelines, automation and full-stack tools that hold up in production.";

// Social previews need absolute URLs. Set NEXT_PUBLIC_SITE_URL to the custom
// domain once there is one; on Vercel the production URL is filled in for free.
const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : "http://localhost:3000");

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: title,
    template: "%s | Sanskaar Thukral",
  },
  description: siteDescription,
  keywords: [
    "Sanskaar Thukral",
    "forward deployed engineer",
    "AI engineer",
    "LLM",
    "RAG",
    "automation",
    "Next.js",
    "FastAPI",
    "portfolio",
  ],
  authors: [{ name: "Sanskaar Thukral" }],
  creator: "Sanskaar Thukral",
  openGraph: {
    title,
    description: siteDescription,
    type: "website",
    locale: "en_IN",
    url: siteUrl,
    siteName: "Sanskaar Thukral",
  },
  twitter: {
    card: "summary_large_image",
    title,
    description: siteDescription,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    // Font variables go on <html>: the theme tokens in globals.css resolve on
    // :root and can't see variables set on <body>.
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} ${clash.variable}`}
    >
      <body className="grain antialiased">
        <SmoothScroll />
        <Cursor />
        <MotionProvider>{children}</MotionProvider>
      </body>
    </html>
  );
}
