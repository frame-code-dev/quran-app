// Engine Notifikasi Ayat Hari Ini SINGGAH (Dual-Layer: PWA/SW Lokal + Web Push VAPID)
import {
  getDailyVerseInTimeZone,
  getDateKeyInTimeZone,
  buildDailyVerseNotificationPayload,
} from "@/utils/dailyVerse";
import {
  getDailyNotifPrefs,
  saveDailyNotifPrefs,
  detectLocalTimeZone,
} from "@/utils/quranStorage";

const NOTIF_META_CACHE = "singgah-notif-meta-v1";
const NOTIF_META_KEY = "/__singgah_daily_notif_meta__";

export const PRESET_NOTIFICATION_TIMES = [
  { time: "05:30", label: "Subuh", desc: "Awali pagi tenang" },
  { time: "07:00", label: "Pagi", desc: "Sebelum beraktivitas" },
  { time: "12:30", label: "Siang", desc: "Jeda istirahat" },
  { time: "17:30", label: "Petang", desc: "Penghujung sore" },
  { time: "20:30", label: "Malam", desc: "Renungan sebelum tidur" },
];

export function urlBase64ToUint8Array(base64String) {
  const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, "+").replace(/_/g, "/");
  const rawData = window.atob(base64);
  const outputArray = new Uint8Array(rawData.length);
  for (let i = 0; i < rawData.length; i += 1) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}

export function getNotificationEnvironment() {
  if (typeof window === "undefined") {
    return {
      supported: false,
      permission: "unsupported",
      isIOS: false,
      isStandalone: false,
      needsIOSInstall: false,
      hasServiceWorker: false,
      hasPushManager: false,
      hasVapidKey: false,
    };
  }

  const ua = window.navigator.userAgent.toLowerCase();
  const isIOS = /iphone|ipad|ipod/.test(ua);
  const isStandalone =
    window.matchMedia?.("(display-mode: standalone)").matches ||
    window.navigator.standalone === true;
  const supported = "Notification" in window;
  const permission = supported ? Notification.permission : "unsupported";
  const hasServiceWorker = "serviceWorker" in navigator;
  const hasPushManager = "PushManager" in window;
  const hasVapidKey = Boolean(process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY);

  return {
    supported,
    permission,
    isIOS,
    isStandalone,
    needsIOSInstall: isIOS && !isStandalone,
    hasServiceWorker,
    hasPushManager,
    hasVapidKey,
  };
}

export function parseTimeToMinutes(timeStr = "07:00") {
  if (typeof timeStr !== "string" || !/^\d{2}:\d{2}$/.test(timeStr)) return 7 * 60;
  const [h, m] = timeStr.split(":").map(Number);
  return h * 60 + m;
}

export function getTodayPayload(timeZone = detectLocalTimeZone(), customVerse = null) {
  const verse = customVerse || getDailyVerseInTimeZone(timeZone, new Date());
  const dateKey = getDateKeyInTimeZone(new Date(), timeZone);
  return buildDailyVerseNotificationPayload(verse, dateKey);
}

async function getActiveServiceWorkerRegistration() {
  if (typeof navigator === "undefined" || !("serviceWorker" in navigator)) return null;
  try {
    const existing = await navigator.serviceWorker.getRegistration();
    if (!existing) return null;
    return await navigator.serviceWorker.ready;
  } catch {
    return null;
  }
}

export async function syncPrefsToServiceWorker(prefs = getDailyNotifPrefs()) {
  if (typeof window === "undefined") return;
  const fallbackPayload = getTodayPayload(prefs.timezone || detectLocalTimeZone());

  // 1. Tulis ke Cache API langsung agar tersedia meski SW belum aktif
  if ("caches" in window) {
    try {
      const cache = await caches.open(NOTIF_META_CACHE);
      await cache.put(
        NOTIF_META_KEY,
        new Response(
          JSON.stringify({ prefs, fallbackPayload, syncedAt: Date.now() }),
          { headers: { "Content-Type": "application/json" } }
        )
      );
    } catch {
      // ignore cache storage errors
    }
  }

  // 2. Kirim pesan ke SW aktif bila tersedia
  try {
    const reg = await getActiveServiceWorkerRegistration();
    const target = navigator.serviceWorker?.controller || reg?.active;
    if (target) {
      target.postMessage({
        type: "SINGGAH_SYNC_NOTIF_PREFS",
        prefs,
        fallbackPayload,
      });
    }
  } catch {
    // ignore postMessage errors
  }
}

async function registerPeriodicSyncBestEffort(reg) {
  if (!reg || !("periodicSync" in reg)) return false;
  try {
    if ("permissions" in navigator) {
      const status = await navigator.permissions.query({
        name: "periodic-background-sync",
      });
      if (status.state !== "granted") return false;
    }
    await reg.periodicSync.register("singgah-daily-verse", {
      minInterval: 12 * 60 * 60 * 1000, // 12 jam (best-effort browser)
    });
    return true;
  } catch {
    return false;
  }
}

async function unregisterPeriodicSyncBestEffort(reg) {
  if (!reg || !("periodicSync" in reg)) return;
  try {
    await reg.periodicSync.unregister("singgah-daily-verse");
  } catch {
    // ignore
  }
}

async function subscribeWebPushIfConfigured(reg, { time, timezone }) {
  const vapidPublicKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
  if (!vapidPublicKey || !reg?.pushManager) {
    return { subscribed: false, reason: "vapid_not_configured" };
  }

  try {
    let sub = await reg.pushManager.getSubscription();
    if (!sub) {
      sub = await reg.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(vapidPublicKey),
      });
    }

    const res = await fetch("/api/notifications/subscribe", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        subscription: sub.toJSON(),
        time,
        timezone,
      }),
    });

    if (!res.ok) {
      return { subscribed: false, reason: "server_unavailable" };
    }
    const json = await res.json();
    return {
      subscribed: Boolean(json?.success),
      driver: json?.driver || null,
      reason: json?.reason || null,
    };
  } catch (err) {
    console.warn("Web Push subscribe fallback ke mode lokal PWA:", err);
    return { subscribed: false, reason: "subscribe_failed" };
  }
}

async function unsubscribeWebPushIfPresent(reg) {
  if (!reg?.pushManager) return;
  try {
    const sub = await reg.pushManager.getSubscription();
    if (!sub) return;
    const endpoint = sub.endpoint;
    await sub.unsubscribe().catch(() => {});
    await fetch("/api/notifications/subscribe", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ endpoint }),
    }).catch(() => {});
  } catch {
    // ignore
  }
}

/**
 * Menampilkan notifikasi Ayat Hari Ini via ServiceWorkerRegistration.showNotification
 * dengan fallback aman ke new Notification() (penting saat dev/desktop).
 */
export async function showDailyVerseNotification({
  force = false,
  customVerse = null,
} = {}) {
  const env = getNotificationEnvironment();
  if (!env.supported || env.permission !== "granted") {
    return { shown: false, reason: env.permission };
  }

  const prefs = getDailyNotifPrefs();
  const tz = prefs.timezone || detectLocalTimeZone();
  const payload = getTodayPayload(tz, customVerse);
  const tag = force ? `singgah-daily-test-${Date.now()}` : payload.tag;

  const reg = await getActiveServiceWorkerRegistration();
  if (reg && typeof reg.showNotification === "function") {
    await reg.showNotification(payload.title, {
      body: payload.body,
      icon: payload.icon,
      badge: payload.badge,
      tag,
      renotify: force,
      data: { url: payload.url, dateKey: payload.dateKey },
      actions: [{ action: "open", title: "Baca & Renungkan" }],
    });
  } else {
    const notif = new Notification(payload.title, {
      body: payload.body,
      icon: payload.icon,
      tag,
    });
    notif.onclick = () => {
      window.focus();
      window.location.href = payload.url;
      notif.close();
    };
  }

  if (!force) {
    const updated = saveDailyNotifPrefs({ lastNotifiedDate: payload.dateKey });
    await syncPrefsToServiceWorker(updated);
  }

  return { shown: true, payload };
}

/**
 * Mengaktifkan pengingat Ayat Hari Ini (Dual-Layer: Lokal SW + Web Push jika tersedia).
 */
export async function enableDailyNotifications(time = "07:00") {
  const env = getNotificationEnvironment();
  if (env.needsIOSInstall) {
    return { ok: false, reason: "ios_install_required" };
  }
  if (!env.supported) {
    return { ok: false, reason: "unsupported" };
  }

  let permission = env.permission;
  if (permission === "default") {
    permission = await Notification.requestPermission();
  }

  if (permission !== "granted") {
    return { ok: false, reason: permission === "denied" ? "denied" : "dismissed" };
  }

  const timezone = detectLocalTimeZone();
  const reg = await getActiveServiceWorkerRegistration();

  let pushSubscribed = false;
  if (reg) {
    await registerPeriodicSyncBestEffort(reg);
    const pushResult = await subscribeWebPushIfConfigured(reg, { time, timezone });
    pushSubscribed = pushResult.subscribed;
  }

  const prefs = saveDailyNotifPrefs({
    enabled: true,
    time,
    timezone,
    pushSubscribed,
  });

  await syncPrefsToServiceWorker(prefs);

  return {
    ok: true,
    mode: pushSubscribed ? "push" : "local_sw",
    prefs,
  };
}

/**
 * Memperbarui jam pengingat harian dan menyinkronkan ke SW & server Web Push.
 */
export async function updateDailyNotificationSchedule(time) {
  const timezone = detectLocalTimeZone();
  const current = getDailyNotifPrefs();
  const prefs = saveDailyNotifPrefs({ time, timezone });

  const reg = await getActiveServiceWorkerRegistration();
  if (prefs.enabled && reg) {
    const pushResult = await subscribeWebPushIfConfigured(reg, { time, timezone });
    if (pushResult.subscribed !== current.pushSubscribed) {
      const updated = saveDailyNotifPrefs({ pushSubscribed: pushResult.subscribed });
      await syncPrefsToServiceWorker(updated);
      return updated;
    }
  }

  await syncPrefsToServiceWorker(prefs);
  return prefs;
}

/**
 * Menonaktifkan pengingat Ayat Hari Ini.
 */
export async function disableDailyNotifications() {
  const reg = await getActiveServiceWorkerRegistration();
  if (reg) {
    await unregisterPeriodicSyncBestEffort(reg);
    await unsubscribeWebPushIfPresent(reg);
  }

  const prefs = saveDailyNotifPrefs({
    enabled: false,
    pushSubscribed: false,
  });
  await syncPrefsToServiceWorker(prefs);
  return prefs;
}

/**
 * Mengecek apakah pengingat hari ini sudah waktunya tampil (catch-up saat aplikasi dibuka/aktif).
 */
export async function checkAndTriggerDueDailyNotification() {
  const env = getNotificationEnvironment();
  if (!env.supported || env.permission !== "granted") {
    return { triggered: false, reason: "no_permission" };
  }

  const prefs = getDailyNotifPrefs();
  if (!prefs.enabled) {
    return { triggered: false, reason: "disabled" };
  }

  const tz = prefs.timezone || detectLocalTimeZone();
  const now = new Date();
  const todayKey = getDateKeyInTimeZone(now, tz);

  if (prefs.lastNotifiedDate === todayKey) {
    return { triggered: false, reason: "already_sent_today" };
  }

  const currentMinutes = now.getHours() * 60 + now.getMinutes();
  const scheduledMinutes = parseTimeToMinutes(prefs.time);

  if (currentMinutes < scheduledMinutes) {
    return {
      triggered: false,
      reason: "before_schedule",
      delayMs: (scheduledMinutes - currentMinutes) * 60 * 1000 - now.getSeconds() * 1000,
    };
  }

  const result = await showDailyVerseNotification({ force: false });
  return { triggered: result.shown, reason: result.shown ? "sent" : result.reason };
}
