/**
 * Local case records for the on-device advocate dashboard.
 * Everything lives in the `cases` IndexedDB store — no server, no network.
 * The dashboard password is stored only as a salted hash (see crypto.ts).
 */
import { getSettings, saveSettings, withStore } from "./db";
import { hashPin, randomSalt, verifyPin } from "./crypto";

export type CaseStatus = "new" | "in_review" | "supported" | "closed";

export interface CaseRecord {
  id?: number;
  code: string;
  alias: string;
  region: string;
  incident: string;
  urgency: string;
  organizations: string[];
  status: CaseStatus;
  notes: string;
  createdAt: string;
  updatedAt: string;
}

/** Unambiguous alphabet: no 0/O or 1/I so a code can be read back by phone. */
const CODE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

export function generateCaseCode(): string {
  const bytes = new Uint8Array(6);
  crypto.getRandomValues(bytes);
  let out = "";
  for (let i = 0; i < bytes.length; i += 1) {
    out += CODE_ALPHABET[bytes[i] % CODE_ALPHABET.length];
  }
  return out;
}

export async function listCases(): Promise<CaseRecord[]> {
  const rows = await withStore<CaseRecord[]>("cases", "readonly", (store) =>
    store.getAll(),
  );
  return rows.sort((a, b) => (a.updatedAt < b.updatedAt ? 1 : -1));
}

export async function getCaseByCode(code: string): Promise<CaseRecord | undefined> {
  const needle = code.trim().toUpperCase();
  if (!needle) return undefined;
  const rows = await listCases();
  return rows.find((row) => row.code === needle);
}

export async function createCase(
  input: Omit<CaseRecord, "id" | "status" | "notes" | "createdAt" | "updatedAt"> & {
    status?: CaseStatus;
    notes?: string;
  },
): Promise<CaseRecord> {
  const now = new Date().toISOString();
  const record: CaseRecord = {
    ...input,
    code: (input.code || generateCaseCode()).toUpperCase(),
    status: input.status ?? "new",
    notes: input.notes ?? "",
    createdAt: now,
    updatedAt: now,
  };
  const key = await withStore<IDBValidKey>("cases", "readwrite", (store) =>
    store.add(record),
  );
  return { ...record, id: Number(key) };
}

export async function updateCase(
  id: number,
  patch: Partial<Pick<CaseRecord, "status" | "notes">>,
): Promise<void> {
  const row = await withStore<CaseRecord | undefined>(
    "cases",
    "readonly",
    (store) => store.get(id),
  );
  if (!row) return;
  await withStore<IDBValidKey>("cases", "readwrite", (store) =>
    store.put({ ...row, ...patch, updatedAt: new Date().toISOString() }),
  );
}

/* ------------------------- advocate dashboard gate ------------------------ */

export async function hasAdvocatePassword(): Promise<boolean> {
  const settings = await getSettings();
  return Boolean(settings?.advocateHash && settings?.advocateSalt);
}

export async function setAdvocatePassword(password: string): Promise<void> {
  const salt = randomSalt();
  const hash = await hashPin(password, salt);
  await saveSettings({ advocateSalt: salt, advocateHash: hash });
}

export async function verifyAdvocatePassword(password: string): Promise<boolean> {
  const settings = await getSettings();
  if (!settings?.advocateHash || !settings?.advocateSalt) return false;
  return verifyPin(password, settings.advocateSalt, settings.advocateHash);
}
