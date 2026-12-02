import {
  SOURCE_PROFILES,
  DEMO_SAMPLES,
  HEALTH_CATEGORY_LABELS,
  extractMetadata,
  classifySourceFromText,
  buildChatGptPrompt,
  buildLocalAnalysis,
  buildIcsContent,
  filterLastTwoYears,
  buildHealthArchiveContext
} from './analyzer.js';
import {
  createInitialVaultEntries,
  normalizePortalUrl,
  maskSecret,
  encryptVault,
  decryptVault
} from './vault.js';

const STORAGE_KEYS = {
  openaiKey: 'resmi_asistan_openai_key',
  openaiModel: 'resmi_asistan_openai_model',
  googleClientId: 'resmi_asistan_google_client_id',
  history: 'resmi_asistan_history',
  healthArchive: 'resmi_asistan_health_archive',
  chatHistory: 'resmi_asistan_chat_history',
  encryptedVault: 'resmi_asistan_encrypted_vault',
  theme: 'resmi_asistan_theme'
};

const state = {
  source: 'uyap',
  files: [],
  currentResult: null,
  followupMessages: [],
  chatMessages: [],
  gmailToken: null,
  gmailMessages: [],
  gmailFilter: 'all',
  history: [],
  healthArchive: [],
  historyView: 'health',
  vaultUnlocked: false,
  vaultPin: null,
  vaultEntries: []
};

const els = {
  apiStatusPill: document.getElementById('apiStatusPill'),
  gmailStatusPill: document.getElementById('gmailStatusPill'),
  headerShortcutsBtn: document.getElementById('headerShortcutsBtn'),
  themeToggleBtn: document.getElementById('themeToggleBtn'),
  sourceChips: document.querySelectorAll('.source-chip'),
  demoUyapBtn: document.getElementById('demoUyapBtn'),
  demoEdevletBtn: document.getElementById('demoEdevletBtn'),
  demoEnabizBtn: document.getElementById('demoEnabizBtn'),
  fileInput: document.getElementById('fileInput'),
  fileChipList: document.getElementById('fileChipList'),
  pasteBtn: document.getElementById('pasteBtn'),
  clearInputBtn: document.getElementById('clearInputBtn'),
  contentInput: document.getElementById('contentInput'),
  questionInput: document.getElementById('questionInput'),
  enabizQuickPrompts: document.getElementById('enabizQuickPrompts'),
  quickSupplementBtn: document.getElementById('quickSupplementBtn'),
  enabizArchiveBox: document.getElementById('enabizArchiveBox'),
  includeHealthArchiveToggle: document.getElementById('includeHealthArchiveToggle'),
  healthArchiveSummaryHint: document.getElementById('healthArchiveSummaryHint'),
  saveToHealthArchiveBtn: document.getElementById('saveToHealthArchiveBtn'),
  openHealthArchiveBtn: document.getElementById('openHealthArchiveBtn'),
  analyzeBtn: document.getElementById('analyzeBtn'),
  analyzeBtnText: document.getElementById('analyzeBtnText'),
  modeHint: document.getElementById('modeHint'),
  resultSection: document.getElementById('resultSection'),
  resultSourceBadge: document.getElementById('resultSourceBadge'),
  resultModeBadge: document.getElementById('resultModeBadge'),
  resultUrgency: document.getElementById('resultUrgency'),
  resultMetaChips: document.getElementById('resultMetaChips'),
  resultBody: document.getElementById('resultBody'),
  downloadIcsBtn: document.getElementById('downloadIcsBtn'),
  copyPromptBtn: document.getElementById('copyPromptBtn'),
  copyResultBtn: document.getElementById('copyResultBtn'),
  shareResultBtn: document.getElementById('shareResultBtn'),
  followupMessages: document.getElementById('followupMessages'),
  followupForm: document.getElementById('followupForm'),
  followupInput: document.getElementById('followupInput'),
  followupSendBtn: document.getElementById('followupSendBtn'),
  gmailConnectBtn: document.getElementById('gmailConnectBtn'),
  gmailRefreshBtn: document.getElementById('gmailRefreshBtn'),
  gmailDisconnectBtn: document.getElementById('gmailDisconnectBtn'),
  gmailSetupNotice: document.getElementById('gmailSetupNotice'),
  goToSettingsFromGmail: document.getElementById('goToSettingsFromGmail'),
  gmailFilterBtns: document.querySelectorAll('[data-gmail-filter]'),
  gmailSearchInput: document.getElementById('gmailSearchInput'),
  gmailList: document.getElementById('gmailList'),
  historySearchInput: document.getElementById('historySearchInput'),
  clearHistoryBtn: document.getElementById('clearHistoryBtn'),
  historyList: document.getElementById('historyList'),
  subtabHealthBtn: document.getElementById('subtabHealthBtn'),
  subtabHistoryBtn: document.getElementById('subtabHistoryBtn'),
  healthArchiveView: document.getElementById('healthArchiveView'),
  analysisHistoryView: document.getElementById('analysisHistoryView'),
  healthArchiveCountBadge: document.getElementById('healthArchiveCountBadge'),
  archiveCategorySelect: document.getElementById('archiveCategorySelect'),
  archiveDateInput: document.getElementById('archiveDateInput'),
  archiveTitleInput: document.getElementById('archiveTitleInput'),
  archiveBulkFileInput: document.getElementById('archiveBulkFileInput'),
  archiveContentInput: document.getElementById('archiveContentInput'),
  addHealthRecordBtn: document.getElementById('addHealthRecordBtn'),
  exportHealthArchiveBtn: document.getElementById('exportHealthArchiveBtn'),
  importHealthArchiveInput: document.getElementById('importHealthArchiveInput'),
  clearHealthArchiveBtn: document.getElementById('clearHealthArchiveBtn'),
  healthArchiveList: document.getElementById('healthArchiveList'),
  shortcutUrlPreview: document.getElementById('shortcutUrlPreview'),
  copyShortcutUrlBtn: document.getElementById('copyShortcutUrlBtn'),
  testShortcutBtn: document.getElementById('testShortcutBtn'),
  openaiKeyInput: document.getElementById('openaiKeyInput'),
  toggleOpenaiKey: document.getElementById('toggleOpenaiKey'),
  openaiModelSelect: document.getElementById('openaiModelSelect'),
  saveOpenaiBtn: document.getElementById('saveOpenaiBtn'),
  googleClientIdInput: document.getElementById('googleClientIdInput'),
  saveGoogleBtn: document.getElementById('saveGoogleBtn'),
  resetAllBtn: document.getElementById('resetAllBtn'),
  navButtons: document.querySelectorAll('.bottom-nav__btn'),
  tabPanels: document.querySelectorAll('.tab-panel'),
  toast: document.getElementById('toast'),
  // ChatGPT Sohbet
  newChatBtn: document.getElementById('newChatBtn'),
  chatNoKeyBanner: document.getElementById('chatNoKeyBanner'),
  goToSettingsFromChat: document.getElementById('goToSettingsFromChat'),
  chatIncludeHealthToggle: document.getElementById('chatIncludeHealthToggle'),
  chatIncludeLastAnalysisToggle: document.getElementById('chatIncludeLastAnalysisToggle'),
  chatStarterBtns: document.querySelectorAll('.chat-starter-btn'),
  chatMessages: document.getElementById('chatMessages'),
  chatForm: document.getElementById('chatForm'),
  chatInput: document.getElementById('chatInput'),
  chatSendBtn: document.getElementById('chatSendBtn'),
  chatOpenWebBtn: document.getElementById('chatOpenWebBtn'),
  // Şifre Kasası
  vaultStatusPill: document.getElementById('vaultStatusPill'),
  vaultLockView: document.getElementById('vaultLockView'),
  vaultPinLabel: document.getElementById('vaultPinLabel'),
  vaultPinHint: document.getElementById('vaultPinHint'),
  vaultPinInput: document.getElementById('vaultPinInput'),
  vaultUnlockBtn: document.getElementById('vaultUnlockBtn'),
  vaultResetRow: document.getElementById('vaultResetRow'),
  vaultResetPinBtn: document.getElementById('vaultResetPinBtn'),
  vaultUnlockedView: document.getElementById('vaultUnlockedView'),
  vaultAddBtn: document.getElementById('vaultAddBtn'),
  vaultLockBtn: document.getElementById('vaultLockBtn'),
  vaultFormCard: document.getElementById('vaultFormCard'),
  vaultFormTitle: document.getElementById('vaultFormTitle'),
  vaultEditId: document.getElementById('vaultEditId'),
  vaultNameInput: document.getElementById('vaultNameInput'),
  vaultUrlInput: document.getElementById('vaultUrlInput'),
  vaultUsernameInput: document.getElementById('vaultUsernameInput'),
  vaultPasswordInput: document.getElementById('vaultPasswordInput'),
  toggleVaultPasswordBtn: document.getElementById('toggleVaultPasswordBtn'),
  vaultNoteInput: document.getElementById('vaultNoteInput'),
  vaultSaveEntryBtn: document.getElementById('vaultSaveEntryBtn'),
  vaultCancelEntryBtn: document.getElementById('vaultCancelEntryBtn'),
  vaultList: document.getElementById('vaultList')
};

let toastTimer = null;

function showToast(message) {
  els.toast.textContent = message;
  els.toast.classList.add('visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    els.toast.classList.remove('visible');
  }, 2800);
}

function escapeHtml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function initTheme() {
  const saved = localStorage.getItem(STORAGE_KEYS.theme);
  const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
  const theme = saved || (prefersDark ? 'dark' : 'light');
  document.documentElement.setAttribute('data-theme', theme);
}

function toggleTheme() {
  const current = document.documentElement.getAttribute('data-theme');
  const next = current === 'dark' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', next);
  localStorage.setItem(STORAGE_KEYS.theme, next);
  showToast(next === 'dark' ? 'Koyu tema açıldı' : 'Açık tema açıldı');
}

function switchTab(tabName) {
  els.tabPanels.forEach((panel) => {
    panel.classList.toggle('active', panel.id === `tab-${tabName}`);
  });
  els.navButtons.forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.tab === tabName);
  });
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function selectSource(source) {
  state.source = SOURCE_PROFILES[source] ? source : 'uyap';
  els.sourceChips.forEach((chip) => {
    chip.classList.toggle('active', chip.dataset.source === state.source);
  });
  const isEnabiz = state.source === 'enabiz';
  els.enabizQuickPrompts.classList.toggle('hidden', !isEnabiz);
  els.enabizArchiveBox.classList.toggle('hidden', !isEnabiz);
}

async function copyTextSafely(text, successMsg) {
  try {
    await navigator.clipboard.writeText(text);
    showToast(successMsg);
  } catch {
    showToast('Pano izni verilemedi; metni elle seçip kopyalayabilirsiniz.');
  }
}

function syncSettingsUI() {
  const openaiKey = localStorage.getItem(STORAGE_KEYS.openaiKey) || '';
  const model = localStorage.getItem(STORAGE_KEYS.openaiModel) || 'gpt-4o-mini';
  const googleClientId = localStorage.getItem(STORAGE_KEYS.googleClientId) || '';

  els.openaiKeyInput.value = openaiKey;
  els.openaiModelSelect.value = model;
  els.googleClientIdInput.value = googleClientId;

  if (openaiKey.trim()) {
    els.apiStatusPill.textContent = `ChatGPT: ${model}`;
    els.apiStatusPill.classList.remove('status-pill--muted');
    els.apiStatusPill.classList.add('status-pill--ok');
    els.analyzeBtnText.textContent = 'ChatGPT ile Analiz Et';
    els.modeHint.textContent = `Seçili model (${model}) üzerinden doğrudan yapay zeka analizi yapılacaktır.`;
  } else {
    els.apiStatusPill.textContent = 'API: Yerel Mod';
    els.apiStatusPill.classList.add('status-pill--muted');
    els.apiStatusPill.classList.remove('status-pill--ok');
    els.analyzeBtnText.textContent = 'Ön-Analiz Yap';
    els.modeHint.textContent =
      "OpenAI API anahtarı girilmediyse yerel ön-analiz yapılır ve ChatGPT'ye tek dokunuşla yapıştırabileceğiniz uzman istem hazırlanır.";
  }

  els.gmailSetupNotice.classList.toggle('hidden', Boolean(googleClientId.trim()));
  if (els.chatNoKeyBanner) {
    els.chatNoKeyBanner.classList.toggle('hidden', Boolean(openaiKey.trim()));
  }
}

function renderFileChips() {
  els.fileChipList.innerHTML = '';
  state.files.forEach((file, index) => {
    const chip = document.createElement('span');
    chip.className = 'file-chip';
    chip.innerHTML = `<span>${escapeHtml(file.name)}</span><button type="button" aria-label="Dosyayı kaldır">×</button>`;
    chip.querySelector('button').addEventListener('click', () => {
      state.files.splice(index, 1);
      renderFileChips();
    });
    els.fileChipList.appendChild(chip);
  });
}

async function extractPdfText(file, maxPagesLimit = 50) {
  try {
    const pdfjsLib = await import('https://cdnjs.cloudflare.com/ajax/libs/pdf.js/4.2.67/pdf.min.mjs');
    pdfjsLib.GlobalWorkerOptions.workerSrc =
      'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/4.2.67/pdf.worker.min.mjs';
    const buffer = await file.arrayBuffer();
    const pdf = await pdfjsLib.getDocument({ data: buffer }).promise;
    const pages = [];
    const maxPages = Math.min(pdf.numPages, maxPagesLimit);
    for (let i = 1; i <= maxPages; i += 1) {
      const page = await pdf.getPage(i);
      const content = await page.getTextContent();
      pages.push(content.items.map((item) => item.str).join(' '));
    }
    return pages.join('\n\n').trim();
  } catch (err) {
    console.warn('PDF okuma hatası:', err);
    return '';
  }
}

function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}

async function handleFileSelection(fileList) {
  const files = Array.from(fileList || []);
  for (const file of files) {
    const item = { name: file.name, type: file.type || 'application/octet-stream', dataUrl: null, extractedText: '' };
    if (file.type.startsWith('image/')) {
      item.dataUrl = await readFileAsDataUrl(file);
    } else if (file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf')) {
      showToast('PDF metni okunuyor...');
      const pdfText = await extractPdfText(file);
      if (pdfText) {
        item.extractedText = pdfText;
        const prefix = els.contentInput.value.trim() ? '\n\n' : '';
        els.contentInput.value += `${prefix}[PDF: ${file.name}]\n${pdfText}`;
        showToast('PDF metni eklendi');
      } else {
        showToast('PDF metni çıkarılamadı; taranmış PDF ise ekran görüntüsü ekleyin.');
      }
    } else if (file.type.startsWith('text/') || file.name.toLowerCase().endsWith('.txt')) {
      const text = await file.text();
      item.extractedText = text;
      const prefix = els.contentInput.value.trim() ? '\n\n' : '';
      els.contentInput.value += `${prefix}${text}`;
    }
    state.files.push(item);
  }
  renderFileChips();
  els.fileInput.value = '';
}

async function callOpenAi({ messages }) {
  const apiKey = (localStorage.getItem(STORAGE_KEYS.openaiKey) || '').trim();
  const model = localStorage.getItem(STORAGE_KEYS.openaiModel) || 'gpt-4o-mini';
  if (!apiKey) {
    throw new Error('OpenAI API anahtarı bulunamadı.');
  }

  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`
    },
    body: JSON.stringify({
      model,
      temperature: 0.25,
      messages
    })
  });

  if (!response.ok) {
    const errPayload = await response.json().catch(() => ({}));
    const msg = errPayload?.error?.message || `HTTP ${response.status}`;
    throw new Error(msg);
  }

  const data = await response.json();
  return data.choices?.[0]?.message?.content?.trim() || 'Yanıt alınamadı.';
}

function buildUserContentPayload(text, question, files, archiveContext = '') {
  const promptBody = [
    text.trim() ? `Güncel İçerik:\n${text.trim()}` : 'Güncel İçerik: (Ekli görsel veya son 2 yıllık sağlık arşivi üzerinden değerlendir)',
    archiveContext ? `\n--- SON 2 YILLIK e-NABIZ SAĞLIK ARŞİVİ (KRONOLOJİK) ---\n${archiveContext}` : '',
    question.trim() ? `\nKullanıcı Sorusu: ${question.trim()}` : ''
  ]
    .filter(Boolean)
    .join('\n');

  const imageFiles = files.filter((f) => f.dataUrl);
  if (imageFiles.length === 0) {
    return promptBody;
  }

  return [
    { type: 'text', text: promptBody },
    ...imageFiles.map((img) => ({
      type: 'image_url',
      image_url: { url: img.dataUrl }
    }))
  ];
}

function renderResult(result) {
  state.currentResult = result;
  els.resultSection.classList.remove('hidden');

  const profile = SOURCE_PROFILES[result.source] || SOURCE_PROFILES.gmail;
  els.resultSourceBadge.textContent = profile.label;
  els.resultModeBadge.textContent = result.modeLabel;

  els.resultUrgency.textContent = result.meta.urgency;
  els.resultUrgency.className = 'urgency-pill';
  if (result.meta.urgencyLevel === 'high') els.resultUrgency.classList.add('urgency-pill--high');
  if (result.meta.urgencyLevel === 'low') els.resultUrgency.classList.add('urgency-pill--low');

  const chips = [];
  if (result.meta.fileNumbers.length) chips.push(`Dosya: ${result.meta.fileNumbers.join(', ')}`);
  if (result.meta.dates.length) chips.push(`Tarih: ${result.meta.dates.map((d) => d.raw).join(', ')}`);
  if (result.meta.times.length) chips.push(`Saat: ${result.meta.times.join(', ')}`);
  if (result.meta.amounts.length) chips.push(`Tutar: ${result.meta.amounts.join(', ')}`);

  els.resultMetaChips.innerHTML = chips.map((c) => `<span class="meta-chip">${escapeHtml(c)}</span>`).join('');
  els.resultBody.textContent = result.answer;

  renderFollowups();
  els.resultSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function renderFollowups() {
  els.followupMessages.innerHTML = '';
  state.followupMessages.forEach((msg) => {
    const bubble = document.createElement('div');
    bubble.className = `chat-bubble ${msg.role === 'user' ? 'chat-bubble--user' : 'chat-bubble--ai'}`;
    bubble.textContent = msg.content;
    els.followupMessages.appendChild(bubble);
  });
}

async function runAnalysis() {
  const text = els.contentInput.value.trim();
  const question = els.questionInput.value.trim();
  const useArchive = state.source === 'enabiz' && els.includeHealthArchiveToggle.checked;
  const archiveRecords = useArchive ? filterLastTwoYears(state.healthArchive) : [];
  const archiveContext = useArchive ? buildHealthArchiveContext(state.healthArchive) : '';

  if (!text && state.files.length === 0 && !archiveContext) {
    showToast('Lütfen bir bildirim metni yapıştırın, belge ekleyin veya e-Nabız arşivinize kayıt ekleyin.');
    return;
  }

  const openaiKey = (localStorage.getItem(STORAGE_KEYS.openaiKey) || '').trim();
  const meta = extractMetadata(text);
  const profile = SOURCE_PROFILES[state.source] || SOURCE_PROFILES.gmail;
  state.followupMessages = [];

  if (!openaiKey) {
    const local = buildLocalAnalysis(state.source, text, question, state.files, archiveRecords);
    const result = {
      id: Date.now(),
      createdAt: new Date().toISOString(),
      source: state.source,
      modeLabel: 'Yerel Ön-Analiz',
      inputText: text,
      archiveContext,
      question,
      answer: local.text,
      meta: local.meta,
      prompt: buildChatGptPrompt(state.source, text, question, archiveContext)
    };
    saveToHistory(result);
    renderResult(result);
    return;
  }

  els.analyzeBtn.disabled = true;
  els.analyzeBtnText.textContent = 'ChatGPT Analiz Ediyor...';

  try {
    const userPayload = buildUserContentPayload(text, question, state.files, archiveContext);
    const answer = await callOpenAi({
      messages: [
        { role: 'system', content: profile.systemPrompt },
        { role: 'user', content: userPayload }
      ]
    });

    const model = localStorage.getItem(STORAGE_KEYS.openaiModel) || 'gpt-4o-mini';
    const result = {
      id: Date.now(),
      createdAt: new Date().toISOString(),
      source: state.source,
      modeLabel: `ChatGPT (${model})`,
      inputText: text,
      archiveContext,
      question,
      answer,
      meta,
      prompt: buildChatGptPrompt(state.source, text, question, archiveContext)
    };
    saveToHistory(result);
    renderResult(result);
  } catch (err) {
    showToast(`OpenAI Hatası: ${err.message}`);
    const local = buildLocalAnalysis(state.source, text, question, state.files, archiveRecords);
    renderResult({
      id: Date.now(),
      createdAt: new Date().toISOString(),
      source: state.source,
      modeLabel: 'Yerel Yedek Analiz',
      inputText: text,
      archiveContext,
      question,
      answer: `⚠️ OpenAI bağlantısı başarısız oldu (${err.message}). Yerel ön-analiz gösteriliyor:\n\n${local.text}`,
      meta: local.meta,
      prompt: buildChatGptPrompt(state.source, text, question, archiveContext)
    });
  } finally {
    els.analyzeBtn.disabled = false;
    syncSettingsUI();
  }
}

async function handleFollowupSubmit(event) {
  event.preventDefault();
  const q = els.followupInput.value.trim();
  if (!q || !state.currentResult) return;

  const openaiKey = (localStorage.getItem(STORAGE_KEYS.openaiKey) || '').trim();
  state.followupMessages.push({ role: 'user', content: q });
  els.followupInput.value = '';
  renderFollowups();

  if (!openaiKey) {
    state.followupMessages.push({
      role: 'assistant',
      content:
        "Canlı takip sohbeti için Ayarlar sekmesinden OpenAI API anahtarı girin veya 'ChatGPT İstemini Kopyala' düğmesiyle ChatGPT uygulamasında devam edin."
    });
    renderFollowups();
    return;
  }

  els.followupSendBtn.disabled = true;
  try {
    const profile = SOURCE_PROFILES[state.currentResult.source] || SOURCE_PROFILES.gmail;
    const contextParts = [
      state.currentResult.inputText ? `Belge/Bildirim:\n${state.currentResult.inputText}` : '',
      state.currentResult.archiveContext ? `Son 2 Yıllık e-Nabız Arşivi:\n${state.currentResult.archiveContext}` : ''
    ]
      .filter(Boolean)
      .join('\n\n');

    const messages = [
      { role: 'system', content: profile.systemPrompt },
      { role: 'user', content: contextParts || 'e-Nabız sağlık değerlendirmesi' },
      { role: 'assistant', content: state.currentResult.answer },
      ...state.followupMessages.map((m) => ({ role: m.role, content: m.content }))
    ];
    const reply = await callOpenAi({ messages });
    state.followupMessages.push({ role: 'assistant', content: reply });
  } catch (err) {
    state.followupMessages.push({ role: 'assistant', content: `Hata: ${err.message}` });
  } finally {
    els.followupSendBtn.disabled = false;
    renderFollowups();
  }
}

function loadHistory() {
  try {
    state.history = JSON.parse(localStorage.getItem(STORAGE_KEYS.history) || '[]');
  } catch {
    state.history = [];
  }
  renderHistory();
}

function switchHistoryView(view) {
  state.historyView = view === 'analyses' ? 'analyses' : 'health';
  els.subtabHealthBtn.classList.toggle('active', state.historyView === 'health');
  els.subtabHistoryBtn.classList.toggle('active', state.historyView === 'analyses');
  els.healthArchiveView.classList.toggle('hidden', state.historyView !== 'health');
  els.analysisHistoryView.classList.toggle('hidden', state.historyView !== 'analyses');
}

function loadHealthArchive() {
  try {
    state.healthArchive = JSON.parse(localStorage.getItem(STORAGE_KEYS.healthArchive) || '[]');
  } catch {
    state.healthArchive = [];
  }
  renderHealthArchive();
}

function saveHealthArchive() {
  localStorage.setItem(STORAGE_KEYS.healthArchive, JSON.stringify(state.healthArchive));
  renderHealthArchive();
}

function inferHealthCategory(text = '') {
  const lower = text.toLocaleLowerCase('tr-TR');
  if (/(reçete|recete|ilaç|kapsül|tablet|mg\s+günde|kullanım şekli)/.test(lower)) return 'recete';
  if (/(epikriz|radyoloji|mr|tomografi|ultrason|rapor)/.test(lower)) return 'rapor';
  if (/(muayene|poliklinik|şikayet|tanı)/.test(lower)) return 'muayene';
  return 'tahlil';
}

function addHealthRecord({ category, recordDate, title, content }) {
  const cleanContent = String(content || '').trim();
  if (!cleanContent) return false;
  const meta = extractMetadata(cleanContent);
  const resolvedDate = recordDate || meta.dates?.[0]?.iso || new Date().toISOString().slice(0, 10);
  const resolvedCategory = HEALTH_CATEGORY_LABELS[category] ? category : inferHealthCategory(cleanContent);

  const entry = {
    id: Date.now() + Math.floor(Math.random() * 1000),
    createdAt: new Date().toISOString(),
    recordDate: resolvedDate,
    category: resolvedCategory,
    title: (title || '').trim(),
    content: cleanContent
  };
  state.healthArchive = [entry, ...state.healthArchive];
  saveHealthArchive();
  return true;
}

function renderHealthArchive() {
  const recent = filterLastTwoYears(state.healthArchive);
  els.healthArchiveCountBadge.textContent = `${recent.length} kayıt`;
  els.healthArchiveSummaryHint.textContent =
    recent.length > 0
      ? `Son 2 yılda ${recent.length} kayıt bulundu — ChatGPT hepsini tek seferde görür`
      : 'Arşivde henüz kayıt yok — e-Nabız PDF veya metin ekleyin';

  if (state.healthArchive.length === 0) {
    els.healthArchiveList.innerHTML = '<div class="empty-state">Henüz e-Nabız arşiv kaydı eklenmedi.</div>';
    return;
  }

  const sorted = [...state.healthArchive].sort((a, b) =>
    String(b.recordDate || '').localeCompare(String(a.recordDate || ''))
  );
  els.healthArchiveList.innerHTML = '';
  sorted.forEach((rec) => {
    const catLabel = HEALTH_CATEGORY_LABELS[rec.category] || 'Kayıt';
    const card = document.createElement('div');
    card.className = 'list-card';
    card.innerHTML = `
      <div class="list-card__top">
        <div>
          <p class="list-card__title">${escapeHtml(rec.title || catLabel)}</p>
          <div class="list-card__meta">${escapeHtml(rec.recordDate || '')} · ${escapeHtml(catLabel)}</div>
        </div>
        <button type="button" class="text-btn text-btn--danger delete-archive-btn">Sil</button>
      </div>
      <p class="list-card__snippet">${escapeHtml(rec.content.slice(0, 160))}${rec.content.length > 160 ? '...' : ''}</p>
    `;
    card.querySelector('.delete-archive-btn').addEventListener('click', () => {
      state.healthArchive = state.healthArchive.filter((item) => item.id !== rec.id);
      saveHealthArchive();
      showToast('Arşiv kaydı silindi');
    });
    els.healthArchiveList.appendChild(card);
  });
}

async function handleBulkArchiveFiles(fileList) {
  const files = Array.from(fileList || []);
  if (!files.length) return;
  let added = 0;

  for (const file of files) {
    let text = '';
    if (file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf')) {
      showToast(`PDF okunuyor: ${file.name}`);
      text = await extractPdfText(file, 50);
    } else {
      text = await file.text();
    }
    if (text && text.trim()) {
      const ok = addHealthRecord({
        category: inferHealthCategory(text),
        recordDate: els.archiveDateInput.value || '',
        title: file.name.replace(/\.(pdf|txt)$/i, ''),
        content: text
      });
      if (ok) added += 1;
    }
  }
  els.archiveBulkFileInput.value = '';
  showToast(added > 0 ? `${added} dosya e-Nabız arşivine eklendi` : 'Dosyalardan metin okunamadı.');
}

function saveToHistory(entry) {
  state.history = [entry, ...state.history].slice(0, 30);
  localStorage.setItem(STORAGE_KEYS.history, JSON.stringify(state.history));
  renderHistory();
}

function renderHistory() {
  const query = (els.historySearchInput.value || '').trim().toLocaleLowerCase('tr-TR');
  const filtered = state.history.filter((item) => {
    if (!query) return true;
    return `${item.inputText} ${item.answer} ${item.source}`.toLocaleLowerCase('tr-TR').includes(query);
  });

  if (filtered.length === 0) {
    els.historyList.innerHTML = '<div class="empty-state">Gösterilecek analiz kaydı bulunamadı.</div>';
    return;
  }

  els.historyList.innerHTML = '';
  filtered.forEach((item) => {
    const profile = SOURCE_PROFILES[item.source] || SOURCE_PROFILES.gmail;
    const dateStr = new Date(item.createdAt).toLocaleString('tr-TR');
    const card = document.createElement('div');
    card.className = 'list-card';
    card.innerHTML = `
      <div class="list-card__top">
        <div>
          <p class="list-card__title">${escapeHtml(profile.label)} · ${escapeHtml(item.modeLabel)}</p>
          <div class="list-card__meta">${escapeHtml(dateStr)}</div>
        </div>
        <span class="badge">${escapeHtml(item.meta?.urgency || 'Kayıt')}</span>
      </div>
      <p class="list-card__snippet">${escapeHtml((item.inputText || item.answer).slice(0, 140))}...</p>
      <div class="inline-actions">
        <button type="button" class="chip-btn open-history-btn">Görüntüle</button>
        <button type="button" class="text-btn text-btn--danger delete-history-btn">Sil</button>
      </div>
    `;
    card.querySelector('.open-history-btn').addEventListener('click', () => {
      selectSource(item.source);
      els.contentInput.value = item.inputText || '';
      els.questionInput.value = item.question || '';
      state.followupMessages = [];
      renderResult(item);
      switchTab('analyze');
    });
    card.querySelector('.delete-history-btn').addEventListener('click', () => {
      state.history = state.history.filter((h) => h.id !== item.id);
      localStorage.setItem(STORAGE_KEYS.history, JSON.stringify(state.history));
      renderHistory();
      showToast('Kayıt silindi');
    });
    els.historyList.appendChild(card);
  });
}

function decodeBase64Url(str = '') {
  try {
    const base64 = str.replace(/-/g, '+').replace(/_/g, '/');
    const binary = atob(base64);
    const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
    return new TextDecoder('utf-8').decode(bytes);
  } catch {
    return '';
  }
}

function extractGmailBody(payload) {
  if (!payload) return '';
  if (payload.body?.data) {
    return decodeBase64Url(payload.body.data);
  }
  if (Array.isArray(payload.parts)) {
    const plain = payload.parts.find((p) => p.mimeType === 'text/plain');
    if (plain?.body?.data) return decodeBase64Url(plain.body.data);
    for (const part of payload.parts) {
      const nested = extractGmailBody(part);
      if (nested) return nested;
    }
  }
  return '';
}

function connectGmail() {
  const clientId = (localStorage.getItem(STORAGE_KEYS.googleClientId) || '').trim();
  if (!clientId) {
    showToast('Önce Ayarlar sekmesinden Google Client ID girin.');
    switchTab('settings');
    return;
  }
  if (!window.google?.accounts?.oauth2) {
    showToast('Google giriş kütüphanesi henüz yüklenmedi, lütfen tekrar deneyin.');
    return;
  }

  const tokenClient = window.google.accounts.oauth2.initTokenClient({
    client_id: clientId,
    scope: 'https://www.googleapis.com/auth/gmail.readonly',
    callback: async (tokenResponse) => {
      if (tokenResponse.error) {
        showToast(`Gmail giriş hatası: ${tokenResponse.error}`);
        return;
      }
      state.gmailToken = tokenResponse.access_token;
      els.gmailStatusPill.textContent = 'Bağlı';
      els.gmailStatusPill.classList.remove('status-pill--muted');
      els.gmailStatusPill.classList.add('status-pill--ok');
      els.gmailConnectBtn.classList.add('hidden');
      els.gmailRefreshBtn.classList.remove('hidden');
      els.gmailDisconnectBtn.classList.remove('hidden');
      await fetchGmailMessages();
    }
  });
  tokenClient.requestAccessToken({ prompt: 'consent' });
}

async function fetchGmailMessages() {
  if (!state.gmailToken) return;
  els.gmailList.innerHTML = '<div class="empty-state">Resmi bildirim e-postaları taranıyor...</div>';
  try {
    const q = encodeURIComponent('(uyap OR "e-devlet" OR "e-nabız" OR "e-nabiz" OR tebligat OR mahkeme OR turkiye.gov.tr OR gib.gov.tr)');
    const listRes = await fetch(`https://gmail.googleapis.com/gmail/v1/users/me/messages?maxResults=15&q=${q}`, {
      headers: { Authorization: `Bearer ${state.gmailToken}` }
    });
    if (!listRes.ok) throw new Error(`HTTP ${listRes.status}`);
    const listData = await listRes.json();
    const ids = listData.messages || [];

    const details = await Promise.all(
      ids.map(async (m) => {
        const res = await fetch(`https://gmail.googleapis.com/gmail/v1/users/me/messages/${m.id}?format=full`, {
          headers: { Authorization: `Bearer ${state.gmailToken}` }
        });
        const msg = await res.json();
        const headers = msg.payload?.headers || [];
        const getHeader = (name) => headers.find((h) => h.name.toLowerCase() === name.toLowerCase())?.value || '';
        const subject = getHeader('Subject') || '(Konu Yok)';
        const from = getHeader('From') || 'Bilinmeyen Gönderen';
        const date = getHeader('Date') || '';
        const body = extractGmailBody(msg.payload) || msg.snippet || '';
        const source = classifySourceFromText(`${subject} ${from} ${body}`);
        return { id: m.id, subject, from, date, snippet: msg.snippet || '', body, source };
      })
    );

    state.gmailMessages = details;
    renderGmailList();
    showToast(`${details.length} bildirim e-postası getirildi`);
  } catch (err) {
    els.gmailList.innerHTML = `<div class="empty-state">Gmail okuma hatası: ${escapeHtml(err.message)}</div>`;
  }
}

function renderGmailList() {
  const query = (els.gmailSearchInput.value || '').trim().toLocaleLowerCase('tr-TR');
  const filtered = state.gmailMessages.filter((m) => {
    if (state.gmailFilter !== 'all' && m.source !== state.gmailFilter) return false;
    if (!query) return true;
    return `${m.subject} ${m.from} ${m.snippet}`.toLocaleLowerCase('tr-TR').includes(query);
  });

  if (filtered.length === 0) {
    els.gmailList.innerHTML = '<div class="empty-state">Eşleşen resmi bildirim e-postası bulunamadı.</div>';
    return;
  }

  els.gmailList.innerHTML = '';
  filtered.forEach((mail) => {
    const profile = SOURCE_PROFILES[mail.source] || SOURCE_PROFILES.gmail;
    const card = document.createElement('div');
    card.className = 'list-card';
    card.innerHTML = `
      <div class="list-card__top">
        <div>
          <p class="list-card__title">${escapeHtml(mail.subject)}</p>
          <div class="list-card__meta">${escapeHtml(mail.from)}</div>
        </div>
        <span class="badge">${escapeHtml(profile.label)}</span>
      </div>
      <p class="list-card__snippet">${escapeHtml(mail.snippet)}</p>
      <div class="inline-actions">
        <button type="button" class="chip-btn active analyze-mail-btn">Analiz Et →</button>
        ${mail.source === 'enabiz' ? '<button type="button" class="chip-btn archive-mail-btn">+ Sağlık Arşivine Ekle</button>' : ''}
      </div>
    `;
    card.querySelector('.analyze-mail-btn').addEventListener('click', () => {
      selectSource(mail.source);
      els.contentInput.value = `Konu: ${mail.subject}\nGönderen: ${mail.from}\nTarih: ${mail.date}\n\n${mail.body}`;
      switchTab('analyze');
      runAnalysis();
    });
    const archiveMailBtn = card.querySelector('.archive-mail-btn');
    if (archiveMailBtn) {
      archiveMailBtn.addEventListener('click', () => {
        const parsedDate = mail.date ? new Date(mail.date) : null;
        const isoDate = parsedDate && !Number.isNaN(parsedDate.getTime()) ? parsedDate.toISOString().slice(0, 10) : '';
        addHealthRecord({
          category: inferHealthCategory(`${mail.subject}\n${mail.body}`),
          recordDate: isoDate,
          title: mail.subject,
          content: mail.body
        });
        showToast('e-Nabız e-postası Sağlık Arşivine eklendi');
      });
    }
    els.gmailList.appendChild(card);
  });
}

function downloadIcs() {
  if (!state.currentResult) return;
  const profile = SOURCE_PROFILES[state.currentResult.source] || SOURCE_PROFILES.gmail;
  const firstDate = state.currentResult.meta.dates?.[0]?.iso;
  const firstTime = state.currentResult.meta.times?.[0] || '09:00';
  const ics = buildIcsContent({
    title: `${profile.label} Hatırlatıcısı`,
    description: state.currentResult.answer.slice(0, 600),
    isoDate: firstDate,
    time: firstTime
  });

  const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `resmi-asistan-${state.currentResult.source}.ics`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
  showToast('Takvim dosyası (.ics) indirildi');
}

function handleShortcutParams() {
  const params = new URLSearchParams(window.location.search);
  const metin = params.get('metin');
  const kaynak = params.get('kaynak');
  const soru = params.get('soru');

  if (metin) {
    selectSource(kaynak || classifySourceFromText(metin));
    els.contentInput.value = metin;
    if (soru) els.questionInput.value = soru;
    switchTab('analyze');
    showToast('iPhone Kestirme verisi yüklendi');
  }
}

function initShortcutPreview() {
  const baseUrl = `${window.location.origin}${window.location.pathname}`;
  const template = `${baseUrl}?kaynak=uyap&metin=[Kestirme_Girdisi]`;
  els.shortcutUrlPreview.textContent = template;
}

// =========================
// CHATGPT SOHBET SEKMESİ
// =========================
function loadChatHistory() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.chatHistory);
    state.chatMessages = raw ? JSON.parse(raw) : [];
  } catch {
    state.chatMessages = [];
  }
  renderChatMessages();
}

function saveChatHistory() {
  localStorage.setItem(STORAGE_KEYS.chatHistory, JSON.stringify(state.chatMessages.slice(-40)));
}

function renderChatMessages() {
  if (!els.chatMessages) return;
  if (!state.chatMessages.length) {
    els.chatMessages.innerHTML =
      '<div class="empty-state">Merhaba! Ben Resmi Asistan ChatGPT. Aşağıya sorunuzu yazın veya yukarıdan hızlı bir konu seçin.</div>';
    return;
  }

  els.chatMessages.innerHTML = '';
  state.chatMessages.forEach((msg) => {
    const bubble = document.createElement('div');
    bubble.className = `chat-bubble ${msg.role === 'user' ? 'chat-bubble--user' : 'chat-bubble--assistant'}`;
    const roleLabel = msg.role === 'user' ? 'Siz' : 'ChatGPT';
    bubble.innerHTML = `<span class="chat-bubble__role">${roleLabel}</span>${escapeHtml(msg.content)}`;
    els.chatMessages.appendChild(bubble);
  });
  els.chatMessages.scrollTop = els.chatMessages.scrollHeight;
}

function buildChatSystemContext() {
  const parts = [
    'Sen Türkiye\'deki resmi işlemler (UYAP, e-Devlet, e-Nabız, GİB, PTT UETS) ve günlük asistanlık konularında uzman, net ve anlaşılır Türkçe yanıtlar veren yardımcı bir yapay zekasın.'
  ];

  if (els.chatIncludeHealthToggle?.checked) {
    const healthCtx = buildHealthArchiveContext(state.healthArchive);
    if (healthCtx) {
      parts.push(`\n--- KULLANICININ SON 2 YILLIK e-NABIZ SAĞLIK ARŞİVİ ---\n${healthCtx}`);
    }
  }

  if (els.chatIncludeLastAnalysisToggle?.checked && state.currentResult) {
    parts.push(
      `\n--- SON BELGE ANALİZİ (${state.currentResult.sourceLabel}) ---\n${state.currentResult.analysis}`
    );
  }

  return parts.join('\n');
}

async function sendChatMessage(event) {
  event.preventDefault();
  const text = els.chatInput.value.trim();
  if (!text) return;

  const hasApiKey = Boolean((localStorage.getItem(STORAGE_KEYS.openaiKey) || '').trim());
  if (!hasApiKey) {
    showToast('API anahtarı yok — "Kopyala & ChatGPT.com\'u Aç" düğmesini kullanabilirsiniz.');
    return;
  }

  state.chatMessages.push({ role: 'user', content: text });
  els.chatInput.value = '';
  saveChatHistory();
  renderChatMessages();

  els.chatSendBtn.disabled = true;
  els.chatSendBtn.textContent = 'Yazıyor...';

  try {
    const apiMessages = [
      { role: 'system', content: buildChatSystemContext() },
      ...state.chatMessages.slice(-16)
    ];
    const reply = await callOpenAi({ messages: apiMessages });
    state.chatMessages.push({ role: 'assistant', content: reply });
    saveChatHistory();
    renderChatMessages();
  } catch (err) {
    state.chatMessages.push({
      role: 'assistant',
      content: `Hata oluştu: ${err.message}`
    });
    renderChatMessages();
  } finally {
    els.chatSendBtn.disabled = false;
    els.chatSendBtn.textContent = 'Gönder';
  }
}

async function openExternalChatGpt() {
  const text = els.chatInput.value.trim();
  const contextParts = [];

  if (els.chatIncludeHealthToggle?.checked) {
    const healthCtx = buildHealthArchiveContext(state.healthArchive);
    if (healthCtx) contextParts.push(`Son 2 Yıllık e-Nabız Arşivim:\n${healthCtx}`);
  }
  if (els.chatIncludeLastAnalysisToggle?.checked && state.currentResult) {
    contextParts.push(`Son Belge Analizi:\n${state.currentResult.analysis}`);
  }
  if (text) {
    contextParts.push(`Sorum:\n${text}`);
  }

  const fullPrompt = contextParts.join('\n\n').trim();
  if (fullPrompt) {
    await copyTextSafely(fullPrompt, 'İstem panoya kopyalandı — ChatGPT açılıyor...');
  } else {
    showToast('ChatGPT.com açılıyor...');
  }
  window.open('https://chatgpt.com/', '_blank', 'noopener');
}

// =========================
// ŞİFRE KASASI & TEK TIKLA GİRİŞ
// =========================
function syncVaultUI() {
  const hasExistingVault = Boolean(localStorage.getItem(STORAGE_KEYS.encryptedVault));
  if (state.vaultUnlocked) {
    els.vaultStatusPill.textContent = `Açık (${state.vaultEntries.length})`;
    els.vaultStatusPill.classList.remove('status-pill--muted');
    els.vaultStatusPill.classList.add('status-pill--ok');
    els.vaultLockView.classList.add('hidden');
    els.vaultUnlockedView.classList.remove('hidden');
    renderVaultList();
  } else {
    els.vaultStatusPill.textContent = 'Kilitli';
    els.vaultStatusPill.classList.add('status-pill--muted');
    els.vaultStatusPill.classList.remove('status-pill--ok');
    els.vaultLockView.classList.remove('hidden');
    els.vaultUnlockedView.classList.add('hidden');
    els.vaultPinLabel.textContent = hasExistingVault ? 'Ana PIN Girin' : 'İlk Kullanım: Ana PIN Belirleyin';
    els.vaultPinHint.textContent = hasExistingVault
      ? 'Kayıtlı şifrelerinize erişmek için Ana PIN kodunuzu girin.'
      : 'Şifrelerinizi bu cihazda AES-GCM ile şifrelemek için en az 4 karakterli bir Ana PIN oluşturun.';
    els.vaultUnlockBtn.textContent = hasExistingVault ? 'Kasayı Aç' : 'PIN Oluştur & Başla';
    els.vaultResetRow.classList.toggle('hidden', !hasExistingVault);
  }
}

async function persistVault() {
  if (!state.vaultPin) return;
  const encrypted = await encryptVault(state.vaultEntries, state.vaultPin);
  localStorage.setItem(STORAGE_KEYS.encryptedVault, encrypted);
}

async function unlockOrSetupVault() {
  const pin = els.vaultPinInput.value.trim();
  if (pin.length < 4) {
    showToast('Ana PIN en az 4 karakter olmalıdır.');
    return;
  }

  const existing = localStorage.getItem(STORAGE_KEYS.encryptedVault);
  try {
    if (existing) {
      state.vaultEntries = await decryptVault(existing, pin);
      state.vaultPin = pin;
      state.vaultUnlocked = true;
      showToast('Kasa açıldı');
    } else {
      state.vaultEntries = createInitialVaultEntries();
      state.vaultPin = pin;
      state.vaultUnlocked = true;
      await persistVault();
      showToast('Şifre kasası oluşturuldu');
    }
    els.vaultPinInput.value = '';
    syncVaultUI();
  } catch (err) {
    showToast(err.message || 'Ana PIN hatalı.');
  }
}

function lockVault() {
  state.vaultUnlocked = false;
  state.vaultPin = null;
  state.vaultEntries = [];
  els.vaultFormCard.classList.add('hidden');
  syncVaultUI();
  showToast('Kasa kilitlendi');
}

function openVaultForm(entry = null) {
  els.vaultFormCard.classList.remove('hidden');
  els.vaultPasswordInput.type = 'password';
  els.toggleVaultPasswordBtn.textContent = 'Göster';

  if (entry) {
    els.vaultFormTitle.textContent = `${entry.name} — Bilgileri Düzenle`;
    els.vaultEditId.value = entry.id;
    els.vaultNameInput.value = entry.name || '';
    els.vaultUrlInput.value = entry.url || '';
    els.vaultUsernameInput.value = entry.username || '';
    els.vaultPasswordInput.value = entry.password || '';
    els.vaultNoteInput.value = entry.note || '';
  } else {
    els.vaultFormTitle.textContent = 'Yeni Site / Şifre Ekle';
    els.vaultEditId.value = '';
    els.vaultNameInput.value = '';
    els.vaultUrlInput.value = '';
    els.vaultUsernameInput.value = '';
    els.vaultPasswordInput.value = '';
    els.vaultNoteInput.value = '';
  }
  els.vaultFormCard.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

async function saveVaultEntry() {
  const name = els.vaultNameInput.value.trim();
  const url = normalizePortalUrl(els.vaultUrlInput.value);
  const username = els.vaultUsernameInput.value.trim();
  const password = els.vaultPasswordInput.value;
  const note = els.vaultNoteInput.value.trim();
  const editId = els.vaultEditId.value;

  if (!name || !url) {
    showToast('Lütfen site adı ve giriş adresini (URL) girin.');
    return;
  }

  if (editId) {
    const idx = state.vaultEntries.findIndex((item) => item.id === editId);
    if (idx !== -1) {
      state.vaultEntries[idx] = {
        ...state.vaultEntries[idx],
        name,
        url,
        username,
        password,
        note
      };
    }
  } else {
    state.vaultEntries.push({
      id: `portal-${Date.now()}`,
      name,
      icon: '🌐',
      url,
      username,
      password,
      note,
      isDefault: false
    });
  }

  await persistVault();
  els.vaultFormCard.classList.add('hidden');
  syncVaultUI();
  showToast('Giriş bilgisi şifrelenerek kaydedildi');
}

async function deleteVaultEntry(id) {
  state.vaultEntries = state.vaultEntries.filter((item) => item.id !== id);
  await persistVault();
  syncVaultUI();
  showToast('Kayıt silindi');
}

async function oneClickLogin(entry) {
  if (entry.password) {
    await copyTextSafely(
      entry.password,
      `${entry.name} şifresi panoya kopyalandı — açılan sayfada Yapıştır deyin.`
    );
  } else if (entry.username) {
    await copyTextSafely(
      entry.username,
      `${entry.name} kullanıcı adı kopyalandı — site açılıyor.`
    );
  } else {
    showToast(`${entry.name} açılıyor (henüz şifre kaydedilmemiş).`);
  }
  window.open(entry.url, '_blank', 'noopener');
}

function renderVaultList() {
  if (!els.vaultList) return;
  if (!state.vaultEntries.length) {
    els.vaultList.innerHTML = '<div class="empty-state">Henüz kayıtlı site yok. Yukarıdan ekleyebilirsiniz.</div>';
    return;
  }

  els.vaultList.innerHTML = '';
  state.vaultEntries.forEach((entry) => {
    const card = document.createElement('div');
    card.className = 'vault-card';
    const hasPassword = Boolean(entry.password);
    const hasUser = Boolean(entry.username);

    card.innerHTML = `
      <div class="vault-card__header">
        <div>
          <div class="vault-card__title">
            <span>${escapeHtml(entry.icon || '🌐')}</span>
            <span>${escapeHtml(entry.name)}</span>
          </div>
          <div class="vault-card__url">${escapeHtml(entry.url)}</div>
        </div>
        <span class="badge ${hasPassword ? '' : 'badge--secondary'}">${hasPassword ? 'Şifre Kayıtlı' : 'Kurulum Bekliyor'}</span>
      </div>
      <div class="vault-card__meta">
        <span>👤 ${escapeHtml(hasUser ? entry.username : 'Kullanıcı adı yok')}</span>
        <span>🔑 ${escapeHtml(maskSecret(entry.password))}</span>
        ${entry.note ? `<span>📝 ${escapeHtml(entry.note)}</span>` : ''}
      </div>
      <button type="button" class="vault-oneclick-btn">🚀 Tek Tıkla Giriş (${hasPassword ? 'Şifreyi Kopyala & Aç' : 'Siteyi Aç'})</button>
      <div class="vault-card__actions">
        ${hasUser ? '<button type="button" class="chip-btn vault-copy-user">👤 Kullanıcı Kopyala</button>' : ''}
        ${hasPassword ? '<button type="button" class="chip-btn vault-copy-pass">🔑 Şifre Kopyala</button>' : ''}
        <button type="button" class="chip-btn vault-edit-btn">✏️ Düzenle</button>
        ${!entry.isDefault ? '<button type="button" class="text-btn text-btn--danger vault-delete-btn">Sil</button>' : ''}
      </div>
    `;

    card.querySelector('.vault-oneclick-btn').addEventListener('click', () => oneClickLogin(entry));
    card.querySelector('.vault-copy-user')?.addEventListener('click', () =>
      copyTextSafely(entry.username, `${entry.name} kullanıcı adı kopyalandı`)
    );
    card.querySelector('.vault-copy-pass')?.addEventListener('click', () =>
      copyTextSafely(entry.password, `${entry.name} şifresi kopyalandı`)
    );
    card.querySelector('.vault-edit-btn').addEventListener('click', () => openVaultForm(entry));
    card.querySelector('.vault-delete-btn')?.addEventListener('click', () => deleteVaultEntry(entry.id));

    els.vaultList.appendChild(card);
  });
}

function bindEvents() {
  els.themeToggleBtn.addEventListener('click', toggleTheme);
  els.headerShortcutsBtn?.addEventListener('click', () => switchTab('shortcuts'));

  els.navButtons.forEach((btn) => {
    btn.addEventListener('click', () => switchTab(btn.dataset.tab));
  });

  els.sourceChips.forEach((chip) => {
    chip.addEventListener('click', () => selectSource(chip.dataset.source));
  });

  els.demoUyapBtn.addEventListener('click', () => {
    selectSource('uyap');
    els.contentInput.value = DEMO_SAMPLES.uyap;
    els.questionInput.value = 'Duruşma ne zaman ve son itiraz tarihini kaçırmamak için ne yapmalıyım?';
    showToast('Örnek UYAP bildirimi yüklendi');
  });

  els.demoEdevletBtn.addEventListener('click', () => {
    selectSource('edevlet');
    els.contentInput.value = DEMO_SAMPLES.edevlet;
    els.questionInput.value = 'Ne kadar ödeme yapmam gerekiyor ve son günü ne zaman?';
    showToast('Örnek e-Devlet bildirimi yüklendi');
  });

  els.demoEnabizBtn.addEventListener('click', () => {
    selectSource('enabiz');
    els.contentInput.value = DEMO_SAMPLES.enabiz;
    els.questionInput.value = 'Referans dışı sonuçlarım neler, doktoruma ne sormalıyım?';
    showToast('Örnek e-Nabız tahlili yüklendi');
  });

  els.fileInput.addEventListener('change', (e) => handleFileSelection(e.target.files));

  els.pasteBtn.addEventListener('click', async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (!text) {
        showToast('Panoda metin bulunamadı.');
        return;
      }
      els.contentInput.value = text;
      selectSource(classifySourceFromText(text));
      showToast('Panodan yapıştırıldı');
    } catch {
      showToast('Pano izni verilemedi; metin alanına basılı tutup Yapıştır seçebilirsiniz.');
    }
  });

  els.clearInputBtn.addEventListener('click', () => {
    els.contentInput.value = '';
    els.questionInput.value = '';
    state.files = [];
    renderFileChips();
    els.resultSection.classList.add('hidden');
  });

  els.analyzeBtn.addEventListener('click', runAnalysis);
  els.followupForm.addEventListener('submit', handleFollowupSubmit);
  els.downloadIcsBtn.addEventListener('click', downloadIcs);

  els.copyPromptBtn.addEventListener('click', () => {
    if (!state.currentResult) return;
    copyTextSafely(state.currentResult.prompt, 'ChatGPT istemi kopyalandı');
  });

  els.copyResultBtn.addEventListener('click', () => {
    if (!state.currentResult) return;
    copyTextSafely(state.currentResult.answer, 'Analiz özeti kopyalandı');
  });

  els.shareResultBtn.addEventListener('click', async () => {
    if (!state.currentResult) return;
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Resmi Asistan Analizi',
          text: state.currentResult.answer
        });
      } catch {
        // Kullanıcı paylaşımı iptal etti
      }
    } else {
      copyTextSafely(state.currentResult.answer, 'Özet panoya kopyalandı');
    }
  });

  els.quickSupplementBtn.addEventListener('click', () => {
    selectSource('enabiz');
    els.questionInput.value =
      'Son 2 yıllık e-Nabız tedavimi, tahlillerimi ve ilaçlarımı analiz et. Fikrini söyle, hangi takviyeyi almam gerekir ve doktoruma neleri sormalıyım?';
    showToast('2 yıllık tedavi ve takviye sorusu hazırlandı');
  });

  els.saveToHealthArchiveBtn.addEventListener('click', () => {
    const text = els.contentInput.value.trim();
    if (!text) {
      showToast('Arşive eklemek için önce metin yapıştırın veya PDF yükleyin.');
      return;
    }
    const ok = addHealthRecord({
      category: inferHealthCategory(text),
      recordDate: '',
      title: `e-Nabız Kaydı (${new Date().toLocaleDateString('tr-TR')})`,
      content: text
    });
    if (ok) {
      showToast('İçerik son 2 yıllık e-Nabız arşivine kaydedildi');
    }
  });

  els.openHealthArchiveBtn.addEventListener('click', () => {
    switchHistoryView('health');
    switchTab('history');
  });

  els.subtabHealthBtn.addEventListener('click', () => switchHistoryView('health'));
  els.subtabHistoryBtn.addEventListener('click', () => switchHistoryView('analyses'));

  els.archiveBulkFileInput.addEventListener('change', (e) => handleBulkArchiveFiles(e.target.files));

  els.addHealthRecordBtn.addEventListener('click', () => {
    const content = els.archiveContentInput.value.trim();
    if (!content) {
      showToast('Lütfen tahlil, reçete veya rapor metni girin.');
      return;
    }
    const ok = addHealthRecord({
      category: els.archiveCategorySelect.value,
      recordDate: els.archiveDateInput.value,
      title: els.archiveTitleInput.value,
      content
    });
    if (ok) {
      els.archiveTitleInput.value = '';
      els.archiveContentInput.value = '';
      showToast('Sağlık arşivine kaydedildi');
    }
  });

  els.exportHealthArchiveBtn.addEventListener('click', () => {
    if (state.healthArchive.length === 0) {
      showToast('Dışa aktarılacak arşiv kaydı yok.');
      return;
    }
    const blob = new Blob([JSON.stringify(state.healthArchive, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `enabiz-saglik-arsivi-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    showToast('Sağlık arşivi yedeği indirildi');
  });

  els.importHealthArchiveInput.addEventListener('change', async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const parsed = JSON.parse(await file.text());
      if (!Array.isArray(parsed)) throw new Error('Geçersiz format');
      state.healthArchive = [...parsed, ...state.healthArchive];
      saveHealthArchive();
      showToast(`${parsed.length} kayıt arşive aktarıldı`);
    } catch {
      showToast('Yedek dosyası okunamadı.');
    } finally {
      els.importHealthArchiveInput.value = '';
    }
  });

  els.clearHealthArchiveBtn.addEventListener('click', () => {
    state.healthArchive = [];
    localStorage.removeItem(STORAGE_KEYS.healthArchive);
    renderHealthArchive();
    showToast('Sağlık arşivi temizlendi');
  });

  els.gmailConnectBtn.addEventListener('click', connectGmail);
  els.gmailRefreshBtn.addEventListener('click', fetchGmailMessages);
  els.gmailDisconnectBtn.addEventListener('click', () => {
    state.gmailToken = null;
    state.gmailMessages = [];
    els.gmailStatusPill.textContent = 'Bağlı Değil';
    els.gmailStatusPill.classList.add('status-pill--muted');
    els.gmailStatusPill.classList.remove('status-pill--ok');
    els.gmailConnectBtn.classList.remove('hidden');
    els.gmailRefreshBtn.classList.add('hidden');
    els.gmailDisconnectBtn.classList.add('hidden');
    renderGmailList();
    showToast('Gmail bağlantısı kesildi');
  });

  els.goToSettingsFromGmail.addEventListener('click', () => switchTab('settings'));

  els.gmailFilterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      state.gmailFilter = btn.dataset.gmailFilter;
      els.gmailFilterBtns.forEach((b) => b.classList.toggle('active', b === btn));
      renderGmailList();
    });
  });

  els.gmailSearchInput.addEventListener('input', renderGmailList);
  els.historySearchInput.addEventListener('input', renderHistory);

  els.clearHistoryBtn.addEventListener('click', () => {
    state.history = [];
    localStorage.removeItem(STORAGE_KEYS.history);
    renderHistory();
    showToast('Tüm geçmiş silindi');
  });

  els.copyShortcutUrlBtn.addEventListener('click', () => {
    copyTextSafely(els.shortcutUrlPreview.textContent, 'Kestirme URL şablonu kopyalandı');
  });

  els.testShortcutBtn.addEventListener('click', () => {
    const sample = encodeURIComponent(DEMO_SAMPLES.uyap);
    window.location.search = `?kaynak=uyap&metin=${sample}`;
  });

  els.toggleOpenaiKey.addEventListener('click', () => {
    const isPassword = els.openaiKeyInput.type === 'password';
    els.openaiKeyInput.type = isPassword ? 'text' : 'password';
    els.toggleOpenaiKey.textContent = isPassword ? 'Gizle' : 'Göster';
  });

  els.saveOpenaiBtn.addEventListener('click', () => {
    localStorage.setItem(STORAGE_KEYS.openaiKey, els.openaiKeyInput.value.trim());
    localStorage.setItem(STORAGE_KEYS.openaiModel, els.openaiModelSelect.value);
    syncSettingsUI();
    showToast('OpenAI ayarları kaydedildi');
  });

  els.saveGoogleBtn.addEventListener('click', () => {
    localStorage.setItem(STORAGE_KEYS.googleClientId, els.googleClientIdInput.value.trim());
    syncSettingsUI();
    showToast('Gmail Client ID kaydedildi');
  });

  // ChatGPT Sohbet olayları
  els.chatForm.addEventListener('submit', sendChatMessage);
  els.chatOpenWebBtn.addEventListener('click', openExternalChatGpt);
  els.goToSettingsFromChat.addEventListener('click', () => switchTab('settings'));
  els.newChatBtn.addEventListener('click', () => {
    state.chatMessages = [];
    localStorage.removeItem(STORAGE_KEYS.chatHistory);
    renderChatMessages();
    showToast('Yeni sohbet başlatıldı');
  });
  els.chatStarterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      els.chatInput.value = btn.dataset.prompt || '';
      els.chatInput.focus();
    });
  });

  // Şifre Kasası olayları
  els.vaultUnlockBtn.addEventListener('click', unlockOrSetupVault);
  els.vaultPinInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      unlockOrSetupVault();
    }
  });
  els.vaultLockBtn.addEventListener('click', lockVault);
  els.vaultAddBtn.addEventListener('click', () => openVaultForm(null));
  els.vaultSaveEntryBtn.addEventListener('click', saveVaultEntry);
  els.vaultCancelEntryBtn.addEventListener('click', () => {
    els.vaultFormCard.classList.add('hidden');
  });
  els.toggleVaultPasswordBtn.addEventListener('click', () => {
    const isPassword = els.vaultPasswordInput.type === 'password';
    els.vaultPasswordInput.type = isPassword ? 'text' : 'password';
    els.toggleVaultPasswordBtn.textContent = isPassword ? 'Gizle' : 'Göster';
  });
  els.vaultResetPinBtn.addEventListener('click', () => {
    localStorage.removeItem(STORAGE_KEYS.encryptedVault);
    lockVault();
    showToast('Kasa sıfırlandı — yeni bir Ana PIN belirleyebilirsiniz.');
  });

  els.resetAllBtn.addEventListener('click', () => {
    Object.values(STORAGE_KEYS).forEach((k) => localStorage.removeItem(k));
    state.history = [];
    state.healthArchive = [];
    state.chatMessages = [];
    lockVault();
    syncSettingsUI();
    renderHistory();
    renderHealthArchive();
    renderChatMessages();
    showToast('Tüm yerel veriler silindi');
  });
}

function init() {
  initTheme();
  syncSettingsUI();
  loadHistory();
  loadHealthArchive();
  loadChatHistory();
  syncVaultUI();
  switchHistoryView('health');
  initShortcutPreview();
  bindEvents();
  handleShortcutParams();
}

init();
