/**
 * Small Web Crypto helpers. No dependencies, no network, no secrets baked in.
 * Everything runs locally in the browser.
 */

function toHex(bytes: Uint8Array): string {
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

/** A random hex salt used to keep stored PIN hashes unique. */
export function randomSalt(byteLength = 16): string {
  const bytes = new Uint8Array(byteLength);
  crypto.getRandomValues(bytes);
  return toHex(bytes);
}

/** SHA-256 of a string or raw buffer, returned as lowercase hex. */
export async function sha256Hex(input: string | ArrayBuffer): Promise<string> {
  const data = typeof input === "string" ? new TextEncoder().encode(input) : input;
  const digest = await crypto.subtle.digest("SHA-256", data);
  return toHex(new Uint8Array(digest));
}

/** Salted hash of a PIN, as stored in IndexedDB. */
export async function hashPin(pin: string, salt: string): Promise<string> {
  return sha256Hex(`${salt}:${pin}`);
}

/** Constant-ish comparison of a typed PIN against a stored salted hash. */
export async function verifyPin(
  pin: string,
  salt: string,
  hash: string,
): Promise<boolean> {
  if (!salt || !hash) return false;
  const candidate = await hashPin(pin, salt);
  return candidate === hash;
}

/** Chain-of-custody digest for an uploaded evidence file. */
export async function hashBlob(buffer: ArrayBuffer): Promise<string> {
  return sha256Hex(buffer);
}

/** First N characters of a hex digest, used for the verified badge. */
export function shortHash(hex: string, length = 8): string {
  return hex.slice(0, length);
}