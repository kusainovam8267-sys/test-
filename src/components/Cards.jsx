import { useCallback, useEffect, useRef, useState } from 'react';
import { LANGS } from '../i18n';
import { asset, playEffect, sayAll, stop } from '../speech';
import CardImage from './CardImage';
import HoldButton from './HoldButton';
import LangSwitch from './LangSwitch';

const effectExists = new Map(); // url -> boolean

export default function Cards({ cards, title, settings, t, onExit, onSeen, onToggleFav, emptyText }) {
  const [idx, setIdx] = useState(0);
  const [lang, setLang] = useState(settings.lang);
  const [auto, setAuto] = useState(false);
  const [bump, setBump] = useState(0);
  const [hasEffect, setHasEffect] = useState(false);
  const autoTimer = useRef(null);
  const swipe = useRef(null);

  const card = cards[idx];
  const order = [lang, ...LANGS.map((l) => l.id).filter((l) => l !== lang && settings.activeLangs.includes(l))];
  const speakLangs = settings.mode === 'sequence' ? order : [lang];
  const textLangs = settings.textMode === 'all' ? order : settings.textMode === 'current' ? [lang] : [];

  const go = useCallback(
    (d) => setIdx((i) => Math.min(cards.length - 1, Math.max(0, i + d))),
    [cards.length],
  );

  // Показ карточки: отметить просмотр, озвучить, при автопоказе — перейти дальше
  useEffect(() => {
    if (!card) return;
    onSeen(card.id);
    let alive = true;
    clearTimeout(autoTimer.current);
    sayAll(
      speakLangs.map((l) => ({ text: card.translations[l].title, lang: l, url: card.translations[l].audio_url })),
    ).then((finished) => {
      if (!alive || !finished || !auto) return;
      autoTimer.current = setTimeout(() => {
        if (idx < cards.length - 1) go(1);
        else setAuto(false);
      }, settings.autoplaySec * 1000);
    });
    return () => {
      alive = false;
      clearTimeout(autoTimer.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [card?.id, lang, auto, bump]);

  // Есть ли у карточки «звук объекта»
  useEffect(() => {
    if (!card) return;
    const url = asset(card.sound_effect_url);
    if (effectExists.has(url)) return setHasEffect(effectExists.get(url));
    setHasEffect(false);
    let alive = true;
    fetch(url, { method: 'HEAD' })
      .then((r) => r.ok && (r.headers.get('content-type') || '').startsWith('audio'))
      .catch(() => false)
      .then((ok) => {
        effectExists.set(url, ok);
        if (alive) setHasEffect(ok);
      });
    return () => {
      alive = false;
    };
  }, [card]);

  useEffect(() => () => stop(), []);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'ArrowRight') go(1);
      if (e.key === 'ArrowLeft') go(-1);
      if (e.key === ' ') setBump((b) => b + 1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [go]);

  const header = (
    <header className="bar">
      <HoldButton ms={1000} className="icon-btn" label={`${t.back} — ${t.holdHint}`} onHold={onExit}>
        ←
      </HoldButton>
      <h2 className="bar-title">{title}</h2>
      <LangSwitch value={lang} active={settings.activeLangs} onChange={setLang} holdHint={t.holdHint} />
    </header>
  );

  if (!card) {
    return (
      <div className="screen">
        {header}
        <p className="empty">{emptyText}</p>
      </div>
    );
  }

  const fav = settings.favorites.includes(card.id);

  return (
    <div className="screen cards">
      {header}

      <div
        className="stage"
        onPointerDown={(e) => (swipe.current = e.clientX)}
        onPointerUp={(e) => {
          if (swipe.current == null) return;
          const dx = e.clientX - swipe.current;
          swipe.current = null;
          if (Math.abs(dx) > 60) go(dx < 0 ? 1 : -1);
          else setBump((b) => b + 1); // касание картинки — повторить слово
        }}
      >
        <div className="card" key={`${card.id}-${bump}`}>
          <button
            className={`fav ${fav ? 'is-fav' : ''}`}
            onPointerDown={(e) => e.stopPropagation()}
            onPointerUp={(e) => e.stopPropagation()}
            onClick={() => onToggleFav(card.id)}
            aria-pressed={fav}
            aria-label={t.favorites}
          >
            {fav ? '★' : '☆'}
          </button>
          <CardImage card={card} />
          {textLangs.length > 0 && (
            <div className="caption">
              {textLangs.map((l, i) => (
                <div key={l} className={i === 0 ? 'word' : 'word word-sub'} lang={l}>
                  {card.translations[l].title}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="dots" aria-hidden="true">
        {cards.map((c, i) => (
          <span key={c.id} className={i === idx ? 'on' : ''} />
        ))}
      </div>

      <nav className="controls">
        <button className="ctl" onClick={() => go(-1)} disabled={idx === 0} aria-label="◀">
          ◀
        </button>
        <button className="ctl ctl-main" onClick={() => setBump((b) => b + 1)} aria-label="🔊">
          🔊
        </button>
        {hasEffect && (
          <button className="ctl" onClick={() => playEffect(card.sound_effect_url)} aria-label="🎵">
            🎵
          </button>
        )}
        <button
          className={`ctl ${auto ? 'is-auto' : ''}`}
          onClick={() => {
            if (!auto && idx === cards.length - 1) setIdx(0);
            setAuto((a) => !a);
          }}
          aria-pressed={auto}
          aria-label={t.autoplay}
          title={t.autoplay}
        >
          {auto ? '⏸' : '🎞️'}
        </button>
        <button className="ctl" onClick={() => go(1)} disabled={idx === cards.length - 1} aria-label="▶">
          ▶
        </button>
      </nav>
    </div>
  );
}
