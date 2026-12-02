import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEMO_SAMPLES,
  extractMetadata,
  classifySourceFromText,
  buildLocalAnalysis,
  buildChatGptPrompt,
  buildIcsContent
} from '../analyzer.js';

test('extractMetadata extracts Turkish dates, times, amounts, and file numbers', () => {
  const meta = extractMetadata(DEMO_SAMPLES.uyap);
  assert.equal(meta.urgencyLevel, 'high');
  assert.ok(meta.dates.some((d) => d.iso === '2026-12-18'));
  assert.ok(meta.times.includes('10:30'));
  assert.ok(meta.fileNumbers.includes('2025/418 E.'));

  const edevletMeta = extractMetadata(DEMO_SAMPLES.edevlet);
  assert.ok(edevletMeta.amounts.includes('3.450,00 TL'));
  assert.ok(edevletMeta.dates.some((d) => d.iso === '2026-12-31'));
});

test('classifySourceFromText detects UYAP, e-Devlet, e-Nabiz, and fallback', () => {
  assert.equal(classifySourceFromText(DEMO_SAMPLES.uyap), 'uyap');
  assert.equal(classifySourceFromText(DEMO_SAMPLES.edevlet), 'edevlet');
  assert.equal(classifySourceFromText(DEMO_SAMPLES.enabiz), 'enabiz');
  assert.equal(classifySourceFromText('Genel bilgilendirme postası'), 'gmail');
});

test('buildLocalAnalysis highlights out-of-range lines for e-Nabiz', () => {
  const result = buildLocalAnalysis('enabiz', DEMO_SAMPLES.enabiz, 'Doktora ne sormalıyım?');
  assert.match(result.text, /Hemoglobin: 11\.2/);
  assert.match(result.text, /hekim/);
});

test('buildChatGptPrompt includes source label and user question', () => {
  const prompt = buildChatGptPrompt('uyap', 'Test tebligat', 'Sürem ne zaman biter?');
  assert.match(prompt, /\[Kaynak: UYAP Vatandaş\]/);
  assert.match(prompt, /Sürem ne zaman biter\?/);
});

test('buildIcsContent produces valid RFC 5545 VCALENDAR output', () => {
  const ics = buildIcsContent({
    title: 'UYAP Duruşma',
    description: 'İstanbul 12. Asliye Hukuk',
    isoDate: '2026-12-18',
    time: '10:30'
  });
  assert.match(ics, /^BEGIN:VCALENDAR/);
  assert.match(ics, /DTSTART:20261218T103000/);
  assert.match(ics, /DTEND:20261218T113000/);
  assert.match(ics, /SUMMARY:UYAP Duruşma/);
  assert.match(ics, /END:VCALENDAR$/);
});
