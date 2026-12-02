/**
 * vault.js
 * Tarayıcı içinde Web Crypto API (PBKDF2 + AES-GCM) kullanarak
 * şifreleri yalnızca yerel cihazda şifreli olarak saklar.
 */

export const DEFAULT_PORTALS = [
  {
    id: 'portal-edevlet',
    name: 'e-Devlet Kapısı',
    icon: '🏛️',
    url: 'https://giris.turkiye.gov.tr/',
    username: '',
    password: '',
    note: 'T.C. Kimlik No ve e-Devlet şifresi',
    isDefault: true
  },
  {
    id: 'portal-uyap',
    name: 'UYAP Vatandaş',
    icon: '⚖️',
    url: 'https://vatandas.uyap.gov.tr/',
    username: '',
    password: '',
    note: 'e-Devlet / Mobil İmza ile giriş',
    isDefault: true
  },
  {
    id: 'portal-enabiz',
    name: 'e-Nabız',
    icon: '🩺',
    url: 'https://enabiz.gov.tr/',
    username: '',
    password: '',
    note: 'T.C. Kimlik No ve e-Nabız / e-Devlet şifresi',
    isDefault: true
  },
  {
    id: 'portal-gmail',
    name: 'Gmail / Google',
    icon: '✉️',
    url: 'https://mail.google.com/',
    username: '',
    password: '',
    note: 'Google hesabı e-posta ve şifre',
    isDefault: true
  },
  {
    id: 'portal-chatgpt',
    name: 'ChatGPT',
    icon: '🤖',
    url: 'https://chatgpt.com/',
    username: '',
    password: '',
    note: 'OpenAI / ChatGPT hesabı',
    isDefault: true
  }
];

const PBKDF2_ITERATIONS = 100000;

function getSubtleCrypto() {
  const cryptoObj = globalThis.crypto;
  if (!cryptoObj || !cryptoObj.subtle) {
    throw new Error('Bu tarayıcıda Web Crypto API desteklenmiyor.');
  }
  return cryptoObj;
}

function bytesToBase64(bytes) {
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

function base64ToBytes(base64) {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

async function deriveAesKey(pin, saltBytes) {
  const { subtle } = getSubtleCrypto();
  const encoder = new TextEncoder();
  const keyMaterial = await subtle.importKey(
    'raw',
    encoder.encode(String(pin)),
    { name: 'PBKDF2' },
    false,
    ['deriveKey']
  );

  return subtle.deriveKey(
    {
      name: 'PBKDF2',
      salt: saltBytes,
      iterations: PBKDF2_ITERATIONS,
      hash: 'SHA-256'
    },
    keyMaterial,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt']
  );
}

export function createInitialVaultEntries() {
  return DEFAULT_PORTALS.map((item) => ({ ...item }));
}

export function normalizePortalUrl(rawUrl = '') {
  const trimmed = rawUrl.trim();
  if (!trimmed) return '';
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

export function maskSecret(value = '') {
  if (!value) return 'Kayıtlı değil';
  if (value.length <= 4) return '••••';
  return `${value.slice(0, 2)}••••${value.slice(-2)}`;
}

export async function encryptVault(entries, pin) {
  if (!pin || String(pin).trim().length < 4) {
    throw new Error('Ana PIN en az 4 karakter olmalıdır.');
  }

  const cryptoObj = getSubtleCrypto();
  const salt = cryptoObj.getRandomValues(new Uint8Array(16));
  const iv = cryptoObj.getRandomValues(new Uint8Array(12));
  const key = await deriveAesKey(pin, salt);

  const payloadJson = JSON.stringify({
    version: 1,
    updatedAt: new Date().toISOString(),
    entries
  });
  const encoded = new TextEncoder().encode(payloadJson);
  const cipherBuffer = await cryptoObj.subtle.encrypt(
    { name: 'AES-GCM', iv },
    key,
    encoded
  );

  return JSON.stringify({
    v: 1,
    salt: bytesToBase64(salt),
    iv: bytesToBase64(iv),
    ciphertext: bytesToBase64(new Uint8Array(cipherBuffer))
  });
}

export async function decryptVault(serializedPayload, pin) {
  if (!serializedPayload) {
    return createInitialVaultEntries();
  }
  if (!pin) {
    throw new Error('Lütfen Ana PIN girin.');
  }

  let parsed;
  try {
    parsed = JSON.parse(serializedPayload);
  } catch {
    throw new Error('Kasa verisi bozuk.');
  }

  const salt = base64ToBytes(parsed.salt);
  const iv = base64ToBytes(parsed.iv);
  const ciphertext = base64ToBytes(parsed.ciphertext);

  const cryptoObj = getSubtleCrypto();
  const key = await deriveAesKey(pin, salt);

  let plainBuffer;
  try {
    plainBuffer = await cryptoObj.subtle.decrypt(
      { name: 'AES-GCM', iv },
      key,
      ciphertext
    );
  } catch {
    throw new Error('Ana PIN hatalı.');
  }

  const decoded = new TextDecoder().decode(plainBuffer);
  const data = JSON.parse(decoded);
  return Array.isArray(data.entries) ? data.entries : createInitialVaultEntries();
}
