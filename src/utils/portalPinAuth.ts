// Helpers for Customer App 4-digit PIN hashing & same-device trusted login

const DEVICE_TOKEN_PREFIX = 'garment_os_portal_device_v1_';

function clean10(phone: string): string {
  return (phone || '').replace(/\D/g, '').slice(-10);
}

/**
 * Computes a salted SHA-256 hex digest for a customer's 4-digit PIN.
 */
export async function hashCustomerPin(phone: string, pin: string): Promise<string> {
  const normalizedPhone = clean10(phone);
  const input = `garment_os_pin_v1:${normalizedPhone}:${pin.trim()}`;
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const data = new TextEncoder().encode(input);
    const hashBuf = await crypto.subtle.digest('SHA-256', data);
    return Array.from(new Uint8Array(hashBuf))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  // Deterministic fallback for non-secure local contexts
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return `fb_${(h >>> 0).toString(16)}`;
}

function deviceKey(storeUserId: string | undefined, phone: string): string {
  return `${DEVICE_TOKEN_PREFIX}${storeUserId || 'default'}_${clean10(phone)}`;
}

export function getStoredDeviceToken(storeUserId: string | undefined, phone: string): string | null {
  try {
    return localStorage.getItem(deviceKey(storeUserId, phone));
  } catch {
    return null;
  }
}

export function getOrCreateDeviceToken(storeUserId: string | undefined, phone: string): string {
  const existing = getStoredDeviceToken(storeUserId, phone);
  if (existing) return existing;
  const token =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID()
      : `dev_${Date.now()}_${Math.random().toString(36).slice(2, 12)}`;
  try {
    localStorage.setItem(deviceKey(storeUserId, phone), token);
  } catch {}
  return token;
}

export function clearStoredDeviceToken(storeUserId: string | undefined, phone: string): void {
  try {
    localStorage.removeItem(deviceKey(storeUserId, phone));
  } catch {}
}
