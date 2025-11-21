import { Roboto_Mono, Space_Grotesk } from "next/font/google";
import { Toaster } from "sonner";

import "./globals.css";
import { SiteNavBar } from "@/components/site-navbar";

const primaryFont = Space_Grotesk({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-space-grotesk",
  display: "swap",
});

const monoFont = Roboto_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-roboto-mono",
  display: "swap",
});

export const metadata = {
  title: "Cheng Huanghui · Portfolio",
  description:
    "Designer & creative technologist crafting inclusive, research-driven experiences.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className="bg-background">
      <body
        className={`${primaryFont.variable} ${monoFont.variable} min-h-screen bg-background text-foreground antialiased`}
      >
        <SiteNavBar />
        {children}
        <Toaster
          richColors
          position="top-right"
          toastOptions={{ duration: 4000 }}
        />
      </body>
    </html>
  );
}
