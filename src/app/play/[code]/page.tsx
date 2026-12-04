import type { Metadata } from "next";
import { RoomClient } from "@/components/play/room-client";

export const metadata: Metadata = {
  title: "O‘yin xonasi",
  description: "Mafia Noir xonasi — rollar, kecha harakatlari va jonli ovoz berish.",
  robots: { index: false, follow: false },
};

export default async function RoomPage({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  const normalized = code.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 8);
  return <RoomClient code={normalized} />;
}
