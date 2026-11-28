import { useEffect, useState } from 'react';
import { LANGS } from '../i18n';
import { hasVoice } from '../speech';

function Choice({ value, options, onChange }) {
  return (
    <div className="seg">
      {options.map(([v, label]) => (
        <button key={v} className={v === value ? 'on' : ''} onClick={() => onChange(v)}>
          {label}
        </button>
      ))}
    </div>
  );
}

export default function Settings({ data, settings, t, update, onClose }) {
  const s = settings;
  const [noKk, setNoKk] = useState(false);
  useEffect(() => {
    hasVoice('kk').then((ok) => setNoKk(!ok));
  }, []);

  const toggle = (list, id) => (list.includes(id) ? list.filter((x) => x !== id) : [...list, id]);

  return (
    <div className="screen settings">
      <header className="bar">
        <h2 className="bar-title">👪 {t.parents}</h2>
        <button className="btn-done" onClick={onClose}>
          {t.done}
        </button>
      </header>

      <section>
        <h3>{t.mainLang}</h3>
        <Choice
          value={s.lang}
          options={LANGS.map((l) => [l.id, l.name])}
          onChange={(lang) => update({ lang, activeLangs: s.activeLangs.includes(lang) ? s.activeLangs : [...s.activeLangs, lang] })}
        />
      </section>

      <section>
        <h3>{t.activeLangs}</h3>
        <div className="checks">
          {LANGS.map((l) => (
            <label key={l.id}>
              <input
                type="checkbox"
                checked={s.activeLangs.includes(l.id)}
                disabled={l.id === s.lang}
                onChange={() => update({ activeLangs: toggle(s.activeLangs, l.id) })}
              />
              {l.name}
            </label>
          ))}
        </div>
        {noKk && s.activeLangs.includes('kk') && <p className="note">⚠️ {t.noKkVoice}</p>}
      </section>

      <section>
        <h3>{t.mode}</h3>
        <Choice
          value={s.mode}
          options={[
            ['single', t.modeSingle],
            ['sequence', t.modeSequence],
          ]}
          onChange={(mode) => update({ mode })}
        />
      </section>

      <section>
        <h3>{t.text}</h3>
        <Choice
          value={s.textMode}
          options={[
            ['current', t.textCurrent],
            ['all', t.textAll],
            ['hidden', t.textHidden],
          ]}
          onChange={(textMode) => update({ textMode })}
        />
      </section>

      <section>
        <h3>{t.autoplay}</h3>
        <Choice
          value={s.autoplaySec}
          options={[1, 2, 3, 5, 8].map((n) => [n, `${n} ${t.sec}`])}
          onChange={(autoplaySec) => update({ autoplaySec })}
        />
      </section>

      <section>
        <h3>{t.quizOptions}</h3>
        <Choice value={s.quizOptions} options={[2, 3, 4].map((n) => [n, String(n)])} onChange={(quizOptions) => update({ quizOptions })} />
      </section>

      <section>
        <h3>{t.categories}</h3>
        <div className="checks">
          {data.categories.map((c) => (
            <label key={c.id}>
              <input
                type="checkbox"
                checked={!s.disabledCategories.includes(c.id)}
                onChange={() => update({ disabledCategories: toggle(s.disabledCategories, c.id) })}
              />
              {c.emoji} {c.title[s.lang]}
            </label>
          ))}
        </div>
      </section>

      <section>
        <button className="btn-quiet" onClick={() => update({ seen: {} })}>
          {t.resetProgress}
        </button>
      </section>
    </div>
  );
}
