import { LANGS } from '../i18n';
import HoldButton from './HoldButton';

/** Переключатель языка; смена — удержанием 0.8 с, чтобы ребёнок не сбил. */
export default function LangSwitch({ value, active, onChange, holdHint }) {
  return (
    <div className="langs" role="group">
      {LANGS.filter((l) => active.includes(l.id)).map((l) =>
        l.id === value ? (
          <span key={l.id} className="lang is-on">
            {l.label}
          </span>
        ) : (
          <HoldButton
            key={l.id}
            ms={800}
            className="lang"
            label={`${holdHint}: ${l.name}`}
            onHold={() => onChange(l.id)}
          >
            {l.label}
          </HoldButton>
        ),
      )}
    </div>
  );
}
