import { useRef, useState } from 'react';

/**
 * Родительский замок: действие срабатывает только при удержании кнопки.
 * Ребёнок, который просто тыкает, ничего не собьёт.
 */
export default function HoldButton({ onHold, ms = 2000, className = '', label, children }) {
  const timer = useRef(null);
  const [holding, setHolding] = useState(false);

  const start = (e) => {
    e.preventDefault();
    setHolding(true);
    timer.current = setTimeout(() => {
      setHolding(false);
      navigator.vibrate?.(30);
      onHold();
    }, ms);
  };
  const cancel = () => {
    clearTimeout(timer.current);
    setHolding(false);
  };

  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className={`hold ${holding ? 'is-holding' : ''} ${className}`}
      style={{ '--hold-ms': `${ms}ms` }}
      onPointerDown={start}
      onPointerUp={cancel}
      onPointerLeave={cancel}
      onPointerCancel={cancel}
      onContextMenu={(e) => e.preventDefault()}
    >
      <svg className="hold-ring" viewBox="0 0 44 44" aria-hidden="true">
        <circle cx="22" cy="22" r="20" />
      </svg>
      {children}
    </button>
  );
}
