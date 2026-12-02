// Fun SVG avatar presets selectable by users

export function renderAvatarSvg(avatarId = 'otter', size = 36) {
  const faces = {
    otter: { bg: '#d8efe3', body: '#8c6244', belly: '#e7d0b8', nose: '#3d281a', cheek: '#f29e8e' },
    owl: { bg: '#e3ecfb', body: '#5a6f92', belly: '#eef3fa', nose: '#e9a83b', cheek: '#c7d6ee' },
    shiba: { bg: '#faecd6', body: '#d88b3a', belly: '#fff7ea', nose: '#3a2414', cheek: '#f3a691' },
    turtle: { bg: '#d5f3ec', body: '#2d8a6e', belly: '#a8e2ce', nose: '#164637', cheek: '#8ad4bf' },
    fox: { bg: '#fde8df', body: '#d96934', belly: '#fff5ef', nose: '#2d1c15', cheek: '#f4a48b' },
    sloth: { bg: '#ece8f8', body: '#7c6a5c', belly: '#efe8df', nose: '#322822', cheek: '#d7b8ad' },
    bot: { bg: '#dcf4e6', body: '#256343', belly: '#c6ebd5', nose: '#6ee7b7', cheek: '#7ad8a7' },
    sprout: { bg: '#e8f5d6', body: '#4f8f5b', belly: '#d7efcc', nose: '#244d2e', cheek: '#f4b39c' }
  };
  const f = faces[avatarId] || faces.otter;
  if (avatarId === 'bot') {
    return `<svg width="${size}" height="${size}" viewBox="0 0 64 64" class="avatar-svg" aria-hidden="true">
      <rect width="64" height="64" rx="32" fill="${f.bg}"/>
      <line x1="32" y1="10" x2="32" y2="18" stroke="#256343" stroke-width="3" stroke-linecap="round"/>
      <circle cx="32" cy="9" r="4" fill="#52b788"/>
      <rect x="16" y="18" width="32" height="28" rx="9" fill="${f.body}"/>
      <rect x="21" y="24" width="22" height="14" rx="5" fill="#10251c"/>
      <circle cx="27" cy="31" r="2.8" fill="${f.nose}"/><circle cx="37" cy="31" r="2.8" fill="${f.nose}"/>
      <path d="M27 41 h10" stroke="#a7f3d0" stroke-width="2.5" stroke-linecap="round"/>
    </svg>`;
  }
  if (avatarId === 'sprout') {
    return `<svg width="${size}" height="${size}" viewBox="0 0 64 64" class="avatar-svg" aria-hidden="true">
      <rect width="64" height="64" rx="32" fill="${f.bg}"/>
      <path d="M32 45 V24" stroke="#256343" stroke-width="3.5" stroke-linecap="round"/>
      <path d="M32 25 C22 14, 13 20, 21 29 C25 33, 32 30, 32 25 Z" fill="#40916c"/>
      <path d="M32 23 C42 12, 51 18, 43 27 C39 31, 32 28, 32 23 Z" fill="#52b788"/>
      <circle cx="32" cy="44" r="11" fill="#74c69d"/>
      <circle cx="28" cy="43" r="1.8" fill="#1b4332"/><circle cx="36" cy="43" r="1.8" fill="#1b4332"/>
      <path d="M29 47 q3 3 6 0" fill="none" stroke="#1b4332" stroke-width="2" stroke-linecap="round"/>
    </svg>`;
  }
  return `<svg width="${size}" height="${size}" viewBox="0 0 64 64" class="avatar-svg" aria-hidden="true">
    <rect width="64" height="64" rx="32" fill="${f.bg}"/>
    <circle cx="19" cy="21" r="6" fill="${f.body}"/><circle cx="45" cy="21" r="6" fill="${f.body}"/>
    <circle cx="32" cy="35" r="18" fill="${f.body}"/>
    <ellipse cx="32" cy="40" rx="12" ry="10" fill="${f.belly}"/>
    <circle cx="25" cy="32" r="2.4" fill="#1d2420"/><circle cx="39" cy="32" r="2.4" fill="#1d2420"/>
    <circle cx="21" cy="37" r="3" fill="${f.cheek}" opacity="0.7"/><circle cx="43" cy="37" r="3" fill="${f.cheek}" opacity="0.7"/>
    <ellipse cx="32" cy="37" rx="3.5" ry="2.4" fill="${f.nose}"/>
    <path d="M29 42 q3 2.8 6 0" fill="none" stroke="#332b26" stroke-width="2" stroke-linecap="round"/>
  </svg>`;
}
