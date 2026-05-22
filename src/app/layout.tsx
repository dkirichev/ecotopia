import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Providers from "@/components/Providers";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  themeColor: '#030712',
};

export const metadata: Metadata = {
  title: "EcoTopia — Build a Sustainable Future 🌍",
  description: "An addictive ecological idle city builder. Place eco-friendly structures, manage resources, and restore the planet!",
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: 'EcoTopia',
  },
  formatDetection: {
    telephone: false,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="bg" className="dark" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-gray-950 overscroll-none`}
      >
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
