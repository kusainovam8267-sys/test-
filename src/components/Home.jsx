import CardImage from './CardImage';
import HoldButton from './HoldButton';

export default function Home({ data, settings, t, onOpen, onQuiz, onSettings }) {
  const { lang, disabledCategories, favorites, seen } = settings;
  const cats = data.categories.filter((c) => !disabledCategories.includes(c.id));
  const favCards = data.cards.filter((c) => favorites.includes(c.id));

  return (
    <div className="screen home">
      <header className="bar">
        <h1 className="brand">🌍 {t.appName}</h1>
        <HoldButton className="icon-btn" label={`${t.settings} — ${t.holdHint}`} onHold={onSettings}>
          ⚙️
        </HoldButton>
      </header>

      <div className="tiles">
        {cats.map((c) => {
          const cards = data.cards.filter((x) => x.category === c.id);
          const n = cards.filter((x) => seen[x.id]).length;
          return (
            <div key={c.id} className="tile" style={{ '--tile': c.color }}>
              <button className="tile-main" onClick={() => onOpen(c.id)}>
                <span className="tile-preview">
                  {cards.slice(0, 3).map((x) => (
                    <CardImage key={x.id} card={x} size="small" />
                  ))}
                </span>
                <span className="tile-title">{c.title[lang]}</span>
                <span className="progress" aria-label={t.seen(n, cards.length)}>
                  <span style={{ width: `${(n / cards.length) * 100}%` }} />
                </span>
                <span className="tile-count">{t.seen(n, cards.length)}</span>
              </button>
              <button className="tile-play" onClick={() => onQuiz(c.id)}>
                🎯 {t.play}
              </button>
            </div>
          );
        })}

        <div className="tile tile-fav" style={{ '--tile': '#FFF1B8' }}>
          <button className="tile-main" onClick={() => onOpen('favorites')}>
            <span className="tile-preview">
              {favCards.length ? (
                favCards.slice(0, 3).map((x) => <CardImage key={x.id} card={x} size="small" />)
              ) : (
                <span className="emoji emoji-small">⭐</span>
              )}
            </span>
            <span className="tile-title">{t.favorites}</span>
            <span className="tile-count">{favCards.length}</span>
          </button>
          {favCards.length >= 2 && (
            <button className="tile-play" onClick={() => onQuiz('favorites')}>
              🎯 {t.play}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
