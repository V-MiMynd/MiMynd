import { useState, useEffect } from 'react';

// Reveals text one character at a time so it feels like the pet is typing.
// Re-keys via the `text` prop so a new line retypes from scratch.
export default function TypewriterText({ text, speed = 28, className }) {
  const [shown, setShown] = useState('');

  useEffect(() => {
    setShown('');
    if (!text) return;
    let i = 0;
    const id = setInterval(() => {
      i += 1;
      setShown(text.slice(0, i));
      if (i >= text.length) clearInterval(id);
    }, speed);
    return () => clearInterval(id);
  }, [text, speed]);

  return <p className={className}>{shown}</p>;
}