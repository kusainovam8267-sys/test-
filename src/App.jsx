import { useEffect, useState } from 'react';
import data from './data/cards.json';
import { UI } from './i18n';
import { load, save } from './storage';
import Home from './components/Home';
import Cards from './components/Cards';
import Quiz from './components/Quiz';
import Settings from './components/Settings';

export default function App() {
  const [settings, setSettings] = useState(load);
  const [screen, setScreen] = useState({ name: 'home' });
  const t = UI[settings.lang];

  useEffect(() => save(settings), [settings]);
  useEffect(() => {
    document.documentElement.lang = settings.lang;
    document.title = t.appName;
  }, [settings.lang, t.appName]);

  const update = (patch) => setSettings((s) => ({ ...s, ...patch }));

  const cardsFor = (id) =>
    id === 'favorites'
      ? data.cards.filter((c) => settings.favorites.includes(c.id))
      : data.cards.filter((c) => c.category === id);
  const titleFor = (id) =>
    id === 'favorites' ? `⭐ ${t.favorites}` : data.categories.find((c) => c.id === id).title[settings.lang];
  const home = () => setScreen({ name: 'home' });

  switch (screen.name) {
    case 'cards':
      return (
        <Cards
          key={screen.id}
          cards={screen.snapshot}
          title={titleFor(screen.id)}
          settings={settings}
          t={t}
          emptyText={t.emptyFav}
          onExit={home}
          onSeen={(id) => setSettings((s) => (s.seen[id] ? s : { ...s, seen: { ...s.seen, [id]: true } }))}
          onToggleFav={(id) =>
            setSettings((s) => ({
              ...s,
              favorites: s.favorites.includes(id) ? s.favorites.filter((x) => x !== id) : [...s.favorites, id],
            }))
          }
        />
      );
    case 'quiz':
      return <Quiz key={screen.id} cards={cardsFor(screen.id)} title={titleFor(screen.id)} settings={settings} t={t} onExit={home} />;
    case 'settings':
      return <Settings data={data} settings={settings} t={t} update={update} onClose={home} />;
    default:
      return (
        <Home
          data={data}
          settings={settings}
          t={t}
          // снимок списка: снятие ★ в «Избранном» не выбрасывает карточку из-под пальца
          onOpen={(id) => setScreen({ name: 'cards', id, snapshot: cardsFor(id) })}
          onQuiz={(id) => setScreen({ name: 'quiz', id })}
          onSettings={() => setScreen({ name: 'settings' })}
        />
      );
  }
}
