import { NextResponse } from "next/server";
import {
  upsertPushSubscription,
  deletePushSubscription,
  getPushStorageDriver,
  isVapidConfigured,
} from "@/utils/pushSubscriptionStore";

export const dynamic = "force-dynamic";

function isValidPushSubscription(sub) {
  return Boolean(
    sub &&
      typeof sub === "object" &&
      typeof sub.endpoint === "string" &&
      sub.endpoint.startsWith("https://") &&
      typeof sub.keys?.p256dh === "string" &&
      typeof sub.keys?.auth === "string"
  );
}

export async function GET() {
  const driver = getPushStorageDriver();
  const vapidConfigured = isVapidConfigured();
  return NextResponse.json({
    success: true,
    pushReady: vapidConfigured && driver !== "unconfigured",
    vapidConfigured,
    storageDriver: driver,
  });
}

export async function POST(request) {
  try {
    const body = await request.json();
    const { subscription, time = "07:00", timezone = "Asia/Jakarta" } = body || {};

    if (!isValidPushSubscription(subscription)) {
      return NextResponse.json(
        { success: false, error: "Format Web Push subscription tidak valid." },
        { status: 400 }
      );
    }

    const safeTime = /^\d{2}:\d{2}$/.test(String(time)) ? String(time) : "07:00";
    let safeTz = "Asia/Jakarta";
    try {
      Intl.DateTimeFormat("en-CA", { timeZone: String(timezone) });
      safeTz = String(timezone);
    } catch {
      safeTz = "Asia/Jakarta";
    }

    const result = await upsertPushSubscription({
      subscription,
      time: safeTime,
      timezone: safeTz,
    });

    if (!result.saved) {
      return NextResponse.json(
        {
          success: false,
          reason: result.reason,
          driver: result.driver,
          message:
            "Penyimpanan push subscription belum dikonfigurasi (set UPSTASH_REDIS_REST_URL & UPSTASH_REDIS_REST_TOKEN).",
        },
        { status: 503 }
      );
    }

    return NextResponse.json({
      success: true,
      driver: result.driver,
      time: safeTime,
      timezone: safeTz,
    });
  } catch (error) {
    console.error("Gagal menyimpan push subscription:", error);
    return NextResponse.json(
      { success: false, error: "Gagal menyimpan langganan notifikasi" },
      { status: 500 }
    );
  }
}

export async function DELETE(request) {
  try {
    const body = await request.json();
    const endpoint = body?.endpoint;
    if (typeof endpoint !== "string" || !endpoint.startsWith("https://")) {
      return NextResponse.json(
        { success: false, error: "Endpoint tidak valid." },
        { status: 400 }
      );
    }

    const result = await deletePushSubscription(endpoint);
    return NextResponse.json({
      success: true,
      deleted: result.deleted,
      driver: result.driver,
    });
  } catch (error) {
    console.error("Gagal menghapus push subscription:", error);
    return NextResponse.json(
      { success: false, error: "Gagal menghapus langganan notifikasi" },
      { status: 500 }
    );
  }
}
