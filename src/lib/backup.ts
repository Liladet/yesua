/**
 * Fully offline, encrypted backup of everything the app stores locally.
 * Web Crypto only: PBKDF2 (SHA-256, 150k rounds) -> AES-GCM-256.
 * The survivor carries the resulting `.yesua` file to another device by hand.
 * Nothing here touches a network or a server.
 */
import { withStore } from "./db";

interface EncodedEvidence {
  name: string;
  type: string;
  size: number;
  hash: string;
  createdAt: string;
  gps: string;
  label: string;
  data: string; // base64 of the original blob
}

interface BackupEnvelope {
  v: 1;
  exportedAt: string;
  salt: string; // base64
  iv: string; // base64
  data: string; // base64 of the AES-GCM ciphertext
}

interface PlainPayload {
  settings: unknown;
  evidence: EncodedEvidence[];
  cases: unknown[];
  sosQueue: unknown[];
}

const ITERATIONS = 150_000;

function bytesToBase64(bytes: Uint8Array): string {
  let binary = "";
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

function base64ToBytes(value: string): Uint8Array {
  const binary = atob(value);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

async function blobToBase64(blob: Blob): Promise<string> {
  const buffer = await blob.arrayBuffer();
  return bytesToBase64(new Uint8Array(buffer));
}

function base64ToBlob(value: string, type: string): Blob {
  const bytes = base64ToBytes(value);
  return new Blob([bytes], { type: type || "application/octet-stream" });
}

async function deriveKey(
  password: string,
  salt: Uint8Array,
): Promise<CryptoKey> {
  const material = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(password),
    "PBKDF2",
    false,
    ["deriveKey"],
  );
  return crypto.subtle.deriveKey(
    { name: "PBKDF2", salt, iterations: ITERATIONS, hash: "SHA-256" },
    material,
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt", "decrypt"],
  );
}

async function collectPlain(): Promise<PlainPayload> {
  const [settings, evidence, cases, sosQueue] = await Promise.all([
    withStore<unknown>("settings", "readonly", (s) => s.getAll()),
    withStore<Record<string, unknown>[]>(
      "evidence",
      "readonly",
      (s) => s.getAll(),
    ),
    withStore<unknown[]>("cases", "readonly", (s) => s.getAll()),
    withStore<unknown[]>("sosQueue", "readonly", (s) => s.getAll()),
  ]);

  const encodedEvidence: EncodedEvidence[] = [];
  for (const item of evidence) {
    const blob = item.blob instanceof Blob ? item.blob : null;
    encodedEvidence.push({
      name: String(item.name ?? "file"),
      type: String(item.type ?? ""),
      size: Number(item.size ?? 0),
      hash: String(item.hash ?? ""),
      createdAt: String(item.createdAt ?? ""),
      gps: String(item.gps ?? ""),
      label: String(item.label ?? ""),
      data: blob ? await blobToBase64(blob) : "",
    });
  }

  return {
    settings: Array.isArray(settings) ? settings[0] ?? null : null,
    evidence: encodedEvidence,
    cases: Array.isArray(cases) ? cases : [],
    sosQueue: Array.isArray(sosQueue) ? sosQueue : [],
  };
}

/** Build an encrypted `.yesua` file and trigger a browser download. */
export async function exportBackup(password: string): Promise<void> {
  if (!password || password.length < 4) {
    throw new Error("password_short");
  }
  const plain = await collectPlain();
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const key = await deriveKey(password, salt);
  const plaintext = new TextEncoder().encode(JSON.stringify(plain));
  const cipher = await crypto.subtle.encrypt(
    { name: "AES-GCM", iv },
    key,
    plaintext,
  );

  const envelope: BackupEnvelope = {
    v: 1,
    exportedAt: new Date().toISOString(),
    salt: bytesToBase64(salt),
    iv: bytesToBase64(iv),
    data: bytesToBase64(new Uint8Array(cipher)),
  };

  const blob = new Blob([JSON.stringify(envelope)], {
    type: "application/octet-stream",
  });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  const stamp = new Date().toISOString().slice(0, 10);
  anchor.href = url;
  anchor.download = `yesua-backup-${stamp}.yesua`;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

async function restorePlain(payload: PlainPayload): Promise<void> {
  // Wipe-then-put so an import never leaves stale rows behind.
  for (const store of ["settings", "evidence", "cases", "sosQueue"]) {
    await withStore<undefined>(store, "readwrite", (s) => s.clear());
  }

  if (payload.settings) {
    await withStore<IDBValidKey>("settings", "readwrite", (s) =>
      s.put(payload.settings),
    );
  }
  for (const item of payload.evidence) {
    const record = {
      name: item.name,
      type: item.type,
      size: item.size,
      hash: item.hash,
      createdAt: item.createdAt,
      gps: item.gps,
      label: item.label,
      blob: base64ToBlob(item.data, item.type),
    };
    await withStore<IDBValidKey>("evidence", "readwrite", (s) => s.put(record));
  }
  for (const row of payload.cases) {
    await withStore<IDBValidKey>("cases", "readwrite", (s) => s.put(row));
  }
  for (const row of payload.sosQueue) {
    await withStore<IDBValidKey>("sosQueue", "readwrite", (s) => s.put(row));
  }
}

/**
 * Decrypt a chosen `.yesua` file with a password and restore every store.
 * A wrong password throws `bad_password` and never partially restores.
 */
export async function importBackup(
  file: File,
  password: string,
): Promise<void> {
  if (!password || password.length < 4) {
    throw new Error("password_short");
  }
  const text = await file.text();
  let envelope: BackupEnvelope;
  try {
    envelope = JSON.parse(text) as BackupEnvelope;
  } catch {
    throw new Error("bad_file");
  }
  if (envelope.v !== 1 || !envelope.salt || !envelope.iv || !envelope.data) {
    throw new Error("bad_file");
  }
  const salt = base64ToBytes(envelope.salt);
  const iv = base64ToBytes(envelope.iv);
  const key = await deriveKey(password, salt);
  let plain: PlainPayload;
  try {
    const decrypted = await crypto.subtle.decrypt(
      { name: "AES-GCM", iv },
      key,
      base64ToBytes(envelope.data),
    );
    plain = JSON.parse(new TextDecoder().decode(decrypted)) as PlainPayload;
  } catch {
    throw new Error("bad_password");
  }
  await restorePlain(plain);
}