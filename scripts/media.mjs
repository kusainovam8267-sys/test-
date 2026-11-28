// Медиафайлы приложения.
//   node scripts/media.mjs status       — каких фото/аудио не хватает
//   node scripts/media.mjs list kk      — список для записи диктору → docs/zapis-kk.csv
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';

const root = new URL('..', import.meta.url).pathname;
const { categories, cards } = JSON.parse(readFileSync(root + 'src/data/cards.json', 'utf8'));
const LANGS = ['kk', 'ru', 'en'];

const PHRASES = {
  kk: [['phrases/qayda', 'қайда?', 'Вопрос в игре: «Мысық қайда?» — записать отдельно, с вопросительной интонацией'],
       ['phrases/praise-1', 'Жарайсың!', 'Похвала'], ['phrases/praise-2', 'Керемет!', 'Похвала'], ['phrases/praise-3', 'Дұрыс!', 'Похвала']],
  ru: [['phrases/where', 'Где…', 'Начало вопроса «Где кошка?»'],
       ['phrases/praise-1', 'Молодец!', 'Похвала'], ['phrases/praise-2', 'Умница!', 'Похвала'], ['phrases/praise-3', 'Правильно!', 'Похвала']],
  en: [['phrases/where-is-the', 'Where is the…', 'Start of “Where is the cat?”'],
       ['phrases/praise-1', 'Well done!', 'Praise'], ['phrases/praise-2', 'Great job!', 'Praise'], ['phrases/praise-3', 'Yes!', 'Praise']],
};

const has = (p) => existsSync(root + 'public/' + p);
const audio = (lang, name) => `audio/${lang}/${name}.mp3`;

function rows(lang) {
  const out = [];
  let n = 1;
  for (const c of categories) {
    for (const card of cards.filter((x) => x.category === c.id)) {
      out.push({ n: n++, file: card.translations[lang].audio_url, text: card.translations[lang].title,
        ru: card.translations.ru.title, note: c.title.ru });
    }
  }
  for (const [name, text, note] of PHRASES[lang]) out.push({ n: n++, file: audio(lang, name), text, ru: '', note });
  return out;
}

const [cmd = 'status', lang = 'kk'] = process.argv.slice(2);

if (cmd === 'list') {
  if (!LANGS.includes(lang)) throw new Error(`язык: ${LANGS.join(' | ')}`);
  const q = (s) => `"${String(s).replace(/"/g, '""')}"`;
  const csv = ['№;Файл;Текст для записи;Перевод (рус);Тема / примечание;Записано',
    ...rows(lang).map((r) => [r.n, r.file, r.text, r.ru, r.note, has(r.file) ? 'да' : ''].map(q).join(';'))].join('\r\n');
  mkdirSync(root + 'docs', { recursive: true });
  writeFileSync(root + `docs/zapis-${lang}.csv`, '﻿' + csv + '\r\n'); // BOM — чтобы Excel понял кириллицу
  console.log(`docs/zapis-${lang}.csv: ${rows(lang).length} строк`);
} else {
  for (const l of LANGS) {
    const r = rows(l), miss = r.filter((x) => !has(x.file));
    console.log(`Озвучка ${l}: ${r.length - miss.length}/${r.length}`);
  }
  const img = cards.filter((c) => !has(c.image_url));
  console.log(`Фото: ${cards.length - img.length}/${cards.length}`);
  const fx = cards.filter((c) => has(c.sound_effect_url)).length;
  console.log(`Звуки объектов: ${fx}/${cards.length} (необязательно)`);
}
