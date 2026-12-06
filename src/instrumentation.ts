export async function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;
  if (process.env.NODE_ENV !== "production") return;
  if (!process.env.APP_URL?.startsWith("https://")) return;
  const { startKeepWarm } = await import("@/lib/server/keep-warm");
  startKeepWarm();
}
