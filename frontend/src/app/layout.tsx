import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import QueryProvider from "@/src/providers/query-provider";
import { ThemeProvider } from "@/src/providers/theme-provider";
import RootProvider from "@/src/providers/root-provider";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "AI CCTV Intelligence | Emergency Monitoring",
  description: "Real-time AI-powered fire and smoke detection system",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${inter.className} bg-slate-950 text-slate-100 antialiased`}>
        <ThemeProvider attribute="class" defaultTheme="dark" enableSystem={false}>
          <QueryProvider>
            <RootProvider>
              {children}
            </RootProvider>
          </QueryProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
