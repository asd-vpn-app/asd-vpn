// Простые векторные флаги (работают офлайн, обрезаются в круг через CSS)
(function () {
  const h3 = (a, b, c) => ['0 0 3 3',
    `<rect width="3" height="1" fill="${a}"/><rect y="1" width="3" height="1" fill="${b}"/><rect y="2" width="3" height="1" fill="${c}"/>`];
  const v3 = (a, b, c) => ['0 0 3 3',
    `<rect width="1" height="3" fill="${a}"/><rect x="1" width="1" height="3" fill="${b}"/><rect x="2" width="1" height="3" fill="${c}"/>`];

  const star = (cx, cy, r, fill) => {
    const pts = [];
    for (let i = 0; i < 10; i++) {
      const rad = i % 2 ? r * 0.42 : r;
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      pts.push((cx + rad * Math.cos(a)).toFixed(2) + ',' + (cy + rad * Math.sin(a)).toFixed(2));
    }
    return `<polygon points="${pts.join(' ')}" fill="${fill}"/>`;
  };

  const GB = `<rect width="60" height="30" fill="#012169"/>
    <path d="M0,0 60,30M60,0 0,30" stroke="#fff" stroke-width="6"/>
    <path d="M0,0 60,30M60,0 0,30" stroke="#C8102E" stroke-width="2"/>
    <path d="M30,0v30M0,15h60" stroke="#fff" stroke-width="10"/>
    <path d="M30,0v30M0,15h60" stroke="#C8102E" stroke-width="6"/>`;

  let us = '';
  for (let i = 0; i < 13; i++) us += `<rect y="${i * 2}" width="26" height="2" fill="${i % 2 ? '#fff' : '#B22234'}"/>`;
  us += `<rect width="12" height="14" fill="#3C3B6E"/>`;
  for (let y = 0; y < 4; y++) for (let x = 0; x < 3; x++) us += `<circle cx="${2.2 + x * 3.6 + (y % 2) * 1.2}" cy="${2 + y * 3.3}" r=".7" fill="#fff"/>`;

  const FLAGS = {
    ru: h3('#fff', '#0039A6', '#D52B1E'),
    de: h3('#000', '#DD0000', '#FFCE00'),
    nl: h3('#AE1C28', '#fff', '#21468B'),
    fr: v3('#0055A4', '#fff', '#EF4135'),
    pl: ['0 0 2 2', '<rect width="2" height="1" fill="#fff"/><rect y="1" width="2" height="1" fill="#DC143C"/>'],
    fi: ['0 0 18 11', '<rect width="18" height="11" fill="#fff"/><rect x="5" width="3" height="11" fill="#003580"/><rect y="4" width="18" height="3" fill="#003580"/>'],
    se: ['0 0 16 10', '<rect width="16" height="10" fill="#006AA7"/><rect x="5" width="2" height="10" fill="#FECC02"/><rect y="4" width="16" height="2" fill="#FECC02"/>'],
    gb: ['0 0 60 30', GB],
    us: ['0 0 26 26', us],
    jp: ['0 0 30 30', '<rect width="30" height="30" fill="#fff"/><circle cx="15" cy="15" r="8" fill="#BC002D"/>'],
    tr: ['0 0 30 30', '<rect width="30" height="30" fill="#E30A17"/><circle cx="12" cy="15" r="7.2" fill="#fff"/><circle cx="13.8" cy="15" r="5.8" fill="#E30A17"/>' + star(20.6, 15, 2.8, '#fff')],
    sg: ['0 0 30 30', '<rect width="30" height="15" fill="#EF3340"/><rect y="15" width="30" height="15" fill="#fff"/><circle cx="9.5" cy="8" r="5" fill="#fff"/><circle cx="11.6" cy="8" r="4.6" fill="#EF3340"/>' +
      star(15, 5, 1.1, '#fff') + star(17.6, 7, 1.1, '#fff') + star(16.6, 10, 1.1, '#fff') + star(13.4, 10, 1.1, '#fff') + star(12.4, 7, 1.1, '#fff')],
    br: ['0 0 30 30', '<rect width="30" height="30" fill="#009C3B"/><polygon points="15,4 28,15 15,26 2,15" fill="#FFDF00"/><circle cx="15" cy="15" r="6.4" fill="#002776"/><path d="M8.8 13.6c4-1.4 8.6-.8 12.3 1.6" stroke="#fff" stroke-width="1.1" fill="none"/>'],
    au: ['0 0 30 30', `<rect width="30" height="30" fill="#012169"/><svg width="17" height="12" viewBox="0 0 60 30" preserveAspectRatio="none">${GB}</svg>` +
      star(8.5, 22, 2.6, '#fff') + star(23, 7, 1.4, '#fff') + star(26, 14, 1.4, '#fff') + star(22.5, 22, 1.5, '#fff') + star(19.5, 13.5, 1.2, '#fff')],
    ca: ['0 0 30 30', '<rect width="30" height="30" fill="#fff"/><rect width="8" height="30" fill="#D52B1E"/><rect x="22" width="8" height="30" fill="#D52B1E"/>' + star(15, 14.5, 4.5, '#D52B1E') + '<rect x="14.4" y="17" width="1.2" height="5" fill="#D52B1E"/>'],
  };

  const h2 = (a, b) => ['0 0 2 2', `<rect width="2" height="1" fill="${a}"/><rect y="1" width="2" height="1" fill="${b}"/>`];
  const cross = (bg, fg) => ['0 0 30 30', `<rect width="30" height="30" fill="${bg}"/><rect x="12" y="6" width="6" height="18" fill="${fg}"/><rect x="6" y="12" width="18" height="6" fill="${fg}"/>`];
  Object.assign(FLAGS, {
    ee: h3('#0072CE', '#000', '#fff'),
    lt: h3('#FDB913', '#006A44', '#C1272D'),
    lv: h3('#9E3039', '#fff', '#9E3039'),
    am: h3('#D90012', '#0033A0', '#F2A800'),
    at: h3('#ED2939', '#fff', '#ED2939'),
    hu: h3('#CD2A3E', '#fff', '#436F4D'),
    bg: h3('#fff', '#00966E', '#D62612'),
    it: v3('#009246', '#fff', '#CE2B37'),
    ie: v3('#169B62', '#fff', '#FF883E'),
    be: v3('#000', '#FDDA24', '#EF3340'),
    ro: v3('#002B7F', '#FCD116', '#CE1126'),
    md: v3('#0046AE', '#FFD200', '#CC092F'),
    ua: h2('#0057B7', '#FFD700'),
    ch: cross('#DA291C', '#fff'),
    ge: cross('#fff', '#E00'),
    dk: ['0 0 37 28', '<rect width="37" height="28" fill="#C8102E"/><rect x="12" width="4" height="28" fill="#fff"/><rect y="12" width="37" height="4" fill="#fff"/>'],
    no: ['0 0 22 16', '<rect width="22" height="16" fill="#BA0C2F"/><rect x="6" width="4" height="16" fill="#fff"/><rect y="6" width="22" height="4" fill="#fff"/><rect x="7" width="2" height="16" fill="#00205B"/><rect y="7" width="22" height="2" fill="#00205B"/>'],
    es: ['0 0 3 4', '<rect width="3" height="4" fill="#AA151B"/><rect y="1" width="3" height="2" fill="#F1BF00"/>'],
    cz: ['0 0 30 30', '<rect width="30" height="15" fill="#fff"/><rect y="15" width="30" height="15" fill="#D7141A"/><polygon points="0,0 15,15 0,30" fill="#11457E"/>'],
    kz: ['0 0 30 30', '<rect width="30" height="30" fill="#00AFCA"/><circle cx="15" cy="13" r="5" fill="#FEC50C"/><path d="M8 21q7 4 14 0" stroke="#FEC50C" stroke-width="1.4" fill="none"/>'],
    hk: ['0 0 30 30', '<rect width="30" height="30" fill="#DE2910"/>' + star(15, 15, 7, '#fff')],
    cn: ['0 0 30 30', '<rect width="30" height="30" fill="#DE2910"/>' + star(9, 9, 4.5, '#FFDE00') + star(17, 5, 1.4, '#FFDE00') + star(20, 9, 1.4, '#FFDE00') + star(20, 14, 1.4, '#FFDE00') + star(17, 17, 1.4, '#FFDE00')],
    ae: ['0 0 30 30', '<rect width="30" height="10" fill="#00732F"/><rect y="10" width="30" height="10" fill="#fff"/><rect y="20" width="30" height="10" fill="#000"/><rect width="8" height="30" fill="#FF0000"/>'],
    in: ['0 0 30 30', '<rect width="30" height="10" fill="#FF9933"/><rect y="10" width="30" height="10" fill="#fff"/><rect y="20" width="30" height="10" fill="#138808"/><circle cx="15" cy="15" r="3.4" fill="none" stroke="#000080" stroke-width=".9"/>'],
    il: ['0 0 30 30', '<rect width="30" height="30" fill="#fff"/><rect y="5" width="30" height="3" fill="#0038b8"/><rect y="22" width="30" height="3" fill="#0038b8"/><polygon points="15,10 19.3,17.5 10.7,17.5" fill="none" stroke="#0038b8" stroke-width="1"/><polygon points="15,20 19.3,12.5 10.7,12.5" fill="none" stroke="#0038b8" stroke-width="1"/>'],
    kr: ['0 0 30 30', '<rect width="30" height="30" fill="#fff"/><circle cx="15" cy="15" r="6" fill="#0047A0"/><path d="M9 15a6 6 0 0 1 12 0a3 3 0 0 1-6 0a3 3 0 0 0-6 0" fill="#CD2E3A"/>'],
  });
  window.hasFlag = cc => !!FLAGS[cc];

  window.flagSVG = function (cc) {
    const f = FLAGS[cc] || ['0 0 1 1', '<rect width="1" height="1" fill="#555"/>'];
    return `<svg viewBox="${f[0]}" preserveAspectRatio="xMidYMid slice">${f[1]}</svg>`;
  };
})();
