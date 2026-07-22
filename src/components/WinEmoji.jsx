import React, { useState, useEffect, useMemo } from 'react';

// Serves the Microsoft 3D Fluent emoji (WebP) from a CDN.
// Using images (not the OS emoji font) guarantees the Windows 3D style renders
// identically on every device — iPhone, Android, Mac, Windows, etc.
const CDN = 'https://registry.npmmirror.com/@lobehub/fluent-emoji-3d/latest/files/assets';

function codepoints(glyph, keepVariation) {
  return Array.from(glyph || '')
    .map(ch => ch.codePointAt(0))
    .filter(cp => keepVariation || (cp !== 0xfe0f && cp !== 0x200d))
    .map(cp => cp.toString(16))
    .join('-');
}

export default function WinEmoji({ emoji, size = 28, className = '', style, alt }) {
  const candidates = useMemo(() => {
    const full = codepoints(emoji, true);
    const stripped = codepoints(emoji, false);
    const list = [];
    if (full) list.push(full);
    if (stripped && stripped !== full) list.push(stripped);
    return list;
  }, [emoji]);

  const [idx, setIdx] = useState(0);
  useEffect(() => { setIdx(0); }, [emoji]);

  if (!emoji) return null;

  if (idx >= candidates.length) {
    // Final fallback: native glyph (should rarely happen).
    return (
      <span className={className} style={{ fontSize: size, lineHeight: 1, display: 'inline-block', ...style }}>
        {emoji}
      </span>
    );
  }

  return (
    <img
      src={`${CDN}/${candidates[idx]}.webp`}
      alt={alt ?? emoji}
      draggable={false}
      loading="lazy"
      className={className}
      style={{ width: size, height: size, objectFit: 'contain', display: 'inline-block', ...style }}
      onError={() => setIdx(i => i + 1)}
    />
  );
}