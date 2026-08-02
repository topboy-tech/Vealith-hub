import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

import { AuthProvider } from "@/context/AuthContext";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-body",
});

export const metadata: Metadata = {
  title: {
    default: "Vealith Hub",
    template: "%s • Vealith Hub",
  },

  description:
    "The premium ecosystem where people work, learn, earn, build businesses and grow.",

  keywords: [
    "Vealith Hub",
    "Freelancing",
    "Marketplace",
    "Jobs",
    "Courses",
    "Products",
    "Businesses",
    "Opportunity",
  ],

  icons: {
    icon: "/favicon.ico",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className="scroll-smooth"
    >
      <body
        className={`
          ${inter.variable}
          antialiased
          bg-background
          text-foreground
          selection:bg-amber-400
          selection:text-black
          overflow-x-hidden
          min-h-screen
        `}
      >
        <AuthProvider>
          {children}
        </AuthProvider>
      </body>
    </html>
  );
}