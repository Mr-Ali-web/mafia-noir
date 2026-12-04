import type { Metadata, Viewport } from "next";
import "@fontsource-variable/inter";
import "@fontsource-variable/playfair-display";
import "./globals.css";
import { TelegramBootstrap } from "@/components/telegram-bootstrap";

const appUrl = process.env.APP_URL ?? "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(appUrl),
  title: {
    default: "Mafia Noir — 3D mafia Telegram Mini App",
    template: "%s · Mafia Noir",
  },
  description:
    "Do‘stlaring bilan 3D mafiya kechasini o‘yna: personaj tanla, xona och, kechada omon chiq. Rollar, jonli ovoz berish va matnli kelishuv bir joyda.",
  applicationName: "Mafia Noir",
  keywords: ["mafia", "3D", "Telegram Mini App", "o‘yin", "uzbek", "mafiya"],
  openGraph: {
    title: "Mafia Noir — 3D mafia kechasi",
    description:
      "5–10 o‘yinchi, yashirin rollar va 3D sahna. Xona ochib, do‘stlaringni bir stolga yig‘.",
    type: "website",
    locale: "uz_UZ",
    siteName: "Mafia Noir",
  },
  twitter: { card: "summary_large_image", title: "Mafia Noir", description: "3D mafiya kechasi" },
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
