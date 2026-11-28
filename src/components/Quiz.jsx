import { useCallback, useEffect, useState } from 'react';
import { QUIZ, audioPath } from '../i18n';
import { sayAll, sayPhrase, stop } from '../speech';
import CardImage from './CardImage';
import HoldButton from './HoldButton';
import LangSwitch from './LangSwitch';

const shuffle = (a) => {
  const r = [...a];
  for (let i = r.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [r[i], r[j]] = [r[j], r[i]];
  }
  return r;
};

/** «Найди карточку» на слух: без ошибок и красных крестов, только мягкие подсказки. */
export default function Quiz({ cards, title, settings, t, onExit }) {
  const [lang, setLang] = useState(settings.lang);
  const [round, setRound] = useState(null);
  const [wrong, setWrong] = useState(null);
  const [win, setWin] = useState(false);
  const n = Math.min(settings.quizOptions, cards.length);

  const newRound = useCallback(
    (prevId) => {
      const pool = cards.filter((c) => c.id !== prevId);
      const target = pool[Math.floor(Math.random() * pool.length)];
      const others = shuffle(cards.filter((c) => c.id !== target.id)).slice(0, n - 1);
      setRound({ target, options: shuffle([target, ...others]) });
      setWin(false);
      setWrong(null);
    },
    [cards, n],
  );

  useEffect(() => newRound(), [newRound]);
  useEffect(() => () => stop(), []);

  const ask = useCallback(() => {
    if (!round) return;
    const w = round.target.translations[lang].title;
    const parts = QUIZ[lang].parts(round.target.id).map((n) => audioPath(lang, n));
    sayPhrase(parts, QUIZ[lang].ask(w), lang);
  }, [round, lang]);

  useEffect(() => {
    ask();
  }, [ask]);

  const pick = (c) => {
    if (win) return;
    if (c.id === round.target.id) {
      setWin(true);
      const p = QUIZ[lang].praise;
      const k = Math.floor(Math.random() * p.length);
      sayAll([
        { text: p[k], lang, url: audioPath(lang, `phrases/praise-${k + 1}`) },
        { text: c.translations[lang].title, lang, url: c.translations[lang].audio_url },
      ]).then(() => setTimeout(() => newRound(c.id), 700));
    } else {
      setWrong(c.id);
      setTimeout(() => setWrong(null), 500);
      ask();
    }
  };

  return (
    <div className="screen quiz">
      <header className="bar">
        <HoldButton ms={1000} className="icon-btn" label={`${t.back} — ${t.holdHint}`} onHold={onExit}>
          ←
        </HoldButton>
        <h2 className="bar-title">🎯 {title}</h2>
        <LangSwitch value={lang} active={settings.activeLangs} onChange={setLang} holdHint={t.holdHint} />
      </header>

      {round && (
        <>
          <button className="question" onClick={ask} lang={lang}>
            🔊 {QUIZ[lang].ask(round.target.translations[lang].title)}
          </button>
          <div className={`choices choices-${n}`}>
            {round.options.map((c) => (
              <button
                key={c.id}
                className={`choice ${wrong === c.id ? 'is-wrong' : ''} ${
                  win && c.id === round.target.id ? 'is-right' : ''
                } ${win && c.id !== round.target.id ? 'is-faded' : ''}`}
                onClick={() => pick(c)}
              >
                <CardImage card={c} size="mid" />
              </button>
            ))}
          </div>
          {win && (
            <div className="confetti" aria-hidden="true">
              {['🎉', '⭐', '🎈', '✨', '🌟', '🎊', '💫', '⭐'].map((e, i) => (
                <span key={i} style={{ '--i': i }}>
                  {e}
                </span>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
