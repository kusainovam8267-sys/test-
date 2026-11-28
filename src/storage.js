// Настройки, избранное и прогресс в localStorage (с защитой от недоступности).
const KEY = 'mir-vokrug:v1';

export const DEFAULTS = {
  lang: 'ru', // основной язык
  activeLangs: ['ru', 'kk', 'en'], // языки, между которыми можно переключаться
  mode: 'single', // single | sequence (по очереди на всех активных языках)
  textMode: 'current', // current | all | hidden
  autoplaySec: 4,
  quizOptions: 2,
  disabledCategories: [],
  favorites: [],
  seen: {},
};

export function load() {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? { ...DEFAULTS, ...JSON.parse(raw) } : { ...DEFAULTS };
  } catch {
    return { ...DEFAULTS };
  }
}

export function save(state) {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    /* приватный режим и т.п. — работаем без сохранения */
  }
}
