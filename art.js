const glyphs={
 home:'M3 10l9-7 9 7v10a1 1 0 0 1-1 1h-5v-8H9v8H4a1 1 0 0 1-1-1Z',
 grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
 book:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
 pen:'M15 5l4 4M4 16 17 3q1-1 2 0l2 2q1 1 0 2L8 20l-5 1z',
 exam:'M6 4H4v17h16V4h-3M8 2h8v5H8zM8 11h8m-8 5h6',
 save:'M5 5q0-2 2-2h10q2 0 2 2v16l-7-5-7 5z',
 search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0m-2 5 6 6',
 settings:'M3 7h4m4 0h10M3 17h10m4 0h4M11 7a2 2 0 1 1-4 0 2 2 0 1 1 4 0M17 17a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
 right:'m9 5 7 7-7 7',next:'M3 12h17m-7-7 7 7-7 7',back:'M21 12H4m7-7-7 7 7 7',
 check:'M4 12l5 5L20 6',close:'M5 5l14 14M19 5 5 19',
 clock:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 7v5l3 2',
 bolt:'M14 2 4 14h7l-1 8 10-12h-7z',
 target:'M21 12a9 9 0 1 1-9-9m5 9a5 5 0 1 1-5-5m0 5 6-6m-1 1V4l3-3v3h3l-3 3z',
 fire:'M12 22a8 8 0 0 1-6-13q0 4 3 4Q7 6 14 2q0 5 4 8a7.6 7.6 0 0 1-6 12z',
 refresh:'M4 10a8 8 0 1 1 1 7M4 4v6h6',
 chart:'M4 20V10m8 10V4m8 16v-7',
 calendar:'M4 5h16v16H4zM4 10h16M8 3v4m8-4v4',
 stack:'M12 3 2 8l10 5 10-5zM2 12l10 5 10-5M2 16l10 5 10-5',
 bulb:'M9 18c0-4-4-4-4-9a7 7 0 1 1 14 0c0 5-4 5-4 9zM10 21h4',
 star:'M12 2Q13 11 22 12 13 13 12 22 11 13 2 12 11 11 12 2Z'
};
function icon(name,size=20,fill=false){
 return `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="${fill?'currentColor':'none'}" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="${glyphs[name]}"/></svg>`;
}
const tone=['#b49aff','#54dcce','#77aaff','#ffad76','#f299c6'];
function artwork(i){
 const repeat=(n,fn)=>Array.from({length:n},(_,j)=>fn(j)).join('');
 const ball=(x,y,r)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="url(#sphere${i})" stroke="none"/>`;
 const arts=[
  `<g transform="rotate(-27 90 55)">${repeat(13,k=>`<ellipse cx="${48+7*k}" cy="55" rx="15" ry="33" opacity="${.32+k*.05}"/>`)}${ball(141,55,22)}</g>`,
  `<path d="M28 61 60 24 95 64 125 20 150 72 95 64 67 96 28 61M125 20 60 24 67 96" opacity=".7"/>${[[28,61,9],[60,24,13],[125,20,8],[150,72,13],[67,96,7],[95,64,23]].map(p=>ball(...p)).join('')}`,
  `<g transform="rotate(-15 90 55)">${repeat(20,k=>`<path d="M5 ${62+k}C60 ${65-k*6} 95 ${200-k*6} 176 ${25+k}" opacity="${.3+k*.03}"/>`)}</g>`,
  repeat(3,k=>`<ellipse cx="90" cy="55" rx="56" ry="20" transform="rotate(${k*60+8} 90 55)"/>`)+ball(90,55,14)+ball(145,62,5)+ball(62,15,5)+ball(54,91,5),
  `<g transform="rotate(-30 90 55)"><rect x="24" y="35" width="132" height="40" rx="4"/>${repeat(15,k=>`<path d="M${34+k*8} 35v${k%3?13:23}"/>`)}</g>`
 ];
 return `<svg class="art" aria-hidden="true" viewBox="0 0 180 110" fill="none" stroke="currentColor" stroke-width="1.35"><defs><radialGradient id="sphere${i}" cx=".28" cy=".25" r=".84"><stop stop-color="#fff"/><stop offset=".33" stop-color="currentColor"/><stop offset="1" stop-color="#100e29"/></radialGradient></defs>${arts[i]}</svg>`;
}
function graph([a,b],duration=2){
 const scale=115/Math.max(a,b,1),Y=x=>155-scale*x;
 return `<svg class="graph" viewBox="0 0 400 200" role="img" aria-label="Скорость меняется линейно от ${a} до ${b} м/с за ${duration} с">
 <g stroke="#6d718a" fill="none"><path d="M52 16V155H375M47 22l5-7 5 7m310 128 8 5-8 5"/><path stroke-dasharray="4 4" d="M52 ${Y(b)}H325V155"/></g>
 <path d="M52 155V${Y(a)}L325 ${Y(b)}V155Z" fill="#9375ff26"/>
 <path d="M52 ${Y(a)}L325 ${Y(b)}" stroke="#af94ff" stroke-width="3"/>
 <g fill="#deddeb" font-size="14" text-anchor="end"><text x="134" y="20">vₓ, м/с</text><text x="390" y="180">t, с</text><text x="331" y="180">${duration}</text><text x="42" y="174">0</text><text x="42" y="${Y(a)+5}">${a}</text><text x="42" y="${Y(b)+5}">${b}</text></g></svg>`;
}
