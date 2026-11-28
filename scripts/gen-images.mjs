// Генерация реалистичных фото карточек через OpenRouter.
// Ключ подставляет прокси среды (Network secret для openrouter.ai), либо переменная OPENROUTER_API_KEY.
//   node scripts/gen-images.mjs            — все карточки без фото
//   node scripts/gen-images.mjs dog cow    — только указанные
//   MODEL=google/gemini-2.5-flash-image node scripts/gen-images.mjs
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';

const root = new URL('..', import.meta.url).pathname;
const { cards } = JSON.parse(readFileSync(root + 'src/data/cards.json', 'utf8'));
const MODEL = process.env.MODEL || 'google/gemini-2.5-flash-image';
const KEY = process.env.OPENROUTER_API_KEY || 'injected-by-proxy';

// Сюжеты, которым белый фон не подходит, — снимаем в естественной обстановке
const SCENE = new Set(['sun', 'moon', 'star', 'cloud', 'rain', 'snow', 'rainbow', 'mountain', 'sea', 'lightning', 'tree']);

const prompt = (c) => {
  const what = c.translations.en.title.toLowerCase();
  return SCENE.has(c.id)
    ? `A realistic photograph of ${what}, exactly as it looks in real life. Natural, clear, simple composition, ` +
      `the ${what} is the obvious single subject. Not a drawing, not an illustration, not 3D render, no text.`
    : `A realistic studio photograph of a single ${what}, exactly as it looks in real life, ` +
      `whole object fully visible and centered, on a plain pure white background, soft natural light. ` +
      `Not a drawing, not an illustration, not cartoon, not 3D render, no text, no other objects.`;
};

const only = process.argv.slice(2);
const todo = cards.filter((c) => (only.length ? only.includes(c.id) : !existsSync(root + 'public/' + c.image_url)));
console.log(`Модель ${MODEL}, карточек: ${todo.length}`);

for (const c of todo) {
  process.stdout.write(`${c.id}… `);
  try {
    const r = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: { Authorization: `Bearer ${KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: MODEL,
        modalities: ['image', 'text'],
        image_config: { aspect_ratio: '1:1' },
        messages: [{ role: 'user', content: prompt(c) }],
      }),
    });
    if (!r.ok) throw new Error(`HTTP ${r.status}: ${(await r.text()).slice(0, 200)}`);
    const data = await r.json();
    const url = data.choices?.[0]?.message?.images?.[0]?.image_url?.url;
    if (!url?.startsWith('data:image/')) throw new Error('в ответе нет картинки');
    const tmp = `/tmp/gen-${c.id}.png`;
    writeFileSync(tmp, Buffer.from(url.split(',')[1], 'base64'));
    mkdirSync(root + 'public/images/' + c.category, { recursive: true });
    execFileSync(root + 'scripts/prep-image.sh', [tmp, c.category, c.id], { cwd: root });
    console.log('ok');
  } catch (e) {
    console.log('ошибка: ' + e.message);
  }
}
