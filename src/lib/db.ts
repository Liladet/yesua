/**
 * Local-only persistence (IndexedDB) plus the SOS delivery helper.
 * Evidence, settings and drafts never leave the device. The only network call
 * is the SOS message, which goes to the project's own relay at /api/sos so no
 * bot token is ever stored in the browser.
 */
import type { Lang } from "../data/strings";

export type DisguiseMode = "calculator" | "weather";

export interface ConsentDraft {
  alias: string;
  contact: string;
  region: string;
  incident: string;
  urgency: string;
  organizations: string[];
  savedAt: string;
}

export interface Settings {
  id: string;
  passcodeHash: string;
  passcodeSalt: string;
  duressHash: string;
  duressSalt: string;
  disguise: DisguiseMode;
  lang: Lang;
  telegramToken: string;
  telegramChatId: string;
  checklist: Record<string, boolean>;
  consentDraft: ConsentDraft | null;
  advocateHash?: string;
  advocateSalt?: string;
}

export interface EvidenceItem {
  id?: number;
  name: string;
  type: string;
  size: number;
  hash: string;
  createdAt: string;
  gps: string;
  label: string;
  blob: Blob;
}

export interface SosEntry {
  id?: number;
  createdAt: string;
  payload: string;
  gps: string;
  sent: boolean;
}

const DB_NAME = "safe-steps-ethiopia";
const DB_VERSION = 2;
const SETTINGS_KEY = "app";

let dbPromise: Promise<IDBDatabase> | null = null;

function openDB(): Promise<IDBDatabase> {
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains("settings")) {
        db.createObjectStore("settings", { keyPath: "id" });
      }
      if (!db.objectStoreNames.contains("evidence")) {
        db.createObjectStore("evidence", { keyPath: "id", autoIncrement: true });
      }
      if (!db.objectStoreNames.contains("sosQueue")) {
        db.createObjectStore("sosQueue", { keyPath: "id", autoIncrement: true });
      }
      if (!db.objectStoreNames.contains("cases")) {
        db.createObjectStore("cases", { keyPath: "id", autoIncrement: true });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error("Storage unavailable"));
  });
  return dbPromise;
}

export async function withStore<T>(
  store: string,
  mode: IDBTransactionMode,
  run: (store: IDBObjectStore) => IDBRequest,
): Promise<T> {
  const db = await openDB();
  return new Promise<T>((resolve, reject) => {
    const transaction = db.transaction(store, mode);
    const request = run(transaction.objectStore(store));
    request.onsuccess = () => resolve(request.result as T);
    request.onerror = () => reject(request.error ?? new Error("Storage error"));
  });
}

/* ------------------------------- settings -------------------------------- */

const RELAY = "server-relay";

export async function getSettings(): Promise<Settings | undefined> {
  const row = await withStore<Settings | undefined>(
    "settings",
    "readonly",
    (store) => store.get(SETTINGS_KEY),
  );
  if (!row) return undefined;
  // Alerts go through the server relay, so no bot token is ever kept on the
  // device. This also clears any token typed in earlier versions.
  if (row.telegramToken !== RELAY || row.telegramChatId !== RELAY) {
    const clean = { ...row, telegramToken: RELAY, telegramChatId: RELAY };
    await withStore<IDBValidKey>("settings", "readwrite", (store) =>
      store.put(clean),
    );
    return clean;
  }
  return row;
}

export async function saveSettings(
  patch: Partial<Settings>,
): Promise<Settings> {
  const current = await getSettings();
  const next = { ...(current ?? {}), ...patch, id: SETTINGS_KEY } as Settings;
  await withStore<IDBValidKey>("settings", "readwrite", (store) =>
    store.put(next),
  );
  return next;
}

/* ------------------------------- evidence -------------------------------- */

export async function listEvidence(): Promise<EvidenceItem[]> {
  const rows = await withStore<EvidenceItem[]>("evidence", "readonly", (store) =>
    store.getAll(),
  );
  return rows.sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
}

export async function addEvidence(
  item: Omit<EvidenceItem, "id">,
): Promise<number> {
  const key = await withStore<IDBValidKey>("evidence", "readwrite", (store) =>
    store.add(item),
  );
  return Number(key);
}

export async function deleteEvidence(id: number): Promise<void> {
  await withStore<undefined>("evidence", "readwrite", (store) =>
    store.delete(id),
  );
}

/* ------------------------------- SOS queue -------------------------------- */

export async function queueSos(entry: Omit<SosEntry, "id">): Promise<number> {
  const key = await withStore<IDBValidKey>("sosQueue", "readwrite", (store) =>
    store.add(entry),
  );
  return Number(key);
}

export async function listSosQueue(): Promise<SosEntry[]> {
  return withStore<SosEntry[]>("sosQueue", "readonly", (store) =>
    store.getAll(),
  );
}

export async function markSosSent(id: number): Promise<void> {
  const row = await withStore<SosEntry | undefined>(
    "sosQueue",
    "readonly",
    (store) => store.get(id),
  );
  if (!row) return;
  await withStore<IDBValidKey>("sosQueue", "readwrite", (store) =>
    store.put({ ...row, sent: true }),
  );
}

export async function wipeAll(): Promise<void> {
  for (const store of ["settings", "evidence", "sosQueue", "cases"]) {
    await withStore<undefined>(store, "readwrite", (s) => s.clear());
  }
}

/* ------------------------------ SOS delivery ------------------------------ */

/**
 * Sends the alert text to the project's own relay (/api/sos), which holds the
 * bot token on the server. The first two parameters are kept so existing
 * callers still compile; they are ignored. Returns false when offline or when
 * the relay fails, so the caller can keep the alert queued for a later retry.
 */
export async function sendTelegram(
  _token: string,
  _chatId: string,
  text: string,
): Promise<boolean> {
  if (!navigator.onLine) return false;
  try {
    const response = await fetch("/api/sos", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text }),
    });
    return response.ok;
  } catch {
    return false;
  }
}