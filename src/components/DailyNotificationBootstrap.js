"use client";

import { useEffect } from "react";
import {
  checkAndTriggerDueDailyNotification,
  syncPrefsToServiceWorker,
} from "@/utils/dailyNotification";
import { getDailyNotifPrefs } from "@/utils/quranStorage";

/**
 * Komponen latar tak terlihat yang menjaga jadwal notifikasi Ayat Hari Ini SINGGAH
 * tetap sinkron setiap kali aplikasi dibuka, tab kembali aktif, atau saat jam pengingat tiba.
 */
export default function DailyNotificationBootstrap() {
  useEffect(() => {
    let timerId = null;
    let cancelled = false;

    const scheduleCheck = async () => {
      if (cancelled) return;
      if (timerId) {
        clearTimeout(timerId);
        timerId = null;
      }

      const prefs = getDailyNotifPrefs();
      if (!prefs.enabled) return;

      await syncPrefsToServiceWorker(prefs);
      const res = await checkAndTriggerDueDailyNotification();

      if (
        !cancelled &&
        res?.reason === "before_schedule" &&
        typeof res.delayMs === "number" &&
        res.delayMs > 0 &&
        res.delayMs <= 24 * 60 * 60 * 1000
      ) {
        timerId = setTimeout(() => {
          checkAndTriggerDueDailyNotification();
        }, Math.max(1500, res.delayMs));
      }
    };

    const handleVisibility = () => {
      if (document.visibilityState === "visible") {
        scheduleCheck();
      }
    };

    scheduleCheck();
    document.addEventListener("visibilitychange", handleVisibility);
    window.addEventListener("quran-storage-update", scheduleCheck);

    return () => {
      cancelled = true;
      if (timerId) clearTimeout(timerId);
      document.removeEventListener("visibilitychange", handleVisibility);
      window.removeEventListener("quran-storage-update", scheduleCheck);
    };
  }, []);

  return null;
}
