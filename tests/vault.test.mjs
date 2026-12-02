import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_PORTALS,
  createInitialVaultEntries,
  normalizePortalUrl,
  maskSecret,
  encryptVault,
  decryptVault
} from '../vault.js';

test('createInitialVaultEntries includes e-Devlet, UYAP, e-Nabız, Gmail, and ChatGPT', () => {
  const entries = createInitialVaultEntries();
  assert.equal(entries.length, DEFAULT_PORTALS.length);
  const ids = entries.map((e) => e.id);
  assert.ok(ids.includes('portal-edevlet'));
  assert.ok(ids.includes('portal-uyap'));
  assert.ok(ids.includes('portal-enabiz'));
  assert.ok(ids.includes('portal-gmail'));
  assert.ok(ids.includes('portal-chatgpt'));
});

test('normalizePortalUrl prepends https:// when missing', () => {
  assert.equal(normalizePortalUrl('turkiye.gov.tr'), 'https://turkiye.gov.tr');
  assert.equal(normalizePortalUrl('https://enabiz.gov.tr/'), 'https://enabiz.gov.tr/');
  assert.equal(normalizePortalUrl('  '), '');
});

test('maskSecret masks sensitive strings without leaking full secret', () => {
  assert.equal(maskSecret(''), 'Kayıtlı değil');
  assert.equal(maskSecret('1234'), '••••');
  assert.equal(maskSecret('12345678901'), '12••••01');
});

test('encryptVault and decryptVault round-trip entries with AES-GCM and reject wrong PIN', async () => {
  const entries = createInitialVaultEntries();
  entries[0].username = '12345678901';
  entries[0].password = 'GizliSifre!2026';

  const encrypted = await encryptVault(entries, '4829');
  assert.ok(!encrypted.includes('GizliSifre!2026'));
  assert.ok(!encrypted.includes('12345678901'));

  const decrypted = await decryptVault(encrypted, '4829');
  assert.equal(decrypted[0].username, '12345678901');
  assert.equal(decrypted[0].password, 'GizliSifre!2026');

  await assert.rejects(() => decryptVault(encrypted, '0000'), {
    message: 'Ana PIN hatalı.'
  });
});
