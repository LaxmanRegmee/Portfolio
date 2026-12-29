import type { Metadata } from "next";
import { Inter, Chivo_Mono } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-inter",
  weight: ["400", "500"],
});

const chivoMono = Chivo_Mono({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-chivo-mono",
  weight: "400",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://laxmanregmi.com.np"),
  title: "Laxman Regmi | Portfolio",
  description:
    "Personal portfolio of Laxman Regmi — product design, identity, and interactive objects in one stack.",
  openGraph: {
    title: "Laxman Regmi — Portfolio",
    description:
      "Product design, identity, and interactive objects in one stack.",
    url: "/",
    siteName: "lxmn",
    type: "website",
    images: [
      {
        url: "/figma/self-portrait.png",
        width: 1600,
        height: 1090,
        alt: "Self-portrait illustration by Laxman Regmi",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Laxman Regmi — Portfolio",
    description:
      "Product design, identity, and interactive objects in one stack.",
    images: ["/figma/self-portrait.png"],
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${inter.variable} ${chivoMono.variable}`}>
      <body>
        {children}
        <Analytics />
      </body>
    </html>
  );
}
