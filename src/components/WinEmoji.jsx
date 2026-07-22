import React, { useState, useEffect, useMemo } from 'react';

// CDNs that serve the Microsoft 3D Fluent emoji (WebP), tried in order.
// Using images (not the OS emoji font) guarantees the Windows 3D style renders
// identically on every device — iPhone, Android, Mac, Windows, etc.
// jsdelivr/unpkg are globally reliable; npmmirror is kept as a last resort.
const CDNS = [
  'https://cdn.jsdelivr.net/npm/@lobehub/fluent-emoji-3d@latest/assets',
  'https://unpkg.com/@lobehub/fluent-emoji-3d/assets',
  'https://registry.npmmirror.com/@lobehub/fluent-emoji-3d/latest/files/assets',
];

function codepoints(glyph, keepVariation) {
  return Array.from(glyph || '')
    .map(ch => ch.codePointAt(0))
    .filter(cp => keepVariation || (cp !== 0xfe0f && cp !== 0x200d))
    .map(cp => cp.toString(16))
    .join('-');
}

export default function WinEmoji({ emoji, size = 28, className = '', style, alt }) {
  // Fluent assets are named with base codepoints (no variation selectors),
  // so try the stripped form first, then the full form as a backup.
  const candidates = useMemo(() => {
    const variants = [];
    const stripped = codepoints(emoji, false);
    const full = codepoints(emoji, true);
    if (stripped) variants.push(stripped);
    if (full && full !== stripped) variants.push(full);
    const urls = [];
    variants.forEach(v => CDNS.forEach(cdn => urls.push(`${cdn}/${v}.webp`)));
    return urls;
  }, [emoji]);

  const [idx, setIdx] = useState(0);
  useEffect(() => { setIdx(0); }, [emoji]);

  if (!emoji) return null;

  if (idx >= candidates.length) {
    // Final fallback: native glyph (should rarely happen now with 3 CDNs).
    return (
      <span className={className} style={{ fontSize: size, lineHeight: 1, display: 'inline-block', ...style }}>
        {emoji}
      </span>
    );
  }

  return (
    <img
      src={candidates[idx]}
      alt={alt ?? emoji}
      draggable={false}
      loading="lazy"
      className={className}
      style={{ width: size, height: size, objectFit: 'contain', display: 'inline-block', ...style }}
      onError={() => setIdx(i => i + 1)}
    />
  );
}