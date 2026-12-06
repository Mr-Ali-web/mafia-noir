import type { Metadata, Viewport } from "next";
import "@fontsource-variable/inter";
import "@fontsource-variable/playfair-display";
import "./globals.css";
import "./lobby.css";
import { TelegramBootstrap } from "@/components/telegram-bootstrap";

const appUrl = process.env.APP_URL ?? "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(appUrl),
  title: {
    default: "Noir Arena — Mafia, shaxmat va arcade",
    template: "%s · Noir Arena",
  },
  description:
    "Do‘stlaring bilan bir sahnada o‘yna: Mafia Noir, sherik bilan shaxmat va 20+ arcade o‘yini. Xona och, kodni ulash, o‘yna.",
  applicationName: "Noir Arena",
  keywords: ["mafia", "shaxmat", "chess", "arcade", "3D", "Telegram Mini App", "o‘yin", "uzbek"],
  openGraph: {
    title: "Noir Arena — uch o‘yin, bir sahna",
    description:
      "Mafia Noir, sherik bilan shaxmat va 20+ arcade o‘yini. Xona ochib, do‘stlaringni bir stolga yig‘.",
    type: "website",
    locale: "uz_UZ",
    siteName: "Noir Arena",
  },
  twitter: { card: "summary_large_image", title: "Noir Arena", description: "Mafia, shaxmat va arcade" },
  icons: {
    icon: [{ url: "/icon.svg", type: "image/svg+xml" }],
    apple: [{ url: "/icon.svg" }],
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  viewportFit: "cover",
  themeColor: "#0B0B12",
  colorScheme: "dark",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="uz" data-scroll-behavior="smooth" suppressHydrationWarning>
      <body suppressHydrationWarning>
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-rose focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-[#18070c]"
        >
          Asosiy kontentga o‘tish
        </a>
        <TelegramBootstrap />
        {children}
      </body>
    </html>
  );
}
