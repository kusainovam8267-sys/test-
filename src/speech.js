// Озвучка: сначала пробуем записанный аудиофайл (audio_url),
// если его нет — синтез речи браузера (Web Speech API).
const LOCALES = { kk: 'kk-KZ', ru: 'ru-RU', en: 'en-US' };
const missing = new Set(); // файлы, которые не загрузились — больше не пробуем
let current = null; // текущий HTMLAudioElement
let token = 0; // для отмены цепочек озвучки

const base = import.meta.env.BASE_URL;
export const asset = (p) => (p ? base + p : null);

function voicesReady() {
  const s = window.speechSynthesis;
  if (!s) return Promise.resolve([]);
  const v = s.getVoices();
  if (v.length) return Promise.resolve(v);
  return new Promise((res) => {
    const done = () => res(s.getVoices());
    s.addEventListener('voiceschanged', done, { once: true });
    setTimeout(done, 800);
  });
}

export async function voiceFor(lang) {
  const voices = await voicesReady();
  const want = LOCALES[lang].toLowerCase();
  const pick = (prefix) =>
    voices.find((v) => v.lang.toLowerCase().replace('_', '-') === want) ||
    voices.find((v) => v.lang.toLowerCase().startsWith(prefix));
  return pick(lang) || null;
}

/** Есть ли на устройстве голос для языка. Для kk часто нет. */
export async function hasVoice(lang) {
  return !!(await voiceFor(lang));
}

function playFile(url) {
  return new Promise((resolve, reject) => {
    if (!url || missing.has(url)) return reject(new Error('missing'));
    const a = new Audio(url);
    current = a;
    a.onended = () => resolve();
    a.onerror = () => {
      missing.add(url);
      reject(new Error('load error'));
    };
    a.play().catch((e) => {
      // NotAllowedError — браузер запретил автозвук; файл при этом существует
      if (e.name !== 'NotAllowedError') missing.add(url);
      reject(e);
    });
  });
}

async function tts(text, lang, rate = 0.85) {
  const s = window.speechSynthesis;
  if (!s) return;
  let voice = await voiceFor(lang);
  let locale = LOCALES[lang];
  // Нет казахского голоса — читаем русским (кириллица), это лучше тишины
  if (!voice && lang === 'kk') {
    voice = await voiceFor('ru');
    locale = LOCALES.ru;
  }
  return new Promise((resolve) => {
    const u = new SpeechSynthesisUtterance(text);
    u.lang = locale;
    if (voice) u.voice = voice;
    u.rate = rate;
    u.pitch = 1.05;
    u.onend = u.onerror = () => resolve();
    s.speak(u);
    // страховка: некоторые браузеры не шлют onend
    setTimeout(resolve, 900 + text.length * 160);
  });
}

export function stop() {
  token++;
  if (current) {
    current.pause();
    current = null;
  }
  window.speechSynthesis?.cancel();
}

/** Сказать фразу: text + язык, опционально файл. */
export async function say({ text, lang, url, rate }) {
  try {
    await playFile(asset(url));
  } catch {
    await tts(text, lang, rate);
  }
}

/** Последовательность фраз; новая цепочка отменяет предыдущую. */
export async function sayAll(items, gap = 350) {
  stop();
  const my = token;
  for (let i = 0; i < items.length; i++) {
    if (my !== token) return false;
    await say(items[i]);
    if (i < items.length - 1) await new Promise((r) => setTimeout(r, gap));
  }
  return my === token;
}

/** Звук объекта (мяу, гудок…), только если есть файл. */
export async function playEffect(url) {
  stop();
  try {
    await playFile(asset(url));
    return true;
  } catch {
    return false;
  }
}

export const isMissing = (url) => missing.has(asset(url));

const known = new Map(); // url -> Promise<boolean>
/** Есть ли аудиофайл (dev-сервер на любой путь отдаёт index.html, поэтому смотрим тип). */
export function exists(path) {
  const url = asset(path);
  if (!url || missing.has(url)) return Promise.resolve(false);
  if (!known.has(url)) {
    known.set(
      url,
      fetch(url, { method: 'HEAD' })
        .then((r) => r.ok && (r.headers.get('content-type') || '').startsWith('audio'))
        .catch(() => false),
    );
  }
  return known.get(url);
}

/**
 * Фраза из записанных кусков (например «мысық» + «қайда»).
 * Если хоть одного файла нет — вся фраза синтезом речи, чтобы не было «полуфразы».
 */
export async function sayPhrase(paths, text, lang) {
  stop();
  const my = token;
  const ok = (await Promise.all(paths.map(exists))).every(Boolean);
  if (my !== token) return false;
  if (!ok) return sayAll([{ text, lang }]);
  return sayAll(paths.map((p) => ({ text, lang, url: p })), 60);
}
