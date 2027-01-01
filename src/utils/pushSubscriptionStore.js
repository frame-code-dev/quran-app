// Utilitas penyimpanan subscription Web Push (Dual-driver: Upstash/Vercel KV REST atau file lokal VPS)
import { promises as fs } from "fs";
import path from "path";
import crypto from "crypto";

const REDIS_HASH_KEY = "singgah:push:subscriptions";
const LOCAL_STORE_PATH = path.join(process.cwd(), ".data", "push-subscriptions.json");

function getRedisConfig() {
  const url =
    process.env.UPSTASH_REDIS_REST_URL ||
    process.env.KV_REST_API_URL ||
    "";
  const token =
    process.env.UPSTASH_REDIS_REST_TOKEN ||
    process.env.KV_REST_API_TOKEN ||
    "";
  if (url && token) {
    return { url: url.replace(/\/$/, ""), token };
  }
  return null;
}

export function getPushStorageDriver() {
  if (getRedisConfig()) return "upstash_rest";
  if (process.env.VERCEL && process.env.PUSH_STORAGE_MODE !== "file") {
    return "unconfigured";
  }
  return "local_file";
}

export function isVapidConfigured() {
  return Boolean(
    process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY &&
      process.env.VAPID_PRIVATE_KEY &&
      process.env.VAPID_SUBJECT
  );
}

export function hashEndpoint(endpoint) {
  return crypto.createHash("sha256").update(String(endpoint || "")).digest("hex").slice(0, 32);
}

async function redisCommand(args) {
  const cfg = getRedisConfig();
  if (!cfg) throw new Error("Redis REST credentials tidak dikonfigurasi.");

  const res = await fetch(cfg.url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${cfg.token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(args),
    cache: "no-store",
  });

  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`Redis REST error (${res.status}): ${text}`);
  }
  const data = await res.json();
  return data?.result;
}

async function readLocalMap() {
  try {
    const raw = await fs.readFile(LOCAL_STORE_PATH, "utf8");
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch (err) {
    if (err?.code === "ENOENT") return {};
    throw err;
  }
}

async function writeLocalMap(map) {
  await fs.mkdir(path.dirname(LOCAL_STORE_PATH), { recursive: true });
  await fs.writeFile(LOCAL_STORE_PATH, JSON.stringify(map, null, 2), "utf8");
}

export async function upsertPushSubscription(record) {
  const driver = getPushStorageDriver();
  if (driver === "unconfigured") {
    return { saved: false, driver, reason: "storage_unconfigured" };
  }

  const id = hashEndpoint(record.subscription.endpoint);
  const payload = {
    id,
    subscription: record.subscription,
    time: record.time || "07:00",
    timezone: record.timezone || "Asia/Jakarta",
    lastSentDate: record.lastSentDate || null,
    updatedAt: Date.now(),
  };

  if (driver === "upstash_rest") {
    const existingRaw = await redisCommand(["HGET", REDIS_HASH_KEY, id]);
    if (existingRaw) {
      try {
        const existing = JSON.parse(existingRaw);
        if (!payload.lastSentDate && existing?.lastSentDate) {
          payload.lastSentDate = existing.lastSentDate;
        }
      } catch {
        // ignore parse issue
      }
    }
    await redisCommand(["HSET", REDIS_HASH_KEY, id, JSON.stringify(payload)]);
    return { saved: true, driver, id };
  }

  const map = await readLocalMap();
  if (!payload.lastSentDate && map[id]?.lastSentDate) {
    payload.lastSentDate = map[id].lastSentDate;
  }
  map[id] = payload;
  await writeLocalMap(map);
  return { saved: true, driver, id };
}

export async function deletePushSubscription(endpoint) {
  const driver = getPushStorageDriver();
  if (driver === "unconfigured") {
    return { deleted: false, driver };
  }

  const id = hashEndpoint(endpoint);
  if (driver === "upstash_rest") {
    await redisCommand(["HDEL", REDIS_HASH_KEY, id]);
    return { deleted: true, driver, id };
  }

  const map = await readLocalMap();
  delete map[id];
  await writeLocalMap(map);
  return { deleted: true, driver, id };
}

export async function listPushSubscriptions() {
  const driver = getPushStorageDriver();
  if (driver === "unconfigured") return [];

  if (driver === "upstash_rest") {
    const raw = await redisCommand(["HVALS", REDIS_HASH_KEY]);
    if (!Array.isArray(raw)) return [];
    return raw
      .map((item) => {
        try {
          return typeof item === "string" ? JSON.parse(item) : item;
        } catch {
          return null;
        }
      })
      .filter((item) => item?.subscription?.endpoint);
  }

  const map = await readLocalMap();
  return Object.values(map).filter((item) => item?.subscription?.endpoint);
}

export async function markSubscriptionSent(id, dateKey) {
  const driver = getPushStorageDriver();
  if (driver === "unconfigured") return;

  if (driver === "upstash_rest") {
    const raw = await redisCommand(["HGET", REDIS_HASH_KEY, id]);
    if (!raw) return;
    try {
      const parsed = JSON.parse(raw);
      parsed.lastSentDate = dateKey;
      parsed.updatedAt = Date.now();
      await redisCommand(["HSET", REDIS_HASH_KEY, id, JSON.stringify(parsed)]);
    } catch {
      // ignore
    }
    return;
  }

  const map = await readLocalMap();
  if (map[id]) {
    map[id].lastSentDate = dateKey;
    map[id].updatedAt = Date.now();
    await writeLocalMap(map);
  }
}
