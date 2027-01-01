import { NextResponse } from "next/server";
import {
  getDailyVerseInTimeZone,
  buildDailyVerseNotificationPayload,
} from "@/utils/dailyVerse";

export const dynamic = "force-dynamic";

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const requestedTz = searchParams.get("tz") || "Asia/Jakarta";
    // Validasi sederhana IANA timezone (hindari input invalid)
    let safeTz = "Asia/Jakarta";
    try {
      Intl.DateTimeFormat("en-CA", { timeZone: requestedTz });
      safeTz = requestedTz;
    } catch {
      safeTz = "Asia/Jakarta";
    }

    const verse = getDailyVerseInTimeZone(safeTz, new Date());
    const notification = buildDailyVerseNotificationPayload(verse, verse.dateKey);

    return NextResponse.json({
      success: true,
      timezone: safeTz,
      dateKey: verse.dateKey,
      verse,
      notification,
    });
  } catch (error) {
    console.error("Gagal menyusun ayat harian:", error);
    return NextResponse.json(
      { success: false, error: "Gagal memuat ayat hari ini" },
      { status: 500 }
    );
  }
}
