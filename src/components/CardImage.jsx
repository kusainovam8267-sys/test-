import { useState } from 'react';
import { asset } from '../speech';

const broken = new Set();

/** Фото объекта; пока файла нет — крупный эмодзи на чистом фоне. */
export default function CardImage({ card, size = 'big' }) {
  const src = asset(card.image_url);
  const [failed, setFailed] = useState(broken.has(src));
  if (failed || !src) {
    return (
      <span className={`emoji emoji-${size}`} role="img" aria-hidden="true">
        {card.emoji}
      </span>
    );
  }
  return (
    <img
      className={`photo photo-${size}`}
      src={src}
      alt=""
      draggable="false"
      onError={() => {
        broken.add(src);
        setFailed(true);
      }}
    />
  );
}
