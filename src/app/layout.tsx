import type { Metadata } from "next";
import { Press_Start_2P, Libre_Baskerville } from "next/font/google";
import "./globals.css";
import SceneTransitionManager from "./components/pixel/SceneTransitionManager";

const pressStart2p = Press_Start_2P({
  weight: "400",
  variable: "--font-pixel",
  subsets: ["latin"],
});

const libreBaskerville = Libre_Baskerville({
  weight: ["400", "700"],
  style: ["normal", "italic"],
  variable: "--font-display",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Aiman Haqeem's Portfolio",
  description:
    "Hello there, the name's Aiman! I'm a Junior AI/ML Engineer, photographer, video editor, and occasional game streamer. Feel free to look around",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${pressStart2p.variable} ${libreBaskerville.variable} h-full antialiased`}
    >
      <head>
        <link
          rel="preconnect"
          href="https://api.fontshare.com"
          crossOrigin="anonymous"
        />
        <link
          rel="stylesheet"
          href="https://api.fontshare.com/v2/css?f[]=satoshi@400,500,700&display=swap"
        />
      </head>
      <body className="min-h-full flex flex-col selection:bg-accent-primary selection:text-white">
        <SceneTransitionManager>
          <main className="flex-1">{children}</main>
        </SceneTransitionManager>
      </body>
    </html>
  );
}
