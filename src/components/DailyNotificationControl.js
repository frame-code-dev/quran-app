"use client";

import React, { useState, useEffect, useCallback, useId } from "react";
import {
  Bell,
  BellRing,
  BellOff,
  Clock,
  Check,
  Send,
  Smartphone,
  Share,
  AlertCircle,
  Sparkles,
} from "lucide-react";
import { getDailyNotifPrefs } from "@/utils/quranStorage";
import {
  PRESET_NOTIFICATION_TIMES,
  getNotificationEnvironment,
  enableDailyNotifications,
  disableDailyNotifications,
  updateDailyNotificationSchedule,
  showDailyVerseNotification,
  getTodayPayload,
} from "@/utils/dailyNotification";

export default function DailyNotificationControl({
  variant = "full", // 'full' | 'compact'
  onOpenSettings,
}) {
  const switchId = useId();
  const timeInputId = useId();

  const [prefs, setPrefs] = useState(() => getDailyNotifPrefs());
  const [env, setEnv] = useState(() => ({
    supported: true,
    permission: "default",
    isIOS: false,
    isStandalone: false,
    needsIOSInstall: false,
    hasServiceWorker: false,
    hasPushManager: false,
    hasVapidKey: false,
  }));
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState(null); // { type: 'success' | 'info' | 'error', text }
  const [previewPayload, setPreviewPayload] = useState(null);

  const refreshState = useCallback(() => {
    const nextPrefs = getDailyNotifPrefs();
    setPrefs(nextPrefs);
    setEnv(getNotificationEnvironment());
    setPreviewPayload(getTodayPayload(nextPrefs.timezone));
  }, []);

  useEffect(() => {
    refreshState();
    window.addEventListener("quran-storage-update", refreshState);
    return () => window.removeEventListener("quran-storage-update", refreshState);
  }, [refreshState]);

  const showStatusMessage = (type, text) => {
    setFeedback({ type, text });
    setTimeout(() => {
      setFeedback((prev) => (prev?.text === text ? null : prev));
    }, 4500);
  };

  const handleToggle = async (nextChecked) => {
    setBusy(true);
    setFeedback(null);
    try {
      if (nextChecked) {
        const res = await enableDailyNotifications(prefs.time || "07:00");
        if (res.ok) {
          refreshState();
          showStatusMessage(
            "success",
            res.mode === "push"
              ? `Pengingat ayat harian aktif (Push Latar • pukul ${res.prefs.time}).`
              : `Pengingat ayat harian aktif pukul ${res.prefs.time} setiap hari.`
          );
        } else if (res.reason === "ios_install_required") {
          showStatusMessage(
            "info",
            "Di iPhone/iPad, tambahkan SINGGAH ke Layar Utama terlebih dahulu agar notifikasi dapat aktif."
          );
        } else if (res.reason === "denied") {
          showStatusMessage(
            "error",
            "Izin notifikasi diblokir browser. Aktifkan kembali lewat pengaturan situs di bilah alamat."
          );
        } else if (res.reason === "unsupported") {
          showStatusMessage(
            "error",
            "Browser ini belum mendukung Web Notifications."
          );
        } else {
          showStatusMessage("info", "Izin notifikasi belum disetujui.");
        }
      } else {
        await disableDailyNotifications();
        refreshState();
        showStatusMessage("info", "Pengingat ayat harian dinonaktifkan.");
      }
    } catch (err) {
      console.error("Gagal memperbarui pengingat harian:", err);
      showStatusMessage("error", "Terjadi kendala saat mengatur notifikasi.");
    } finally {
      setBusy(false);
    }
  };

  const handleTimeChange = async (nextTime) => {
    if (!nextTime || !/^\d{2}:\d{2}$/.test(nextTime)) return;
    setBusy(true);
    try {
      await updateDailyNotificationSchedule(nextTime);
      refreshState();
      if (prefs.enabled) {
        showStatusMessage("success", `Jadwal pengingat diperbarui ke pukul ${nextTime}.`);
      }
    } finally {
      setBusy(false);
    }
  };

  const handleSendTest = async () => {
    setBusy(true);
    setFeedback(null);
    try {
      if (env.permission !== "granted") {
        const enabledRes = await enableDailyNotifications(prefs.time || "07:00");
        if (!enabledRes.ok) {
          showStatusMessage(
            "info",
            enabledRes.reason === "ios_install_required"
              ? "Pasang SINGGAH ke Layar Utama di Safari iOS terlebih dahulu."
              : "Izinkan notifikasi browser untuk melihat contoh pengingat ayat."
          );
          return;
        }
      }

      const res = await showDailyVerseNotification({ force: true });
      refreshState();
      if (res.shown) {
        showStatusMessage("success", "Notifikasi uji coba Ayat Hari Ini telah dikirim.");
      } else {
        showStatusMessage("error", "Notifikasi tidak dapat ditampilkan oleh browser.");
      }
    } catch (err) {
      console.error("Gagal mengirim notifikasi uji coba:", err);
      showStatusMessage("error", "Gagal mengirim notifikasi uji coba.");
    } finally {
      setBusy(false);
    }
  };

  const isActive = prefs.enabled && env.permission === "granted";

  // === COMPACT VARIANT (Untuk Kartu Ayat Hari Ini di Beranda) ===
  if (variant === "compact") {
    return (
      <div className="mt-4 pt-3.5 border-t border-theme">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 px-3.5 py-2.5 rounded-2xl surface-elevated border border-theme">
          <div className="flex items-start sm:items-center gap-2.5 min-w-0">
            <div
              className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
                isActive
                  ? "bg-[#1B4332] text-[#D4B680]"
                  : "surface-card border border-theme ink-brass"
              }`}
            >
              {isActive ? <BellRing className="w-4 h-4" /> : <Bell className="w-4 h-4" />}
            </div>
            <div className="min-w-0">
              <p className="text-xs font-semibold ink-primary flex items-center gap-1.5 flex-wrap">
                <span>
                  {isActive
                    ? `Pengingat Ayat Harian Aktif • ${prefs.time}`
                    : "Ingatkan Ayat Hari Ini Setiap Hari"}
                </span>
                {isActive && (
                  <span className="text-[10px] font-medium px-1.5 py-0.5 rounded-full surface-accent-soft text-emerald-800 dark:text-emerald-300">
                    {prefs.pushSubscribed ? "Push Latar" : "PWA"}
                  </span>
                )}
              </p>
              <p className="text-[11px] ink-muted leading-snug">
                {isActive
                  ? "Notifikasi ayat pilihan muncul setiap hari untuk mengajak Anda singgah sejenak."
                  : "Dapatkan 1 ayat renungan harian langsung di perangkat Anda tanpa mengganggu."}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
            {isActive ? (
              <>
                <button
                  type="button"
                  onClick={handleSendTest}
                  disabled={busy}
                  className="px-2.5 py-1.5 rounded-xl surface-card border border-theme hover:border-[var(--border-strong)] text-[11px] font-medium ink-primary transition-colors inline-flex items-center gap-1 cursor-pointer disabled:opacity-50"
                >
                  <Send className="w-3 h-3 text-emerald-700" />
                  <span>Uji</span>
                </button>
                {onOpenSettings && (
                  <button
                    type="button"
                    onClick={onOpenSettings}
                    className="px-3 py-1.5 rounded-xl surface-card border border-theme hover:border-[var(--brand-brass)] text-[11px] font-semibold ink-primary transition-colors cursor-pointer"
                  >
                    Atur Jam
                  </button>
                )}
              </>
            ) : (
              <button
                type="button"
                onClick={() => {
                  if (env.needsIOSInstall && onOpenSettings) {
                    onOpenSettings();
                  } else {
                    handleToggle(true);
                  }
                }}
                disabled={busy}
                className="px-3.5 py-1.5 rounded-xl bg-[#1B4332] hover:bg-[#245640] text-white text-xs font-medium transition-colors inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                <Bell className="w-3.5 h-3.5" />
                <span>{busy ? "Mengaktifkan..." : "Aktifkan Notif"}</span>
              </button>
            )}
          </div>
        </div>

        {feedback && (
          <p
            role="status"
            className={`mt-2 text-[11px] px-1 ${
              feedback.type === "error"
                ? "text-red-600 dark:text-red-400"
                : feedback.type === "success"
                  ? "text-emerald-700 dark:text-emerald-400"
                  : "ink-muted"
            }`}
          >
            {feedback.text}
          </p>
        )}
      </div>
    );
  }

  // === FULL VARIANT (Untuk Drawer Ruang Pribadi -> Tab Pengingat) ===
  return (
    <div className="space-y-4">
      {/* Status & Main Switch Card */}
      <div className="p-4 rounded-2xl surface-card border border-theme space-y-3">
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="text-sm font-semibold ink-primary">
                Notifikasi Ayat Hari Ini
              </span>
              <span
                className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                  isActive
                    ? "surface-accent-soft text-emerald-800 dark:text-emerald-300"
                    : "surface-elevated ink-muted"
                }`}
              >
                {isActive
                  ? prefs.pushSubscribed
                    ? "Push Latar Aktif"
                    : "PWA Lokal Aktif"
                  : "Nonaktif"}
              </span>
            </div>
            <p className="text-xs ink-muted leading-relaxed">
              Setiap hari, SINGGAH menghadirkan satu ayat terkurasi untuk mengajak Anda berhenti
              sejenak dan merenung.
            </p>
          </div>

          <label
            htmlFor={switchId}
            className="inline-flex items-center shrink-0 cursor-pointer pt-0.5"
            aria-label="Aktifkan notifikasi Ayat Hari Ini"
          >
            <input
              id={switchId}
              type="checkbox"
              switch=""
              role="switch"
              checked={isActive}
              disabled={busy || env.needsIOSInstall || !env.supported}
              onChange={(e) => handleToggle(e.target.checked)}
              className="w-5 h-5 accent-[#1B4332] cursor-pointer disabled:opacity-40"
            />
          </label>
        </div>

        {/* Permission Denied Warning */}
        {env.permission === "denied" && (
          <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-xs ink-primary flex items-start gap-2">
            <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            <p className="leading-relaxed">
              Izin notifikasi saat ini diblokir oleh browser. Buka ikon gembok / pengaturan situs di
              bilah alamat, ubah <strong>Notifikasi</strong> ke <strong>Izinkan</strong>, lalu
              aktifkan kembali.
            </p>
          </div>
        )}

        {/* iOS Safari Standalone Requirement Guidance */}
        {env.needsIOSInstall && (
          <div className="p-3.5 rounded-xl surface-brass-soft border border-theme text-xs ink-secondary space-y-2">
            <p className="font-semibold ink-primary flex items-center gap-1.5">
              <Smartphone className="w-3.5 h-3.5 ink-brass" />
              <span>Khusus Pengguna iPhone / iPad (iOS 16.4+)</span>
            </p>
            <p className="leading-relaxed">
              Safari iOS hanya mengizinkan notifikasi setelah aplikasi dipasang ke Layar Utama:
              ketuk tombol <Share className="w-3 h-3 inline text-emerald-700 mx-0.5" />{" "}
              <strong>Bagikan</strong> → <strong>Tambah ke Layar Utama</strong>, lalu buka{" "}
              <strong>SINGGAH</strong> dari ikon layar utama.
            </p>
          </div>
        )}

        {feedback && (
          <div
            role="status"
            className={`p-2.5 rounded-xl text-xs flex items-center gap-2 ${
              feedback.type === "error"
                ? "bg-red-500/10 text-red-700 dark:text-red-300 border border-red-500/20"
                : feedback.type === "success"
                  ? "surface-accent-soft text-emerald-800 dark:text-emerald-300 border border-emerald-700/20"
                  : "surface-elevated ink-secondary border border-theme"
            }`}
          >
            {feedback.type === "success" ? (
              <Check className="w-3.5 h-3.5 shrink-0" />
            ) : feedback.type === "error" ? (
              <BellOff className="w-3.5 h-3.5 shrink-0" />
            ) : (
              <Bell className="w-3.5 h-3.5 shrink-0" />
            )}
            <span>{feedback.text}</span>
          </div>
        )}
      </div>

      {/* Time Picker & Calm Presets */}
      <div className="p-4 rounded-2xl surface-card border border-theme space-y-3">
        <div className="flex items-center justify-between gap-2">
          <label
            htmlFor={timeInputId}
            className="text-xs font-semibold uppercase tracking-wider ink-muted flex items-center gap-1.5"
          >
            <Clock className="w-3.5 h-3.5 ink-brass" />
            <span>Waktu Pengingat Harian</span>
          </label>
          <span className="text-[11px] ink-muted">{prefs.timezone}</span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
          {PRESET_NOTIFICATION_TIMES.map((preset) => {
            const selected = prefs.time === preset.time;
            return (
              <button
                key={preset.time}
                type="button"
                disabled={busy}
                onClick={() => handleTimeChange(preset.time)}
                className={`p-2.5 rounded-xl border text-left transition-colors cursor-pointer ${
                  selected
                    ? "border-[#1B4332] surface-accent-soft ring-1 ring-[#1B4332]/25"
                    : "border-theme surface-elevated hover:border-[var(--border-strong)]"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold ink-primary">{preset.label}</span>
                  <span className="text-[11px] font-mono ink-brass">{preset.time}</span>
                </div>
                <p className="text-[10px] ink-muted mt-0.5 truncate">{preset.desc}</p>
              </button>
            );
          })}

          <div className="p-2 rounded-xl border border-theme surface-elevated flex flex-col justify-center">
            <span className="text-[10px] ink-muted mb-1">Jam Lainnya</span>
            <input
              id={timeInputId}
              type="time"
              value={prefs.time || "07:00"}
              disabled={busy}
              onChange={(e) => handleTimeChange(e.target.value)}
              className="w-full text-xs font-mono font-semibold ink-primary bg-transparent focus:outline-none cursor-pointer"
            />
          </div>
        </div>
      </div>

      {/* Live Preview & Test Button */}
      {previewPayload && (
        <div className="p-4 rounded-2xl surface-elevated border border-theme space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-wider ink-muted flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 ink-brass" />
              <span>Pratinjau Notifikasi Hari Ini</span>
            </span>
          </div>

          <div className="p-3 rounded-xl surface-card border border-theme space-y-1 shadow-sm">
            <p className="text-xs font-semibold ink-primary">{previewPayload.title}</p>
            <p className="text-[11px] ink-secondary leading-relaxed">{previewPayload.body}</p>
          </div>

          <button
            type="button"
            onClick={handleSendTest}
            disabled={busy || env.needsIOSInstall || !env.supported}
            className="w-full py-2.5 px-3 rounded-xl bg-[#1B4332] hover:bg-[#245640] text-white text-xs font-medium transition-colors flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
          >
            <Send className="w-3.5 h-3.5" />
            <span>{busy ? "Mengirim..." : "Coba Kirim Notifikasi Sekarang"}</span>
          </button>
        </div>
      )}

      {/* Honest Dual-Layer Delivery Mode Explanation */}
      <div className="p-3.5 rounded-2xl surface-elevated border border-theme text-[11px] ink-muted leading-relaxed">
        {prefs.pushSubscribed ? (
          <span>
            <strong className="ink-primary">Mode Push Latar Aktif:</strong> Perangkat ini terhubung
            ke Web Push SINGGAH sehingga pengingat Ayat Hari Ini tetap tiba tepat waktu meskipun
            browser ditutup.
          </span>
        ) : (
          <span>
            <strong className="ink-primary">Mode PWA Lokal:</strong> Pengingat akan tampil otomatis
            saat jadwal tiba ketika SINGGAH aktif atau melalui sinkronisasi latar PWA. Saat server
            Web Push VAPID diaktifkan pada deploy, pengiriman penuh di latar belakang otomatis aktif.
          </span>
        )}
      </div>
    </div>
  );
}
