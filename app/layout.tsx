import type { Metadata } from "next";
import { Caveat, Inter } from "next/font/google";
import "./globals.css";
import { CSPostHogProvider } from "@/providers/Posthog";

const inter = Inter({ subsets: ["latin"] });
const hand = Caveat({ subsets: ["latin"], variable: "--font-hand" });

export const metadata: Metadata = {
  title: "Josh Breite",
  description: "Josh Breite's personal website",
  icons: {
    icon: "/simpleIcon.png",
  },
  twitter: {
    card: "summary_large_image",
    creator: "@joshbreite",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${inter.className} ${hand.variable}`}>
        <CSPostHogProvider>
          <main className="flex min-h-screen flex-col items-center justify-start px-6 py-6 sm:pb-16 sm:pt-9">
            <div className="w-full">{children}</div>
          </main>
        </CSPostHogProvider>
      </body>
    </html>
  );
}
