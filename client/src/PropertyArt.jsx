import React from 'react';

// Illustrated property "photos" drawn in SVG, so the demo needs no image files.
const SKIES = {
  day: ['#8fd3f4', '#dff4fb', '#fff6c9'],
  sunset: ['#ff9a76', '#ffd1a1', '#ffe9b8'],
  dusk: ['#3b3f78', '#8e7fb8', '#f6b38a'],
  mist: ['#b8c8cf', '#e3ebe9', '#f4f1e6'],
};

function Palm({ x, y, s = 1, flip = false }) {
  const d = flip ? -1 : 1;
  return (
    <g transform={`translate(${x} ${y}) scale(${s * d} ${s})`}>
      <path d="M0 0 C 4 -40, 10 -80, 22 -118" stroke="#6b4a2f" strokeWidth="6" fill="none" strokeLinecap="round" />
      {[[-48, -105], [-30, -140], [10, -150], [55, -128], [62, -95]].map(([fx, fy], i) => (
        <path key={i} d={`M22 -118 Q ${(22 + fx) / 2 + 6} ${fy - 14}, ${fx + 22} ${fy + 28}`} stroke="#2f7a4b" strokeWidth="7" fill="none" strokeLinecap="round" />
      ))}
    </g>
  );
}

function Tree({ x, y, s = 1, c = '#3e8a55' }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x="-3" y="-22" width="6" height="22" fill="#6b4a2f" />
      <circle cx="0" cy="-34" r="20" fill={c} />
      <circle cx="-9" cy="-28" r="13" fill={c} opacity=".85" />
      <circle cx="6" cy="-42" r="9" fill="#fff" opacity=".12" />
    </g>
  );
}

function Windows({ x, y, cols, rows, w = 16, h = 20, gx = 12, gy = 14, lit }) {
  const out = [];
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < cols; c++)
      out.push(<rect key={`${r}-${c}`} x={x + c * (w + gx)} y={y + r * (h + gy)} width={w} height={h} rx="2"
        fill={lit && (r * 7 + c * 3) % 4 === 0 ? '#ffd98a' : '#9cc3da'} stroke="#ffffff" strokeOpacity=".5" />);
  return <g>{out}</g>;
}

function Building({ type, wall, roof, lit }) {
  if (type === 'Apartment' || type === 'Commercial') {
    const glass = type === 'Commercial';
    return (
      <g>
        <rect x="150" y="38" width="120" height="192" fill={glass ? '#9fc4d8' : wall} />
        <rect x="246" y="38" width="24" height="192" fill="#000" opacity=".08" />
        <rect x="146" y="30" width="128" height="10" fill={roof} />
        {glass
          ? <g>{[0, 1, 2, 3, 4, 5, 6, 7].map(i => <rect key={i} x="150" y={48 + i * 22} width="120" height="2" fill="#fff" opacity=".6" />)}
              <rect x="150" y="38" width="40" height="192" fill="#fff" opacity=".18" /></g>
          : <Windows x={162} y={50} cols={4} rows={6} w={18} h={18} gx={10} gy={11} lit={lit} />}
        {!glass && [0, 1, 2, 3, 4, 5].map(i => <rect key={i} x="156" y={70 + i * 29} width="108" height="3" fill={roof} opacity=".7" />)}
        <rect x="196" y="204" width="28" height="26" fill={roof} />
        <rect x="80" y="110" width="58" height="120" fill={wall} opacity=".75" />
        <Windows x={88} y={120} cols={2} rows={4} w={14} h={14} gx={14} gy={12} lit={lit} />
      </g>
    );
  }
  if (type === 'Villa') {
    return (
      <g>
        <rect x="95" y="138" width="210" height="72" fill={wall} />
        <rect x="95" y="196" width="210" height="14" fill="#000" opacity=".06" />
        <path d="M80 140 L 200 100 L 320 140 Z" fill={roof} />
        <path d="M200 100 L 320 140 L 300 140 Z" fill="#000" opacity=".15" />
        {[115, 160, 225, 270].map(x => <rect key={x} x={x} y="152" width="22" height="36" rx="11" fill={lit ? '#ffd98a' : '#9cc3da'} />)}
        {[105, 150, 195, 240, 285].map(x => <rect key={x} x={x} y="140" width="6" height="70" fill="#fff" opacity=".8" />)}
        <rect x="188" y="168" width="24" height="42" fill={roof} opacity=".9" />
      </g>
    );
  }
  // House
  return (
    <g>
      <rect x="120" y="120" width="160" height="96" fill={wall} />
      <rect x="250" y="120" width="30" height="96" fill="#000" opacity=".07" />
      <path d="M105 124 L 200 70 L 295 124 Z" fill={roof} />
      <path d="M200 70 L 295 124 L 270 124 Z" fill="#000" opacity=".15" />
      <Windows x={138} y={134} cols={4} rows={2} w={20} h={22} gx={12} gy={14} lit={lit} />
      <rect x="186" y="186" width="28" height="30" fill={roof} />
      <rect x="120" y="170" width="160" height="4" fill={roof} opacity=".5" />
    </g>
  );
}

export default function PropertyArt({ listing, className = '' }) {
  const { scene = {}, type, id } = listing;
  const sky = SKIES[scene.sky] || SKIES.day;
  const g = `sky${id}`;
  const lit = scene.sky === 'dusk' || scene.sky === 'sunset';
  return (
    <svg className={`art ${className}`} viewBox="0 0 400 260" preserveAspectRatio="xMidYMax slice" role="img" aria-label={`Illustration of ${listing.title}`}>
      <defs>
        <linearGradient id={g} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={sky[0]} /><stop offset=".65" stopColor={sky[1]} /><stop offset="1" stopColor={sky[2]} />
        </linearGradient>
      </defs>
      <rect width="400" height="260" fill={`url(#${g})`} />
      <circle cx={scene.sky === 'sunset' ? 300 : 320} cy={scene.sky === 'sunset' ? 150 : 52} r="24" fill="#fff4c2" opacity={scene.sky === 'mist' ? .4 : .9} />
      <path d={scene.hills ? 'M0 150 Q 80 80 170 140 T 400 110 V 260 H 0 Z' : 'M0 190 Q 100 160 200 185 T 400 175 V 260 H 0 Z'} fill="#7fae8a" opacity=".55" />
      <path d="M0 205 Q 120 185 240 200 T 400 196 V 260 H 0 Z" fill="#5d9a6b" opacity=".7" />
      {type !== 'Land' && <Building type={type} wall={scene.wall || '#f3eee4'} roof={scene.roof || '#9b4a32'} lit={lit} />}
      {type === 'Land' && (
        <g>
          {[40, 90, 140, 190, 240, 290, 340].map(x => <rect key={x} x={x} y="200" width="5" height="26" fill="#8b6a4a" />)}
          <rect x="40" y="206" width="305" height="3" fill="#8b6a4a" />
          <rect x="180" y="150" width="4" height="50" fill="#5b4632" />
          <rect x="150" y="138" width="64" height="30" rx="3" fill="#ff6b4a" />
          <text x="182" y="158" textAnchor="middle" fontSize="12" fontWeight="700" fill="#fff" fontFamily="sans-serif">FOR SALE</text>
        </g>
      )}
      <rect y="226" width="400" height="34" fill="#4c8a5c" />
      {scene.pool && <ellipse cx="200" cy="238" rx="90" ry="12" fill="#4fc3e8" stroke="#fff" strokeWidth="3" />}
      {scene.palms ? (<><Palm x={52} y={232} s={1.05} /><Palm x={348} y={234} s={.9} flip /><Palm x={378} y={238} s={.7} /></>)
        : (<><Tree x={60} y={228} s={1.2} /><Tree x={345} y={230} s={1} c="#357a4a" /></>)}
    </svg>
  );
}
