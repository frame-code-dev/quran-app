import { NextResponse } from "next/server";
import crypto from "crypto";
import { setVapidDetails, sendNotification } from "web-push";
import {
  getDailyVerseInTimeZone,
  getDateKeyInTimeZone,
  buildDailyVerseNotificationPayload,
} from "@/utils/dailyVerse";
import {
  listPushSubscriptions,
  deletePushSubscription,
  markSubscriptionSent,
  isVapidConfigured,
  getPushStorageDriver,
} from "@/utils/pushSubscriptionStore";

export const dynamic = "force-dynamic";

function isAuthorizedCron(request) {
  const secret = process.env.CRON_SECRET;
  if (!secret) return false;

  const authHeader = request.headers.get("authorization") || "";
  const expected = `Bearer ${secret}`;
  const a = Buffer.from(authHeader);
  const b = Buffer.from(expected);
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

function getLocalHourInTimeZone(date, timeZone) {
  try {
    const parts = new Intl.DateTimeFormat("en-GB", {
      timeZone: timeZone || "Asia/Jakarta",
      hour: "2-digit",
      hour12: false,
    }).formatToParts(date);
    return Number(parts.find((p) => p.type === "hour")?.value || 0);
  } catch {
    return date.getUTCHours();
  }
}

async function runDailyVerseDispatch(request) {
  if (!isAuthorizedCron(request)) {
    return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
  }

  if (!isVapidConfigured()) {
    return NextResponse.json(
      {
        success: false,
        error:
          "VAPID belum dikonfigurasi (NEXT_PUBLIC_VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY, VAPID_SUBJECT).",
      },
      { status: 503 }
    );
  }

  const driver = getPushStorageDriver();
  if (driver === "unconfigured") {
    return NextResponse.json(
      {
        success: false,
        error: "Storage subscription belum dikonfigurasi untuk environment serverless.",
      },
      { status: 503 }
    );
  }

  setVapidDetails(
    process.env.VAPID_SUBJECT,
    process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY,
    process.env.VAPID_PRIVATE_KEY
  );

  const { searchParams } = new URL(request.url);
  const forceAll = searchParams.get("force") === "1";
  const dailyBatchMode =
    searchParams.get("mode") === "daily" || process.env.CRON_DISPATCH_MODE === "daily";

  const now = new Date();
  const subscriptions = await listPushSubscriptions();

  let sent = 0;
  let skipped = 0;
  let pruned = 0;
  let failed = 0;

  for (const record of subscriptions) {
    const tz = record.timezone || "Asia/Jakarta";
    const todayKey = getDateKeyInTimeZone(now, tz);

    if (!forceAll) {
      if (record.lastSentDate === todayKey) {
        skipped += 1;
        continue;
      }

      if (!dailyBatchMode) {
        const targetHour = Number(String(record.time || "07:00").split(":")[0]);
        const currentHour = getLocalHourInTimeZone(now, tz);
        if (currentHour < targetHour) {
          skipped += 1;
          continue;
        }
      }
    }

    const verse = getDailyVerseInTimeZone(tz, now);
    const payload = buildDailyVerseNotificationPayload(verse, todayKey);

    try {
      await sendNotification(record.subscription, JSON.stringify(payload), {
        TTL: 60 * 60 * 12,
      });
      await markSubscriptionSent(record.id, todayKey);
      sent += 1;
    } catch (err) {
      const statusCode = err?.statusCode;
      if (statusCode === 404 || statusCode === 410) {
        await deletePushSubscription(record.subscription.endpoint);
        pruned += 1;
      } else {
        console.error(`Gagal mengirim push ke ${record.id}:`, err?.message || err);
        failed += 1;
      }
    }
  }

  return NextResponse.json({
    success: true,
    driver,
    checked: subscriptions.length,
    sent,
    skipped,
    pruned,
    failed,
  });
}

export async function GET(request) {
  return runDailyVerseDispatch(request);
}

export async function POST(request) {
  return runDailyVerseDispatch(request);
}
