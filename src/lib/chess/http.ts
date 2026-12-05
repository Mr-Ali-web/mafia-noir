import type { NextResponse } from "next/server";
import { apiError, json } from "@/lib/http/api";
import { ChessError } from "@/lib/chess/rooms";

export function chessApiError(error: unknown): NextResponse {
  if (error instanceof ChessError) {
    return json({ error: error.message, code: error.code }, error.status);
  }
  return apiError(error);
}
