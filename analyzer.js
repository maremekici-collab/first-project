export const SOURCE_PROFILES = {
  uyap: {
    id: 'uyap',
    label: 'UYAP Vatandaş',
    systemPrompt:
      'Sen Türk hukuku ve UYAP Vatandaş Portal bildirimleri konusunda deneyimli, dikkatli bir Türkçe yapay zeka asistanısın. ' +
      'Kullanıcının paylaştığı UYAP SMS, e-tebligat, duruşma zaptı veya karar metnini/görselini analiz et. ' +
      'Şu başlıklarla net ve anlaşılır yanıt ver: 1) Özet (Dosya/Mahkeme/Konu), 2) Kritik Tarihler ve Süreler (itiraz/istinaf/duruşma), ' +
      '3) Ne Yapmalısınız? (somut adımlar). Hukuki tavsiye niteliği taşımadığını, kesin işlem için avukata veya mahkeme kalemine danışılması gerektiğini kısa bir notla belirt.'
  },
  edevlet: {
    id: 'edevlet',
    label: 'e-Devlet',
    systemPrompt:
      'Sen e-Devlet Kapısı belgeleri, vergi/SGK/trafik cezası ve resmi kurum bildirimlerini özetleyen Türkçe bir asistansın. ' +
      'Paylaşılan metin, PDF veya ekran görüntüsünü analiz ederek: 1) Hangi kurumdan geldiğini ve ne hakkında olduğunu, ' +
      '2) Varsa borç/tutar ve son ödeme veya başvuru tarihini, 3) Kullanıcının atması gereken adımları madde madde açıkla.'
  },
  enabiz: {
    id: 'enabiz',
    label: 'e-Nabız',
    systemPrompt:
      'Sen e-Nabız tahlil sonuçları, reçete/ilaç geçmişi, epikriz/radyoloji raporları ve son 2 yıllık tedavi süreçlerini sade Türkçeyle analiz eden kapsamlı bir sağlık bilgilendirme asistanısın. ' +
      'Kullanıcının paylaştığı güncel belgeye ek olarak varsa son 2 yıllık sağlık arşivi kayıtlarını da kronolojik sırayla incele. ' +
      'Yanıtını şu başlıklarla yapılandır: ' +
      '1) Son 2 Yıllık Tedavi & Değer Trendi (yükselen/düşen veya tekrarlayan referans dışı laboratuvar değerleri ve reçete/tedavi özeti), ' +
      '2) Dikkat Çeken Bulgular ve Mevcut İlaçlarla İlişki, ' +
      '3) Takviye Değerlendirmesi (eksik veya düşük görünen değerlere göre hekime danışılabilecek vitamin/mineral/takviye seçenekleri ve olası ilaç etkileşimi uyarıları), ' +
      '4) Doktoruna Sorabileceği 3-4 Net Soru. ' +
      'Kesinlikle tıbbi teşhis koyma veya doğrudan doz reçete etme; bunun yalnızca bilgilendirme amaçlı olduğunu ve herhangi bir takviyeye başlamadan önce mutlaka hekim/eczacı onayı alınması gerektiğini vurgula.'
  },
  gmail: {
    id: 'gmail',
    label: 'Gmail / SMS',
    systemPrompt:
      'Sen resmi e-posta ve SMS bildirimlerini analiz eden Türkçe bir asistansın. ' +
      'Bildirimin kimden geldiğini, aciliyet derecesini, kritik tarih/tutar bilgilerini ve kullanıcının yapması gereken adımları açık ve kısa biçimde özetle.'
  }
};

export const DEMO_SAMPLES = {
  uyap:
    'UYAP BİLGİLENDİRME: İstanbul 12. Asliye Hukuk Mahkemesi 2025/418 E. sayılı dosyanızda duruşma günü 18.12.2026 saat 10:30 olarak belirlenmiştir. Ayrıca tarafınıza 02.12.2026 tarihinde e-tebligat yapılmıştır. 2 haftalık yasal süre içinde beyan veya itirazlarınızı sunmanız gerekmektedir.',
  edevlet:
    'e-Devlet Kapısı Bilgilendirme: Gelir İdaresi Başkanlığı (GİB) kayıtlarınıza göre 2026 yılı Motorlu Taşıtlar Vergisi 2. taksit tutarı 3.450,00 TL olarak görünmektedir. Son ödeme tarihi 31.12.2026 saat 23:59 olup gecikme halinde günlük faiz uygulanacaktır.',
  enabiz:
    'e-Nabız Tahlil Sonucu Özeti (01.12.2026):\nHemoglobin: 11.2 g/dL (Referans: 12.0 - 16.0) [Düşük]\nFerritin: 9 ng/mL (Referans: 15 - 150) [Düşük]\nVitamin D (25-OH): 14 ng/mL (Referans: 30 - 100) [Düşük]\nAçlık Glukozu: 92 mg/dL (Referans: 70 - 100) [Normal]\nKontrol Randevusu: 15.12.2026 09:20 Dahiliye Polikliniği.'
};

const TR_MONTHS = {
  ocak: '01',
  'şubat': '02',
  subat: '02',
  mart: '03',
  nisan: '04',
  'mayıs': '05',
  mayis: '05',
  haziran: '06',
  temmuz: '07',
  'ağustos': '08',
  agustos: '08',
  'eylül': '09',
  eylul: '09',
  ekim: '10',
  'kasım': '11',
  kasim: '11',
  'aralık': '12',
  aralik: '12'
};

/**
 * Metinden tarih, saat, tutar, dosya no ve aciliyet bilgilerini çıkarır.
 */
export function extractMetadata(text = '') {
  const normalized = String(text || '');
  const dates = [];

  const numericDateRegex = /\b(\d{1,2})[./-](\d{1,2})[./-](\d{4})\b/g;
  for (const match of normalized.matchAll(numericDateRegex)) {
    const day = match[1].padStart(2, '0');
    const month = match[2].padStart(2, '0');
    const year = match[3];
    if (Number(month) >= 1 && Number(month) <= 12 && Number(day) >= 1 && Number(day) <= 31) {
      dates.push({ raw: match[0], iso: `${year}-${month}-${day}` });
    }
  }

  const textDateRegex = /\b(\d{1,2})\s+(ocak|şubat|subat|mart|nisan|mayıs|mayis|haziran|temmuz|ağustos|agustos|eylül|eylul|ekim|kasım|kasim|aralık|aralik)\s+(\d{4})\b/gi;
  for (const match of normalized.matchAll(textDateRegex)) {
    const day = match[1].padStart(2, '0');
    const monthKey = match[2].toLowerCase();
    const month = TR_MONTHS[monthKey];
    const year = match[3];
    if (month) {
      dates.push({ raw: match[0], iso: `${year}-${month}-${day}` });
    }
  }

  const times = [...normalized.matchAll(/\b([01]?\d|2[0-3]):([0-5]\d)\b/g)].map(
    (m) => `${m[1].padStart(2, '0')}:${m[2]}`
  );

  const amounts = [...normalized.matchAll(/\b\d{1,3}(?:[.,]\d{3})*(?:[.,]\d{2})?\s?(?:TL|₺|TRY)\b/gi)].map(
    (m) => m[0].trim()
  );

  const fileNumbers = [...normalized.matchAll(/\b20\d{2}\/\d{1,7}(?:\s?[EK]\.)?/gi)].map(
    (m) => m[0].trim()
  );

  const lower = normalized.toLocaleLowerCase('tr-TR');
  const highKeywords = ['tebligat', 'itiraz', 'istinaf', 'temyiz', 'duruşma', 'son ödeme', 'icra', 'haciz', 'acil', 'süre'];
  const lowKeywords = ['normal', 'bilgilendirme', 'onaylandı', 'tamamlandı'];

  let urgency = 'Kontrol Edilmeli';
  let urgencyLevel = 'medium';
  if (highKeywords.some((kw) => lower.includes(kw))) {
    urgency = 'Öncelikli / Süreli İşlem';
    urgencyLevel = 'high';
  } else if (lowKeywords.some((kw) => lower.includes(kw))) {
    urgency = 'Bilgilendirme';
    urgencyLevel = 'low';
  }

  return {
    dates: deduplicateBy(dates, (d) => d.iso),
    times: [...new Set(times)],
    amounts: [...new Set(amounts)],
    fileNumbers: [...new Set(fileNumbers)],
    urgency,
    urgencyLevel
  };
}

function deduplicateBy(list, keyFn) {
  const seen = new Set();
  return list.filter((item) => {
    const key = keyFn(item);
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

export function classifySourceFromText(text = '') {
  const lower = String(text || '').toLocaleLowerCase('tr-TR');
  if (/(uyap|mahkeme|savcılık|duruşma|e-tebligat|icra|istinaf)/.test(lower)) return 'uyap';
  if (/(e-nabız|e-nabiz|tahlil|poliklinik|hemoglobin|ferritin|radyoloji|reçete)/.test(lower)) return 'enabiz';
  if (/(e-devlet|gib|gelir idaresi|sgk|vergi|trafik ceza|turkiye\.gov\.tr)/.test(lower)) return 'edevlet';
  return 'gmail';
}

export function buildChatGptPrompt(source, text, question = '', archiveContext = '') {
  const profile = SOURCE_PROFILES[source] || SOURCE_PROFILES.gmail;
  const parts = [
    `[Kaynak: ${profile.label}]`,
    profile.systemPrompt,
    '',
    '--- İNCELENECEK GÜNCEL İÇERİK ---',
    text.trim() || '(Görsel, ek dosya veya sağlık arşivi incelenecek)'
  ];
  if (archiveContext && archiveContext.trim()) {
    parts.push('', '--- SON 2 YILLIK e-NABIZ SAĞLIK ARŞİVİ (KRONOLOJİK) ---', archiveContext.trim());
  }
  if (question.trim()) {
    parts.push('', `--- KULLANICI SORUSU ---`, question.trim());
  }
  return parts.join('\n');
}

export const HEALTH_CATEGORY_LABELS = {
  tahlil: 'Tahlil',
  recete: 'Reçete / İlaç',
  rapor: 'Rapor / Epikriz',
  muayene: 'Muayene / Ziyaret'
};

/**
 * Kayıtları referans tarihe göre son 2 yıl (730 gün) içinde filtreler ve eskiden yeniye sıralar.
 */
export function filterLastTwoYears(records = [], referenceDate = new Date()) {
  const refMs = referenceDate instanceof Date ? referenceDate.getTime() : new Date(referenceDate).getTime();
  const cutoffMs = refMs - 730 * 24 * 60 * 60 * 1000;

  return [...(records || [])]
    .filter((rec) => {
      const dateStr = rec?.recordDate || rec?.createdAt;
      if (!dateStr) return true;
      const ts = new Date(dateStr).getTime();
      if (Number.isNaN(ts)) return true;
      return ts >= cutoffMs && ts <= refMs + 24 * 60 * 60 * 1000;
    })
    .sort((a, b) => {
      const ta = new Date(a?.recordDate || a?.createdAt || 0).getTime();
      const tb = new Date(b?.recordDate || b?.createdAt || 0).getTime();
      return ta - tb;
    });
}

/**
 * Son 2 yıllık e-Nabız kayıtlarını ChatGPT bağlamına uygun kronolojik metne dönüştürür.
 */
export function buildHealthArchiveContext(records = [], maxChars = 18000, referenceDate = new Date()) {
  const recent = filterLastTwoYears(records, referenceDate);
  if (recent.length === 0) return '';

  const blocks = [];
  let totalLen = 0;

  for (const rec of recent) {
    const catLabel = HEALTH_CATEGORY_LABELS[rec.category] || 'Kayıt';
    const dateLabel = rec.recordDate || (rec.createdAt ? rec.createdAt.slice(0, 10) : 'Tarihsiz');
    const title = rec.title ? ` · ${rec.title}` : '';
    const block = `[${dateLabel} | ${catLabel}${title}]\n${String(rec.content || '').trim()}`;
    if (totalLen + block.length + 2 > maxChars && blocks.length > 0) {
      blocks.push('... (Daha eski kayıtlar karakter sınırı nedeniyle kısaltıldı)');
      break;
    }
    blocks.push(block);
    totalLen += block.length + 2;
  }

  return blocks.join('\n\n');
}

export function buildLocalAnalysis(source, text, question = '', files = [], archiveRecords = []) {
  const meta = extractMetadata(text);
  const profile = SOURCE_PROFILES[source] || SOURCE_PROFILES.gmail;
  const lines = [];

  lines.push(`📌 Ön-Analiz (${profile.label})`);
  lines.push('');

  if (text.trim()) {
    const snippet = text.trim().replace(/\s+/g, ' ').slice(0, 220);
    lines.push(`• Özet Metin: ${snippet}${text.trim().length > 220 ? '...' : ''}`);
  }

  if (files.length > 0) {
    lines.push(`• Ekli Dosyalar: ${files.map((f) => f.name).join(', ')}`);
    if (files.some((f) => f.type.startsWith('image/'))) {
      lines.push('  (Not: Ekran görüntüsü/görsel içeriğinin okunması için Ayarlar sekmesinden OpenAI API anahtarı girmeniz gerekir.)');
    }
  }

  if (source === 'enabiz' && archiveRecords.length > 0) {
    const recent = filterLastTwoYears(archiveRecords);
    lines.push(`• Son 2 Yıllık e-Nabız Arşivi: ${recent.length} kayıt analize dahil edildi.`);
  }

  if (meta.fileNumbers.length) {
    lines.push(`• Tespit Edilen Dosya/Esas No: ${meta.fileNumbers.join(', ')}`);
  }
  if (meta.dates.length) {
    lines.push(`• Tespit Edilen Tarihler: ${meta.dates.map((d) => d.raw).join(', ')}`);
  }
  if (meta.times.length) {
    lines.push(`• Tespit Edilen Saatler: ${meta.times.join(', ')}`);
  }
  if (meta.amounts.length) {
    lines.push(`• Tespit Edilen Tutarlar: ${meta.amounts.join(', ')}`);
  }

  if (source === 'enabiz') {
    const combinedText = [
      text,
      ...filterLastTwoYears(archiveRecords).map((r) => `[${r.recordDate || ''}] ${r.content || ''}`)
    ]
      .filter(Boolean)
      .join('\n');

    const flagged = combinedText
      .split(/\r?\n/)
      .filter((line) => /(düşük|yüksek|pozitif|anormal|referans dışı)/i.test(line));
    if (flagged.length) {
      lines.push('');
      lines.push('🩺 Dikkat Çeken Satırlar (Güncel + Arşiv):');
      [...new Set(flagged.map((f) => f.trim()))].slice(0, 12).forEach((f) => lines.push(`  - ${f}`));
    }
  }

  lines.push('');
  lines.push('✅ Önerilen Adımlar:');
  if (source === 'uyap') {
    lines.push('  1. Tebligat/duruşma tarihini kontrol edin ve yukarıdaki "Takvime Ekle" düğmesiyle hatırlatıcı oluşturun.');
    lines.push('  2. Yasal itiraz veya beyan süresi varsa kaçırmamak için avukatınıza danışın.');
  } else if (source === 'edevlet') {
    lines.push('  1. İlgili kurumun (GİB / SGK vb.) son ödeme veya başvuru tarihini doğrulayın.');
    lines.push('  2. İşlemi yalnızca resmi e-Devlet Kapısı (turkiye.gov.tr) üzerinden gerçekleştirin.');
  } else if (source === 'enabiz') {
    lines.push('  1. Referans aralığı dışındaki değerleri doktorunuzla paylaşın.');
    lines.push('  2. Bu ön-analiz tıbbi tavsiye yerine geçmez; kesin değerlendirme için hekiminize başvurun.');
  } else {
    lines.push('  1. Gönderen adresin resmi kurum alan adı (.gov.tr) olup olmadığını doğrulayın.');
    lines.push('  2. Tarih veya ödeme varsa takviminize ekleyin.');
  }

  if (question.trim()) {
    lines.push('');
    lines.push(`💬 Sorunuz ("${question.trim()}") için derin yapay zeka yorumu almak üzere Ayarlar'dan OpenAI API anahtarı ekleyebilir veya "ChatGPT İstemini Kopyala" butonunu kullanabilirsiniz.`);
  }

  return {
    text: lines.join('\n'),
    meta
  };
}

/**
 * Apple Takvim (iPhone 14) uyumlu RFC 5545 .ics içeriği üretir.
 */
export function buildIcsContent({ title, description = '', isoDate, time = '09:00' }) {
  const safeDate = (isoDate || new Date().toISOString().slice(0, 10)).replace(/-/g, '');
  const [hh = '09', mm = '00'] = time.split(':');
  const endHour = String((Number(hh) + 1) % 24).padStart(2, '0');

  const dtStart = `${safeDate}T${hh.padStart(2, '0')}${mm.padStart(2, '0')}00`;
  const dtEnd = `${safeDate}T${endHour}${mm.padStart(2, '0')}00`;
  const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');
  const escapeIcs = (str) =>
    String(str || '')
      .replace(/\\/g, '\\\\')
      .replace(/\r?\n/g, '\\n')
      .replace(/,/g, '\\,')
      .replace(/;/g, '\\;');

  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Resmi Asistan//TR',
    'CALSCALE:GREGORIAN',
    'BEGIN:VEVENT',
    `UID:resmi-asistan-${stamp}@antigravity.local`,
    `DTSTAMP:${stamp}`,
    `DTSTART:${dtStart}`,
    `DTEND:${dtEnd}`,
    `SUMMARY:${escapeIcs(title)}`,
    `DESCRIPTION:${escapeIcs(description)}`,
    'BEGIN:VALARM',
    'TRIGGER:-P1D',
    'ACTION:DISPLAY',
    `DESCRIPTION:${escapeIcs(title)}`,
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR'
  ].join('\r\n');
}
