import type { Metadata } from "next";
import { ArcadeHub } from "@/components/arcade/arcade-hub";

export const metadata: Metadata = {
  title: "Arcade — bir bosishda onlayn o‘yinlar",
  description:
    "Litsenziyalangan GameMonetize katalogidan tanlangan 20 ta onlayn o‘yin: jangovar, mantiqiy, poyga va sport. O‘rnatish kerak emas.",
};

export default function ArcadePage() {
  return <ArcadeHub />;
}
