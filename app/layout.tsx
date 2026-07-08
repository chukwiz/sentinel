"use client";

import { Bricolage_Grotesque, Geist, Geist_Mono } from "next/font/google";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { WagmiProvider } from "wagmi";
import { RainbowKitProvider, darkTheme } from "@rainbow-me/rainbowkit";
import "@rainbow-me/rainbowkit/styles.css";
import { Toaster } from "sonner";
import { useState } from "react";
import { wagmiConfig } from "@/lib/wagmi";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const bricolageGrotesque = Bricolage_Grotesque({
  variable: "--font-bricolage",
  subsets: ["latin"],
});

const rainbowKitTheme = darkTheme({
  accentColor: "#38bdf8",
  accentColorForeground: "#020617",
  borderRadius: "medium",
  overlayBlur: "small",
});

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [queryClient] = useState(() => new QueryClient());

  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} ${bricolageGrotesque.variable} h-full dark antialiased`}
    >
      <head>
        <title>Sentinel — Overcollateralized Lending Protocol</title>
        <meta
          name="description"
          content="Enterprise dashboard for an ETH-backed overcollateralized lending protocol."
        />
      </head>
      <body className="min-h-full flex flex-col bg-slate-950 text-slate-50">
        <WagmiProvider config={wagmiConfig}>
          <QueryClientProvider client={queryClient}>
            <RainbowKitProvider theme={rainbowKitTheme}>
              {children}
              <Toaster theme="dark" position="bottom-right" richColors />
            </RainbowKitProvider>
          </QueryClientProvider>
        </WagmiProvider>
      </body>
    </html>
  );
}
