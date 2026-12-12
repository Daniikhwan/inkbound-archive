// Original SVG art, drawn in code: Wren the archivist, the Archive's
// denizens, and the small glyphs used on cards, relics and map rooms.
// Palette: deep ink navy, parchment, lantern gold, ember, verdigris.

const INK = '#1b2340', GOLD = '#e8b34b', PARCH = '#f3e5c3',
  EMBER = '#e2603c', TEAL = '#3fa7a0', VIOLET = '#7a5fa8', BONE = '#e9e2d0';

export function iconSvg(name, size = 24) {
  const paths = {
    nib: '<path d="M12 2 L19 15 L12 22 L5 15 Z"/><circle cx="12" cy="13" r="2.4" fill="#141a30"/><path d="M12 15 L12 21" stroke="#141a30" stroke-width="1.6"/>',
    shield: '<path d="M12 2 L20 5 V12 C20 18 16 21 12 22 C8 21 4 18 4 12 V5 Z"/><path d="M12 5 V19" stroke="#141a30" stroke-width="1.6" opacity=".45"/>',
    page: '<path d="M6 2 H16 L20 6 V22 H6 Z"/><path d="M9 9 H17 M9 13 H17 M9 17 H14" stroke="#141a30" stroke-width="1.6"/>',
    quill: '<path d="M20 3 C12 4 5 11 4 20 L6 21 C8 14 13 9 20 7 Z"/><path d="M5 20 L15 9" stroke="#141a30" stroke-width="1.5"/>',
    tome: '<path d="M5 3 H19 V21 H5 Z"/><path d="M5 3 C8 6 8 18 5 21 M9 8 H16 M9 12 H16" stroke="#141a30" stroke-width="1.6" fill="none"/>',
    eye: '<path d="M2 12 C6 5 18 5 22 12 C18 19 6 19 2 12Z"/><circle cx="12" cy="12" r="3.6" fill="#141a30"/>',
    drop: '<path d="M12 2 C12 2 5 11 5 16 A7 7 0 0 0 19 16 C19 11 12 2 12 2Z"/>',
    splash: '<circle cx="12" cy="13" r="5"/><circle cx="5" cy="7" r="2"/><circle cx="19" cy="6" r="2.4"/><circle cx="20" cy="16" r="1.8"/><circle cx="4" cy="17" r="1.6"/>',
    sand: '<path d="M4 20 C7 12 17 12 20 20 Z"/><circle cx="9" cy="9" r="1.4"/><circle cx="14" cy="6" r="1.4"/><circle cx="17" cy="10" r="1.2"/>',
    shelf: '<path d="M3 21 H21 M5 21 V8 M9 21 V5 M13 21 V9 M17 21 V6" stroke-width="2.6" stroke="currentColor" fill="none"/>',
    index: '<path d="M5 3 H19 V21 H5Z"/><path d="M8 8 H16 M8 12 H16 M8 16 H13" stroke="#141a30" stroke-width="1.7"/><path d="M16 3 V9 L18 7 L20 9 V3" fill="#c94f38"/>',
    note: '<path d="M6 3 H18 V21 H6Z"/><path d="M9 8 H15 M9 12 H15" stroke="#141a30" stroke-width="1.6"/><circle cx="12" cy="17" r="1.8" fill="#c94f38"/>',
    candle: '<rect x="9" y="10" width="6" height="11" rx="1"/><path d="M12 2 C14 5 14 7 12 9 C10 7 10 5 12 2Z" fill="#ffb84d"/>',
    flame: '<path d="M12 2 C15 7 19 10 19 15 A7 7 0 0 1 5 15 C5 11 8 9 9 6 C10 8 11 9 12 9 C11 6 11 4 12 2Z"/>',
    spiral: '<path d="M12 12 m0 -2 a2 2 0 0 1 2 2 a4 4 0 0 1 -4 4 a7 7 0 0 1 -7 -7 a10 10 0 0 1 10 -10" fill="none" stroke="currentColor" stroke-width="2.2"/>',
    flask: '<path d="M10 2 H14 M11 2 V9 L5 20 A2 2 0 0 0 7 22 H17 A2 2 0 0 0 19 20 L13 9 V2"/><path d="M8 16 H16 L18 20 H6Z" fill="#7ed491" opacity=".85"/>',
    rain: '<path d="M7 3 L5 9 M12 3 L10 9 M17 3 L15 9 M7 12 L5 18 M12 12 L10 18 M17 12 L15 18" stroke="currentColor" stroke-width="2.4" fill="none"/>',
    chain: '<circle cx="8" cy="16" r="4.4" fill="none" stroke="currentColor" stroke-width="2.4"/><circle cx="16" cy="8" r="4.4" fill="none" stroke="currentColor" stroke-width="2.4"/>',
    thorn: '<path d="M12 22 C12 14 12 8 12 3 M12 12 L6 7 M12 16 L18 11 M12 8 L17 4" stroke="currentColor" stroke-width="2.4" fill="none"/>',
    coin: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5.4" fill="none" stroke="#141a30" stroke-width="1.7"/>',
    key: '<circle cx="8" cy="15" r="5" fill="none" stroke="currentColor" stroke-width="2.6"/><path d="M12 11 L21 2 M17 6 L20 9 M14 9 L17 12" stroke="currentColor" stroke-width="2.6"/>',
    lantern: '<path d="M9 3 H15 M10 3 V6 H14 V3"/><rect x="7" y="6" width="10" height="13" rx="2"/><circle cx="12" cy="12.5" r="3.2" fill="#ffd98a"/><path d="M9 22 H15" stroke="currentColor" stroke-width="2.2"/>',
    crown: '<path d="M3 19 L4 8 L9 13 L12 5 L15 13 L20 8 L21 19 Z"/><rect x="3" y="19" width="18" height="2.6"/>',
    bookmark: '<path d="M7 2 H17 V22 L12 17 L7 22 Z"/>',
    boot: '<path d="M7 2 H13 V13 L20 16 V21 H6 V18 L7 15Z"/>',
    bell: '<path d="M12 3 A7 7 0 0 1 19 10 C19 15 21 17 21 17 H3 C3 17 5 15 5 10 A7 7 0 0 1 12 3Z"/><circle cx="12" cy="20" r="2"/>',
    ribbon: '<path d="M8 3 L12 10 L16 3 L19 5 L13 14 V22 L12 20 L11 22 V14 L5 5Z"/>',
    heart: '<path d="M12 21 C5 16 3 12 3 8.5 A4.8 4.8 0 0 1 12 6 A4.8 4.8 0 0 1 21 8.5 C21 12 19 16 12 21Z"/>',
    sword: '<path d="M5 19 L16 4 L20 3 L19 8 L8 20 L5 21Z"/><path d="M4 15 L9 20" stroke="currentColor" stroke-width="2.4"/>',
    buff: '<path d="M12 3 L19 14 H14 V21 H10 V14 H5Z"/>',
    debuff: '<path d="M12 21 L5 10 H10 V3 H14 V10 H19Z"/>',
    curse: '<path d="M12 3 A9 9 0 1 0 21 12 A7 7 0 0 1 12 3Z"/>',
    skull: '<path d="M12 3 A8 8 0 0 1 20 11 C20 15 18 16 17 17 V20 H7 V17 C6 16 4 15 4 11 A8 8 0 0 1 12 3Z"/><circle cx="9" cy="12" r="1.9" fill="#141a30"/><circle cx="15" cy="12" r="1.9" fill="#141a30"/>',
  };
  return `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="currentColor" aria-hidden="true">${paths[name] || paths.page}</svg>`;
}

// Creature portraits: layered shapes, one silhouette language per denizen.
export function creatureSvg(art, size = 190) {
  const eye = (x, y, r = 4, c = '#ffd98a') =>
    `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/><circle cx="${x}" cy="${y}" r="${r * 0.45}" fill="#10142a"/>`;
  const bodies = {
    blob: `<path d="M50 150 C30 120 38 60 78 44 C112 30 152 58 156 102 C158 132 146 150 128 154 L118 138 L104 156 L90 140 L74 156 L62 140Z" fill="#2c3a6e"/>
      <path d="M60 92 C72 66 104 54 128 70" stroke="#5f7fd9" stroke-width="7" fill="none" stroke-linecap="round"/>
      ${eye(82, 96, 7)}${eye(118, 96, 7)}
      <path d="M84 126 C96 118 110 118 120 126" stroke="${PARCH}" stroke-width="4" fill="none" stroke-linecap="round"/>`,
    moth: `<ellipse cx="52" cy="82" rx="46" ry="26" fill="#8a6fb8" transform="rotate(-28 52 82)"/>
      <ellipse cx="148" cy="82" rx="46" ry="26" fill="#8a6fb8" transform="rotate(28 148 82)"/>
      <ellipse cx="60" cy="122" rx="34" ry="18" fill="#6a5396" transform="rotate(24 60 122)"/>
      <ellipse cx="140" cy="122" rx="34" ry="18" fill="#6a5396" transform="rotate(-24 140 122)"/>
      <ellipse cx="100" cy="104" rx="17" ry="44" fill="#4a3a6e"/>
      <path d="M92 62 C80 44 66 38 54 40 M108 62 C120 44 134 38 146 40" stroke="${GOLD}" stroke-width="4" fill="none"/>
      ${eye(92, 84, 5, '#ffb84d')}${eye(108, 84, 5, '#ffb84d')}
      <circle cx="52" cy="80" r="8" fill="#3c2d5c"/><circle cx="148" cy="80" r="8" fill="#3c2d5c"/>`,
    crab: `<ellipse cx="100" cy="112" rx="56" ry="36" fill="#a8523c"/>
      <path d="M52 96 L30 62 M148 96 L170 62" stroke="#a8523c" stroke-width="13" stroke-linecap="round"/>
      <circle cx="28" cy="56" r="17" fill="#c96a4a"/><circle cx="172" cy="56" r="17" fill="#c96a4a"/>
      <path d="M28 42 L40 56 L28 70 M172 42 L160 56 L172 70" stroke="#7c3a28" stroke-width="5" fill="none"/>
      <path d="M58 140 L40 162 M82 146 L74 168 M118 146 L126 168 M142 140 L160 162" stroke="#8a4530" stroke-width="8" stroke-linecap="round"/>
      <rect x="66" y="66" width="68" height="34" rx="4" fill="#5c4632"/>
      <path d="M74 74 H126 M74 84 H126" stroke="${PARCH}" stroke-width="4"/>
      ${eye(84, 116, 6)}${eye(116, 116, 6)}`,
    rat: `<path d="M40 140 C40 100 78 76 118 84 C152 90 168 116 160 140 C150 162 60 164 40 140Z" fill="#6e6258"/>
      <circle cx="66" cy="86" r="16" fill="#857768"/><circle cx="66" cy="86" r="8" fill="#c9a0a0"/>
      <path d="M156 138 C184 132 192 112 186 96" stroke="#c9a0a0" stroke-width="6" fill="none" stroke-linecap="round"/>
      <path d="M148 112 L178 122 L150 130Z" fill="#93826f"/>
      ${eye(128, 106, 6, '#ff9a7a')}
      <path d="M158 128 L172 140 M164 124 L176 132" stroke="${BONE}" stroke-width="3.4"/>
      <path d="M58 158 L52 172 M128 158 L134 172" stroke="#554a40" stroke-width="8" stroke-linecap="round"/>`,
    wisp: `<path d="M100 26 C124 58 146 78 146 112 A46 46 0 0 1 54 112 C54 84 76 66 86 44 C92 58 98 64 104 66 C98 50 98 38 100 26Z" fill="#e8913c"/>
      <path d="M100 66 C116 86 126 98 126 116 A26 26 0 0 1 74 116 C74 98 88 84 100 66Z" fill="#ffc46b"/>
      ${eye(88, 112, 5.4, '#7c3a10')}${eye(112, 112, 5.4, '#7c3a10')}
      <path d="M90 132 C97 137 104 137 110 132" stroke="#7c3a10" stroke-width="4" fill="none" stroke-linecap="round"/>`,
    golem: `<rect x="52" y="52" width="96" height="104" rx="8" fill="#5c4632"/>
      <rect x="62" y="62" width="76" height="84" rx="5" fill="${PARCH}"/>
      <path d="M72 80 H128 M72 94 H128 M72 108 H112" stroke="#8a7a5c" stroke-width="5"/>
      <path d="M52 74 L26 118 M148 74 L174 118" stroke="#4a3826" stroke-width="17" stroke-linecap="round"/>
      <path d="M72 156 L66 178 M128 156 L134 178" stroke="#4a3826" stroke-width="16" stroke-linecap="round"/>
      ${eye(84, 128, 6, '#e2603c')}${eye(116, 128, 6, '#e2603c')}
      <rect x="88" y="40" width="24" height="16" fill="#a83232"/>`,
    serpent: `<path d="M44 158 C44 116 156 128 156 92 C156 62 96 66 92 44" stroke="#2f7a6e" stroke-width="30" fill="none" stroke-linecap="round"/>
      <path d="M44 158 C44 116 156 128 156 92" stroke="#45a08e" stroke-width="12" fill="none" stroke-linecap="round"/>
      <ellipse cx="92" cy="40" rx="24" ry="17" fill="#2f7a6e"/>
      ${eye(84, 36, 5)}${eye(102, 36, 5)}
      <path d="M92 54 L92 68 M92 68 L84 76 M92 68 L100 76" stroke="#e2603c" stroke-width="4" fill="none"/>`,
    knight: `<path d="M100 30 L138 52 V108 C138 140 120 158 100 168 C80 158 62 140 62 108 V52Z" fill="#8d99b8"/>
      <path d="M100 42 L126 58 V106 C126 130 114 146 100 154 C86 146 74 130 74 106 V58Z" fill="#aeb9d4"/>
      <path d="M100 30 C96 14 108 6 122 8 C112 16 110 24 112 34Z" fill="${EMBER}"/>
      <rect x="78" y="82" width="44" height="9" rx="4" fill="${INK}"/>
      ${eye(90, 86, 3.6, '#ffcf6b')}${eye(110, 86, 3.6, '#ffcf6b')}
      <path d="M140 130 L176 66 L186 62 L182 76 L152 138Z" fill="${PARCH}"/>
      <path d="M62 108 L38 140" stroke="#6e7a99" stroke-width="14" stroke-linecap="round"/>`,
    librarian: `<path d="M100 34 C128 34 142 62 140 96 L152 168 H48 L60 96 C58 62 72 34 100 34Z" fill="#274b63"/>
      <path d="M60 96 C76 112 124 112 140 96 L146 140 C118 156 82 156 54 140Z" fill="#3a7ca5" opacity=".8"/>
      <circle cx="100" cy="66" r="27" fill="#cfe3ee"/>
      ${eye(89, 64, 5, '#274b63')}${eye(111, 64, 5, '#274b63')}
      <path d="M88 82 C96 76 104 76 112 82" stroke="#274b63" stroke-width="4" fill="none"/>
      <path d="M62 108 L34 140 M138 108 L166 140" stroke="#274b63" stroke-width="15" stroke-linecap="round"/>
      <path d="M30 168 C50 152 70 168 90 156 C110 168 130 152 152 168 L152 182 H30Z" fill="#3a7ca5"/>`,
    unwritten: `<path d="M58 22 H142 V172 C118 158 82 158 58 172Z" fill="${BONE}"/>
      <path d="M58 22 C82 36 118 36 142 22" stroke="#b8ad94" stroke-width="5" fill="none"/>
      <ellipse cx="100" cy="82" rx="27" ry="34" fill="${INK}"/>
      ${eye(90, 78, 5, '#ffffff')}${eye(110, 78, 5, '#ffffff')}
      <path d="M86 104 C94 98 106 98 114 104" stroke="#ffffff" stroke-width="4" fill="none"/>
      <path d="M72 140 H128 M78 152 H122" stroke="#b8ad94" stroke-width="5"/>
      <path d="M58 90 L30 128 M142 90 L170 128" stroke="#cfc4a8" stroke-width="13" stroke-linecap="round"/>`,
    imp: `<circle cx="100" cy="104" r="46" fill="#b84a32"/>
      <path d="M66 72 L48 40 L82 58 M134 72 L152 40 L118 58" fill="#8a3423"/>
      <path d="M100 58 C106 42 120 36 132 40 C120 48 116 56 118 66Z" fill="#ffb84d"/>
      ${eye(84, 100, 6.4)}${eye(116, 100, 6.4)}
      <path d="M80 128 C92 140 108 140 120 128 L112 142 H88Z" fill="#5c2114"/>
      <path d="M60 132 L36 154 M140 132 L164 154" stroke="#8a3423" stroke-width="13" stroke-linecap="round"/>`,
    wraith: `<path d="M100 24 C132 24 148 54 146 92 L156 170 L132 150 L114 172 L100 152 L84 172 L68 150 L46 170 L54 92 C52 54 68 24 100 24Z" fill="#5a6478"/>
      <path d="M100 24 C132 24 148 54 146 92 L150 132 C118 112 82 112 50 132 L54 92 C52 54 68 24 100 24Z" fill="#76829c"/>
      <ellipse cx="100" cy="74" rx="25" ry="30" fill="#20263c"/>
      ${eye(90, 70, 5, '#bfe8ff')}${eye(110, 70, 5, '#bfe8ff')}
      <ellipse cx="100" cy="92" rx="7" ry="10" fill="#0e1226"/>`,
    beast: `<path d="M36 138 C36 92 74 66 118 72 C156 77 172 104 164 138 C154 164 48 164 36 138Z" fill="#6e4a3a"/>
      <path d="M52 84 L44 52 L72 70 M148 84 L158 50 L130 70" fill="#54382c"/>
      <circle cx="100" cy="104" r="34" fill="#82604c"/>
      ${eye(86, 98, 6, '#ff9a7a')}${eye(114, 98, 6, '#ff9a7a')}
      <path d="M78 126 L88 140 L96 128 L104 140 L112 128 L120 140 L124 124" stroke="${BONE}" stroke-width="5" fill="none"/>
      <path d="M54 156 L46 176 M146 156 L154 176" stroke="#54382c" stroke-width="13" stroke-linecap="round"/>`,
    siren: `<path d="M100 30 C126 30 140 56 138 88 L146 168 C124 150 76 150 54 168 L62 88 C60 56 74 30 100 30Z" fill="#7fb6c9"/>
      <path d="M62 88 C50 60 66 30 100 26 C134 30 150 60 138 88 C124 66 76 66 62 88Z" fill="#a8d4e2"/>
      <circle cx="100" cy="72" r="24" fill="#e8f4f8"/>
      ${eye(91, 70, 4.6, '#2c5a6e')}${eye(109, 70, 4.6, '#2c5a6e')}
      <path d="M90 86 C96 92 104 92 110 86" stroke="#2c5a6e" stroke-width="4" fill="none"/>
      <path d="M64 116 L38 142 M136 116 L162 142" stroke="#7fb6c9" stroke-width="12" stroke-linecap="round"/>`,
    binder: `<rect x="54" y="44" width="92" height="116" rx="10" fill="#4a4f5e"/>
      <rect x="66" y="56" width="68" height="92" rx="6" fill="#646b80"/>
      <path d="M54 74 H146 M54 126 H146" stroke="${GOLD}" stroke-width="7"/>
      ${eye(86, 96, 6, '#ffcf6b')}${eye(114, 96, 6, '#ffcf6b')}
      <path d="M84 118 H116" stroke="${INK}" stroke-width="6"/>
      <path d="M54 92 L26 130 M146 92 L174 130" stroke="#3a3f4e" stroke-width="16" stroke-linecap="round"/>`,
    redactor: `<path d="M100 26 C130 26 146 54 144 90 L154 170 H46 L56 90 C54 54 70 26 100 26Z" fill="#2a2a33"/>
      <circle cx="100" cy="66" r="26" fill="${BONE}"/>
      <rect x="72" y="56" width="56" height="13" fill="#101014"/>
      <rect x="80" y="80" width="40" height="10" fill="#101014"/>
      <path d="M58 106 L30 142 M142 106 L172 84" stroke="#2a2a33" stroke-width="15" stroke-linecap="round"/>
      <path d="M172 84 L186 52 L194 56 L182 92Z" fill="${PARCH}"/>`,
    colossus: `<rect x="48" y="56" width="104" height="104" rx="14" fill="#6e3a2c"/>
      <path d="M48 92 C76 76 124 76 152 92 L152 122 C124 106 76 106 48 122Z" fill="#e2603c"/>
      <circle cx="100" cy="70" r="24" fill="#8a4a36"/>
      ${eye(90, 68, 5.4, '#ffd98a')}${eye(110, 68, 5.4, '#ffd98a')}
      <path d="M48 84 L18 132 M152 84 L182 132" stroke="#54302a" stroke-width="20" stroke-linecap="round"/>
      <circle cx="18" cy="140" r="15" fill="#8a4a36"/><circle cx="182" cy="140" r="15" fill="#8a4a36"/>
      <path d="M74 160 L68 182 M126 160 L132 182" stroke="#54302a" stroke-width="17" stroke-linecap="round"/>`,
    mother: `<path d="M52 44 L34 8 L64 30 L76 2 L92 28 L106 0 L116 28 L134 4 L138 32 L166 12 L150 46Z" fill="#141a38"/>
      <path d="M40 120 C16 128 10 152 22 172 M160 120 C184 128 190 152 178 172 M52 150 C34 162 32 178 42 190 M148 150 C166 162 168 178 158 190" stroke="#1b2347" stroke-width="11" fill="none" stroke-linecap="round"/>
      <path d="M100 18 C140 18 160 56 156 100 L168 176 H32 L44 100 C40 56 60 18 100 18Z" fill="#232a52"/>
      <path d="M44 100 C70 124 130 124 156 100 L162 146 C126 168 74 168 38 146Z" fill="#35407a"/>
      <circle cx="100" cy="66" r="30" fill="#d9d4f2"/>
      <path d="M70 58 C78 30 122 30 130 58 C116 44 84 44 70 58Z" fill="#141a38"/>
      ${eye(88, 64, 5.6, '#8a6fe8')}${eye(112, 64, 5.6, '#8a6fe8')}
      <path d="M88 84 C95 90 105 90 112 84" stroke="#4a3a7a" stroke-width="4" fill="none"/>
      <path d="M48 116 C28 132 22 152 28 170 M152 116 C172 132 178 152 172 170" stroke="#232a52" stroke-width="14" fill="none" stroke-linecap="round"/>
      <circle cx="100" cy="128" r="13" fill="${GOLD}"/><circle cx="100" cy="128" r="6" fill="#8a5a10"/>`,
  };
  return `<svg viewBox="0 0 200 200" width="${size}" height="${size}" aria-hidden="true">
    <ellipse cx="100" cy="182" rx="62" ry="10" fill="#000" opacity=".35"/>
    ${bodies[art] || bodies.blob}</svg>`;
}

export function wrenSvg(size = 210) {
  return `<svg viewBox="0 0 200 220" width="${size}" height="${size * 1.1}" aria-hidden="true">
    <ellipse cx="100" cy="206" rx="58" ry="9" fill="#000" opacity=".35"/>
    <path d="M100 52 C126 52 138 78 136 108 L146 196 H54 L64 108 C62 78 74 52 100 52Z" fill="#2e6e63"/>
    <path d="M64 108 C82 124 118 124 136 108 L142 158 C116 174 84 174 58 158Z" fill="#3fa7a0" opacity=".75"/>
    <path d="M78 196 L84 150 H116 L122 196Z" fill="#24544c"/>
    <circle cx="100" cy="70" r="27" fill="#f0c8a0"/>
    <path d="M72 66 C70 38 92 26 106 32 C128 40 132 58 126 74 C118 54 104 48 92 52 C80 56 76 62 72 66Z" fill="#4a3226"/>
    <path d="M126 58 C140 76 140 98 132 116 C128 92 126 74 126 58Z" fill="#4a3226"/>
    ${'<circle cx="90" cy="70" r="3.4" fill="#26201c"/><circle cx="110" cy="70" r="3.4" fill="#26201c"/>'}
    <path d="M92 84 C97 88 103 88 108 84" stroke="#a86a4a" stroke-width="3.4" fill="none" stroke-linecap="round"/>
    <circle cx="82" cy="80" r="4.6" fill="#e8a0a0" opacity=".65"/><circle cx="118" cy="80" r="4.6" fill="#e8a0a0" opacity=".65"/>
    <path d="M66 112 L42 142" stroke="#2e6e63" stroke-width="15" stroke-linecap="round"/>
    <path d="M134 112 L158 96" stroke="#2e6e63" stroke-width="15" stroke-linecap="round"/>
    <g transform="translate(150 66)">
      <rect x="-11" y="0" width="22" height="30" rx="4" fill="#3a2c1c"/>
      <rect x="-7" y="4" width="14" height="22" rx="3" fill="#ffd98a"/>
      <circle cx="0" cy="15" r="6" fill="#fff3cf"/>
      <path d="M-6 0 C-6 -9 6 -9 6 0" stroke="#3a2c1c" stroke-width="3.4" fill="none"/>
    </g>
    <g transform="translate(38 138) rotate(-12)">
      <rect x="-17" y="-12" width="34" height="26" rx="3" fill="#7a3a4a"/>
      <rect x="-13" y="-8" width="26" height="18" fill="${PARCH}"/>
      <path d="M-9 -2 H9 M-9 3 H6" stroke="#8a7a5c" stroke-width="2.4"/>
    </g>
    <path d="M84 96 L116 96 L112 112 H88Z" fill="${GOLD}"/>
  </svg>`;
}
