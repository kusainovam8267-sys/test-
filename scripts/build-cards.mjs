// Генератор src/data/cards.json из компактной таблицы.
// Запуск: node scripts/build-cards.mjs
import { writeFileSync } from 'node:fs';

const categories = [
  { id: 'animals', emoji: '🐾', color: '#FFE3C2',
    title: { ru: 'Животные', kk: 'Жануарлар', en: 'Animals' } },
  { id: 'plants', emoji: '🌱', color: '#D9F2D0',
    title: { ru: 'Растения', kk: 'Өсімдіктер', en: 'Plants' } },
  { id: 'transport', emoji: '🚗', color: '#D6E8FF',
    title: { ru: 'Транспорт', kk: 'Көлік', en: 'Transport' } },
  { id: 'nature', emoji: '🌤️', color: '#E8DEFF',
    title: { ru: 'Природа и погода', kk: 'Табиғат пен ауа райы', en: 'Nature & Weather' } },
];

// [id, emoji, ru, kk, en]
const rows = {
  animals: [
    ['cat', '🐱', 'Кошка', 'Мысық', 'Cat'],
    ['dog', '🐶', 'Собака', 'Ит', 'Dog'],
    ['cow', '🐄', 'Корова', 'Сиыр', 'Cow'],
    ['horse', '🐴', 'Лошадь', 'Жылқы', 'Horse'],
    ['sheep', '🐑', 'Овца', 'Қой', 'Sheep'],
    ['camel', '🐫', 'Верблюд', 'Түйе', 'Camel'],
    ['chicken', '🐔', 'Курица', 'Тауық', 'Chicken'],
    ['bear', '🐻', 'Медведь', 'Аю', 'Bear'],
    ['fox', '🦊', 'Лиса', 'Түлкі', 'Fox'],
    ['rabbit', '🐰', 'Заяц', 'Қоян', 'Rabbit'],
  ],
  plants: [
    ['apple', '🍎', 'Яблоко', 'Алма', 'Apple'],
    ['pear', '🍐', 'Груша', 'Алмұрт', 'Pear'],
    ['grapes', '🍇', 'Виноград', 'Жүзім', 'Grapes'],
    ['watermelon', '🍉', 'Арбуз', 'Қарбыз', 'Watermelon'],
    ['banana', '🍌', 'Банан', 'Банан', 'Banana'],
    ['carrot', '🥕', 'Морковь', 'Сәбіз', 'Carrot'],
    ['tomato', '🍅', 'Помидор', 'Қызанақ', 'Tomato'],
    ['cucumber', '🥒', 'Огурец', 'Қияр', 'Cucumber'],
    ['tree', '🌳', 'Дерево', 'Ағаш', 'Tree'],
    ['flower', '🌷', 'Цветок', 'Гүл', 'Flower'],
  ],
  transport: [
    ['car', '🚗', 'Машина', 'Көлік', 'Car'],
    ['bus', '🚌', 'Автобус', 'Автобус', 'Bus'],
    ['train', '🚂', 'Поезд', 'Пойыз', 'Train'],
    ['airplane', '✈️', 'Самолёт', 'Ұшақ', 'Airplane'],
    ['ship', '🚢', 'Корабль', 'Кеме', 'Ship'],
    ['bicycle', '🚲', 'Велосипед', 'Велосипед', 'Bicycle'],
    ['truck', '🚚', 'Грузовик', 'Жүк көлігі', 'Truck'],
    ['helicopter', '🚁', 'Вертолёт', 'Тікұшақ', 'Helicopter'],
    ['tractor', '🚜', 'Трактор', 'Трактор', 'Tractor'],
    ['rocket', '🚀', 'Ракета', 'Зымыран', 'Rocket'],
  ],
  nature: [
    ['sun', '☀️', 'Солнце', 'Күн', 'Sun'],
    ['moon', '🌙', 'Луна', 'Ай', 'Moon'],
    ['star', '⭐', 'Звезда', 'Жұлдыз', 'Star'],
    ['cloud', '☁️', 'Облако', 'Бұлт', 'Cloud'],
    ['rain', '🌧️', 'Дождь', 'Жаңбыр', 'Rain'],
    ['snow', '❄️', 'Снег', 'Қар', 'Snow'],
    ['rainbow', '🌈', 'Радуга', 'Кемпірқосақ', 'Rainbow'],
    ['mountain', '⛰️', 'Гора', 'Тау', 'Mountain'],
    ['sea', '🌊', 'Море', 'Теңіз', 'Sea'],
    ['lightning', '⚡', 'Молния', 'Найзағай', 'Lightning'],
  ],
};

const cards = [];
for (const [category, list] of Object.entries(rows)) {
  for (const [id, emoji, ru, kk, en] of list) {
    cards.push({
      id,
      category,
      emoji, // временная картинка, пока нет фото
      image_url: `images/${category}/${id}.jpg`,
      sound_effect_url: `audio/effects/${id}.mp3`,
      translations: {
        kk: { title: kk, audio_url: `audio/kk/${id}.mp3` },
        ru: { title: ru, audio_url: `audio/ru/${id}.mp3` },
        en: { title: en, audio_url: `audio/en/${id}.mp3` },
      },
    });
  }
}

writeFileSync(
  new URL('../src/data/cards.json', import.meta.url),
  JSON.stringify({ categories, cards }, null, 2) + '\n',
);
console.log(`cards.json: ${categories.length} categories, ${cards.length} cards`);
