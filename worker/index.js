/* eslint-disable no-restricted-globals */
// SINGGAH Custom Service Worker — Handler Web Push, Periodic Sync & Klik Notifikasi Ayat Harian

const NOTIF_META_CACHE = "singgah-notif-meta-v1";
const NOTIF_META_KEY = "/__singgah_daily_notif_meta__";

async function readStoredMeta() {
  try {
    const cache = await caches.open(NOTIF_META_CACHE);
    const res = await cache.match(NOTIF_META_KEY);
    if (!res) return null;
    return await res.json();
  } catch {
    return null;
  }
}

async function writeStoredMeta(meta) {
  try {
    const cache = await caches.open(NOTIF_META_CACHE);
    await cache.put(
      NOTIF_META_KEY,
      new Response(JSON.stringify(meta), {
        headers: { "Content-Type": "application/json" },
      })
    );
  } catch {
    // ignore cache write error
  }
}

function getLocalDateKey(date, timeZone) {
  try {
    const parts = new Intl.DateTimeFormat("en-CA", {
      timeZone: timeZone || "Asia/Jakarta",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).formatToParts(date);
    const y = parts.find((p) => p.type === "year")?.value;
    const m = parts.find((p) => p.type === "month")?.value;
    const d = parts.find((p) => p.type === "day")?.value;
    if (y && m && d) return `${y}-${m}-${d}`;
  } catch {
    // fallback below
  }
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function getLocalMinutes(date, timeZone) {
  try {
    const parts = new Intl.DateTimeFormat("en-GB", {
      timeZone: timeZone || "Asia/Jakarta",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    }).formatToParts(date);
    const h = Number(parts.find((p) => p.type === "hour")?.value || 0);
    const m = Number(parts.find((p) => p.type === "minute")?.value || 0);
    return h * 60 + m;
  } catch {
    return date.getHours() * 60 + date.getMinutes();
  }
}

function parseScheduledMinutes(timeStr) {
  if (typeof timeStr !== "string" || !/^\d{2}:\d{2}$/.test(timeStr)) return 7 * 60;
  const [h, m] = timeStr.split(":").map(Number);
  return h * 60 + m;
}

async function displaySinggahNotification(payload) {
  const title = payload?.title || "SINGGAH • Ayat Hari Ini";
  const options = {
    body:
      payload?.body ||
      "Berhenti sejenak untuk membaca dan merenungi ayat pilihan hari ini.",
    icon: payload?.icon || "/icons/icon-192x192.png",
    badge: payload?.badge || "/icons/badge-72x72.png",
    tag: payload?.tag || "singgah-daily-verse",
    renotify: Boolean(payload?.renotify),
    data: {
      url: payload?.url || "/",
      dateKey: payload?.dateKey || null,
    },
    actions: [
      {
        action: "open",
        title: "Baca & Renungkan",
      },
    ],
  };

  await self.registration.showNotification(title, options);
}

// 1. Layer 2: True Web Push Event (berjalan meski aplikasi/browser tertutup penuh)
self.addEventListener("push", (event) => {
  event.waitUntil(
    (async () => {
      let payload = null;
      if (event.data) {
        try {
          payload = event.data.json();
        } catch {
          payload = {
            title: "SINGGAH • Ayat Hari Ini",
            body: event.data.text(),
          };
        }
      }

      if (!payload) {
        try {
          const res = await fetch("/api/notifications/daily-verse", { cache: "no-store" });
          if (res.ok) {
            const json = await res.json();
            payload = json?.notification || null;
          }
        } catch {
          // ignore network error
        }
      }

      await displaySinggahNotification(payload || {});

      const meta = (await readStoredMeta()) || {};
      if (payload?.dateKey) {
        meta.prefs = {
          ...(meta.prefs || {}),
          lastNotifiedDate: payload.dateKey,
        };
        await writeStoredMeta(meta);
      }
    })()
  );
});

// 2. Layer 1: Periodic Background Sync (Android Chrome PWA ter-install)
self.addEventListener("periodicsync", (event) => {
  if (event.tag !== "singgah-daily-verse") return;

  event.waitUntil(
    (async () => {
      const meta = await readStoredMeta();
      const prefs = meta?.prefs;
      if (!prefs?.enabled) return;

      const now = new Date();
      const tz = prefs.timezone || "Asia/Jakarta";
      const todayKey = getLocalDateKey(now, tz);
      if (prefs.lastNotifiedDate === todayKey) return;

      const currentMin = getLocalMinutes(now, tz);
      const targetMin = parseScheduledMinutes(prefs.time);
      if (currentMin < targetMin) return;

      let payload = meta?.fallbackPayload || null;
      try {
        const res = await fetch(
          `/api/notifications/daily-verse?tz=${encodeURIComponent(tz)}`,
          { cache: "no-store" }
        );
        if (res.ok) {
          const json = await res.json();
          if (json?.notification) payload = json.notification;
        }
      } catch {
        // Offline: gunakan fallbackPayload terakhir
      }

      if (!payload) return;

      await displaySinggahNotification({
        ...payload,
        tag: `singgah-daily-verse-${todayKey}`,
        dateKey: todayKey,
      });

      meta.prefs.lastNotifiedDate = todayKey;
      await writeStoredMeta(meta);
    })()
  );
});

// 3. Sinkronisasi preferensi & permintaan tampil notifikasi dari main thread
self.addEventListener("message", (event) => {
  const data = event.data;
  if (!data || typeof data !== "object") return;

  if (data.type === "SINGGAH_SYNC_NOTIF_PREFS") {
    event.waitUntil(
      writeStoredMeta({
        prefs: data.prefs || null,
        fallbackPayload: data.fallbackPayload || null,
        syncedAt: Date.now(),
      })
    );
  } else if (data.type === "SINGGAH_SHOW_NOTIF" && data.payload) {
    event.waitUntil(displaySinggahNotification(data.payload));
  }
});

// 4. Klik notifikasi -> buka atau fokus langsung ke ayat tujuan
self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const targetUrl = event.notification?.data?.url || "/";

  event.waitUntil(
    (async () => {
      const fullUrl = new URL(targetUrl, self.location.origin).href;
      const clientList = await self.clients.matchAll({
        type: "window",
        includeUncontrolled: true,
      });

      for (const client of clientList) {
        if (client.url.startsWith(self.location.origin) && "focus" in client) {
          if ("navigate" in client) {
            try {
              await client.navigate(fullUrl);
            } catch {
              // ignore navigate restriction
            }
          }
          return client.focus();
        }
      }

      if (self.clients.openWindow) {
        return self.clients.openWindow(fullUrl);
      }
      return undefined;
    })()
  );
});
