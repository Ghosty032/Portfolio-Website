import type { Metadata } from "next";
import localFont from "next/font/local";
import { Geist, Outfit, Plus_Jakarta_Sans, Pixelify_Sans, Stalinist_One } from "next/font/google";
import SmoothScroll from "./components/SmoothScroll";
import "./globals.css";



const pixelifySans = Pixelify_Sans({
  variable: "--font-pixelify-sans",
  subsets: ["latin"],
});

const stalinistOne = Stalinist_One({
  variable: "--font-stalinist-one",
  subsets: ["latin"],
  weight: "400",
});



const outfit = Outfit({
  variable: "--font-outfit",
  subsets: ["latin"],
});

const plusJakartaSans = Plus_Jakarta_Sans({
  variable: "--font-plus-jakarta-sans",
  subsets: ["latin"],
});

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});



const chillax = localFont({
  src: "./fonts/Chillax-Variable.woff2",
  variable: "--font-chillax",
  display: "swap",
});




const clash = localFont({
  src: "./fonts/ClashDisplay-Variable.woff2",
  variable: "--font-clash",
  display: "swap",
});

const newTitle = localFont({
  src: "./fonts/NewTitle-Variable.woff2",
  variable: "--font-new-title",
  display: "swap",
});

const siteDescription =
  "Sanskaar Thukral — AI/ML engineer building RAG pipelines, multimodal agents and LLM apps that hold up in production.";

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
    default: "Sanskaar Thukral — AI/ML Engineer",
    template: "%s | Sanskaar Thukral",
  },
  description: siteDescription,
  keywords: [
    "Sanskaar Thukral",
    "AI engineer",
    "machine learning",
    "RAG",
    "LLM",
    "Next.js",
    "portfolio",
  ],
  authors: [{ name: "Sanskaar Thukral" }],
  creator: "Sanskaar Thukral",
  openGraph: {
    title: "Sanskaar Thukral — AI/ML Engineer",
    description: siteDescription,
    type: "website",
    locale: "en_IN",
    url: siteUrl,
    siteName: "Sanskaar Thukral",
  },
  twitter: {
    card: "summary_large_image",
    title: "Sanskaar Thukral — AI/ML Engineer",
    description: siteDescription,
  },
};


import CustomCursor from "./components/CustomCursor";

// ... existing imports ...

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${chillax.variable} ${clash.variable} ${newTitle.variable} ${outfit.variable} ${plusJakartaSans.variable} ${pixelifySans.variable} ${stalinistOne.variable} antialiased`}
      >
        <CustomCursor />
        <SmoothScroll>
          {children}
        </SmoothScroll>
      </body>
    </html>
  );
}
