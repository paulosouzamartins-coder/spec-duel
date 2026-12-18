/* renderizador de carta (DOM) - estilo "full art" (moldura em SVG sobre a arte) - usa SPEC (dados_cartas.js) e cartas.css */
(function (root) {
'use strict';
const { SCHOOLS, fill } = root.SPEC;
const EXTS = ['png', 'jpg', 'jpeg'];
const artCache = {}; // chave -> url | null
let UID = 0;

function textColorFor(hex) {
  const n = parseInt(hex.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255;
  return (0.299 * r + 0.587 * g + 0.114 * b) > 150 ? '#111' : '#fff';
}
function mix(hex, to, t) { // mistura hex com branco(255)/preto(0)
  const n = parseInt(hex.slice(1), 16), c = [n >> 16, (n >> 8) & 255, n & 255].map(v => Math.round(v + (to - v) * t));
  return '#' + c.map(v => v.toString(16).padStart(2, '0')).join('');
}
function el(tag, cls, text) { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; }
function esc(s) { return String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])); }

/* ---------- glifos (caixa -12..12, desenhados com fill+stroke da cor atual) ---------- */
const EO = ' fill-rule="evenodd"';
const GLYPH = {
  Fire: '<path d="M0,-11 C3,-6 8,-3 8,3 C8,8 4,11 0,11 C-4,11 -8,8 -8,3 C-8,-1 -5,-3 -4,-7 C-2,-5 -1,-3 0,-11Z"/>',
  Water: '<path d="M0,-11 C4,-5 8,-1 8,4 C8,8.5 4.5,11 0,11 C-4.5,11 -8,8.5 -8,4 C-8,-1 -4,-5 0,-11Z"/>',
  Air: '<path d="M-7,6 C-11,6 -11,0 -7,-1 C-6,-6 1,-8 4,-4 C9,-5 11,2 8,6Z"/><path d="M-9,10 H6" fill="none" stroke-width="2"/>',
  Earth: '<path d="M-11,9 L-4,-4 L0,3 L5,-8 L11,9Z"/>',
  Death: '<path' + EO + ' d="M0,-10 C6,-10 9,-6 9,-1 C9,3 7,4 6,5 V9 H-6 V5 C-7,4 -9,3 -9,-1 C-9,-6 -6,-10 0,-10Z M-6.5,-1 a2.5,2.5 0 1,0 5,0 a2.5,2.5 0 1,0 -5,0Z M1.5,-1 a2.5,2.5 0 1,0 5,0 a2.5,2.5 0 1,0 -5,0Z"/>',
  Holy: '<circle r="4.5"/><path d="M0,-11V-7 M0,11V7 M-11,0H-7 M11,0H7 M-8,-8 L-5,-5 M8,8 L5,5 M-8,8 L-5,5 M8,-8 L5,-5" fill="none" stroke-width="2"/>',
  Mechanical: '<circle r="6.5"/><path d="M0,-11V11 M-11,0H11 M-7.8,-7.8 L7.8,7.8 M-7.8,7.8 L7.8,-7.8" fill="none" stroke-width="3.4"/><circle r="2.6" fill="rgba(0,0,0,.65)" stroke="none"/>',
  Illusion: '<path d="M-11,0 C-6,-8 6,-8 11,0 C6,8 -6,8 -11,0Z" fill="none" stroke-width="1.6"/><circle r="3.6"/>',
  Control: '<path d="M0,0 m0,-1.2 a1.2,1.2 0 1,1 -1.2,1.2 a2.6,2.6 0 1,1 2.6,2.6 a4.6,4.6 0 1,1 -4.6,-4.6 a6.8,6.8 0 1,1 6.8,6.8 a9,9 0 1,1 -9,-9" fill="none" stroke-width="1.8"/>',
  Chaos: '<path d="M0,-11 L2,-3 L10,-6 L4,0 L10,6 L2,3 L0,11 L-2,3 L-10,6 L-4,0 L-10,-6 L-2,-3Z"/>',
  Demonic: '<circle r="10" fill="none" stroke-width="1.6"/><path d="M0,-9 L5.3,7.3 L-8.6,-2.8 L8.6,-2.8 L-5.3,7.3Z" fill="none" stroke-width="1.5"/>',
  Sorcery: '<path d="M0,-11 Q1,-1 11,0 Q1,1 0,11 Q-1,1 -11,0 Q-1,-1 0,-11Z"/>',
  Beast: '<circle cx="-7" cy="-2" r="2.6"/><circle cx="-2.6" cy="-7" r="2.6"/><circle cx="2.6" cy="-7" r="2.6"/><circle cx="7" cy="-2" r="2.6"/><path d="M0,0 C5,0 8,5 6,8 C4,10.5 1.5,8.5 0,8.5 C-1.5,8.5 -4,10.5 -6,8 C-8,5 -5,0 0,0Z"/>',
  Goblin: '<path d="M0,-11 L3,2 L1.5,2 V5 H4 V7 H-4 V5 H-1.5 V2 L-3,2Z"/><path d="M-1.2,7 H1.2 V11 H-1.2Z"/>',
  Forest: '<path d="M0,-11 L7,-1 H3.5 L8,6 H1.5 V11 H-1.5 V6 H-8 L-3.5,-1 H-7Z"/>',
  Time: '<path d="M-7,-10 H7 M-7,10 H7 M-6,-10 C-6,-2 0,-1 0,0 C0,1 -6,2 -6,10 M6,-10 C6,-2 0,-1 0,0 C0,1 6,2 6,10" fill="none" stroke-width="2"/><path d="M-3,8 H3 L0,3Z"/>',
  Spirit: '<circle cx="0" cy="-6" r="4.5" fill="none" stroke-width="2"/><path d="M0,-1.5V11 M-6,3H6" fill="none" stroke-width="2.2"/>',
  Vampiric: '<path d="M-9,-8 H9 C9,0 5,4 3,11 C2,5 1.5,3 0,3 C-1.5,3 -2,5 -3,11 C-5,4 -9,0 -9,-8Z"/>',
  Cult: '<path d="M0,-11 L11,9 H-11Z" fill="none" stroke-width="1.6"/><path d="M-5,3 C-2,-1 2,-1 5,3 C2,6 -2,6 -5,3Z"/><circle cy="3" r="1.5" fill="rgba(0,0,0,.6)" stroke="none"/>',
  Golem: '<path d="M0,-11 L9.5,-5.5 V5.5 L0,11 L-9.5,5.5 V-5.5Z" fill="none" stroke-width="1.6"/><path d="M0,0 V11 M0,0 L-9.5,-5.5 M0,0 L9.5,-5.5" fill="none" stroke-width="1.4"/>',
  Other: '<path d="M-8,-3 L-4,-9 H4 L8,-3 L0,10Z" fill="none" stroke-width="1.6"/><path d="M-8,-3 H8" fill="none" stroke-width="1.4"/>'
};
const KIND = {
  creature: '<path d="M-8,8 L7,-7 M-6,2 L-2,6 M7,-7 L10,-10" fill="none" stroke-width="2.4"/><path d="M5,-10 L10,-10 L10,-5Z"/>',
  spell: GLYPH.Sorcery,
  ability: '<path d="M2,-11 L-6,1 H0 L-2,11 L6,-2 H0Z"/>'
};
const HEART = '<path d="M0,9 C-12,0 -8,-9 0,-4 C8,-9 12,0 0,9Z"/>';
function gl(inner, x, y, s, col, op) {
  return '<g transform="translate(' + x + ',' + y + ') scale(' + s + ')" fill="' + col + '" stroke="' + col + '" stroke-width="1" stroke-linejoin="round" stroke-linecap="round"' + (op ? ' opacity="' + op + '"' : '') + '>' + inner + '</g>';
}
function gem(x, y, u) {
  return '<g><circle cx="' + (x - 26) + '" cy="' + y + '" r="4.5" fill="url(#' + u + 'gm)" stroke="#2b2733" stroke-width="1.2"/><circle cx="' + (x + 26) + '" cy="' + y + '" r="4.5" fill="url(#' + u + 'gm)" stroke="#2b2733" stroke-width="1.2"/>' +
    '<circle cx="' + x + '" cy="' + y + '" r="11" fill="url(#' + u + 'gm)" stroke="url(#' + u + 'rim)" stroke-width="3"/><ellipse cx="' + (x - 3) + '" cy="' + (y - 4) + '" rx="4" ry="2.6" fill="#fff" opacity=".45"/></g>';
}

function frameSVG(k, color) {
  const u = 'u' + (++UID) + '_';
  const light = mix(color, 255, .55), mid = color, dark = mix(color, 0, .55);
  const isC = k.kind === 'creature';
  const kindG = KIND[k.kind] || KIND.spell;
  const sg = GLYPH[k.school] || GLYPH.Other;
  const lc = k.lc;
  let s = '<svg class="frame" viewBox="0 0 630 880" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">';
  s += '<defs>' +
    '<linearGradient id="' + u + 'mt" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3b3844"/><stop offset=".55" stop-color="#201f27"/><stop offset="1" stop-color="#121116"/></linearGradient>' +
    '<linearGradient id="' + u + 'rim" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#b9b5c6"/><stop offset=".5" stop-color="#5d5969"/><stop offset="1" stop-color="#9c98ab"/></linearGradient>' +
    '<linearGradient id="' + u + 'bn" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4d386e"/><stop offset="1" stop-color="#2a1c44"/></linearGradient>' +
    '<radialGradient id="' + u + 'gm" cx=".4" cy=".35" r=".7"><stop offset="0" stop-color="#d9bcff"/><stop offset=".55" stop-color="#8a55d6"/><stop offset="1" stop-color="#40206e"/></radialGradient>' +
    '<radialGradient id="' + u + 'or" cx=".38" cy=".32" r=".8"><stop offset="0" stop-color="' + light + '"/><stop offset=".55" stop-color="' + mid + '"/><stop offset="1" stop-color="' + dark + '"/></radialGradient>' +
    '<radialGradient id="' + u + 'lf" cx=".4" cy=".3" r=".85"><stop offset="0" stop-color="#6b1a22"/><stop offset=".55" stop-color="#3a0b10"/><stop offset="1" stop-color="#1a0407"/></radialGradient>' +
    '<radialGradient id="' + u + 'at" cx=".4" cy=".3" r=".85"><stop offset="0" stop-color="#c9ced8"/><stop offset=".5" stop-color="#6c7480"/><stop offset="1" stop-color="#2d3239"/></radialGradient>' +
    '<pattern id="' + u + 'sc" width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(28)"><path d="M0,3 H9 M4,9 H14" stroke="#fff" stroke-opacity=".05" stroke-width="1"/></pattern>' +
    '</defs>';
  // sombra suave no topo para legibilidade
  // cabecalho de metal (borda inferior com entalhe central)
  const hd = 'M0,0 H630 V66 H390 Q372,66 366,77 Q315,98 264,77 Q258,66 240,66 H0Z';
  s += '<path d="' + hd + '" fill="url(#' + u + 'mt)" fill-opacity=".97"/><path d="' + hd + '" fill="url(#' + u + 'sc)"/>';
  s += '<path d="M0,66 H240 Q258,66 264,77 Q315,98 366,77 Q372,66 390,66 H630" fill="none" stroke="url(#' + u + 'rim)" stroke-width="3.5"/>';
  s += '<path d="M0,58 H236 Q254,58 261,68 Q315,90 369,68 Q376,58 394,58 H630" fill="none" stroke="#000" stroke-opacity=".35" stroke-width="1.5"/>';
  s += gem(315, 79, u);
  // faixa de tecido (custo)
  s += '<rect x="8" y="58" width="118" height="13" rx="6" fill="url(#' + u + 'rim)" stroke="#1b1a20" stroke-width="1.5"/>';
  const bn = 'M22,70 H108 V418 L65,386 L22,418Z';
  s += '<path d="' + bn + '" fill="url(#' + u + 'bn)" fill-opacity=".9" stroke="#8f7cb5" stroke-opacity=".7" stroke-width="2.5"/>';
  s += '<path d="M31,76 H99 V403 L65,378 L31,403Z" fill="none" stroke="#b9a6dd" stroke-opacity=".35" stroke-width="1.2" stroke-dasharray="6 5"/>';
  s += gl(sg, 65, 124, 2.5, light, .42);
  s += '<circle cx="65" cy="226" r="35" fill="url(#' + u + 'or)" stroke="url(#' + u + 'rim)" stroke-width="4.5"/>';
  s += '<ellipse cx="55" cy="208" rx="16" ry="8" fill="#fff" opacity=".22"/>';
  s += '<text class="num" x="65" y="241" text-anchor="middle" font-size="44">' + esc(k.cost) + '</text>';
  if (lc) {
    s += gl(HEART, 65, 322, 3.1, '#c0283a', 1) + gl(HEART, 65, 322, 3.1, 'none', 1);
    s += '<text class="num" x="65" y="334" text-anchor="middle" font-size="36">' + esc(lc) + '</text>';
  }
  // losango (tipo de carta)
  s += '<path d="M578,22 L626,70 L578,118 L530,70Z" fill="#1a1920" stroke="url(#' + u + 'rim)" stroke-width="4.5"/>';
  s += '<path d="M578,34 L614,70 L578,106 L542,70Z" fill="' + dark + '" fill-opacity=".55" stroke="' + light + '" stroke-opacity=".8" stroke-width="2"/>';
  s += gl(kindG, 578, 70, 1.9, light, 1);
  // painel de texto translucido
  const pn = 'M70,563 Q70,548 85,548 H262 Q276,548 284,540 Q315,526 346,540 Q354,548 368,548 H545 Q560,548 560,563 H590 V836 Q590,850 575,850 H85 Q70,850 70,836Z';
  const pn2 = 'M70,563 Q70,548 85,548 H262 Q276,548 284,540 Q315,526 346,540 Q354,548 368,548 H575 Q590,548 590,563 V836 Q590,850 575,850 H85 Q70,850 70,836Z';
  s += '<path d="' + pn2 + '" fill="#07070b" fill-opacity=".76" stroke="url(#' + u + 'rim)" stroke-width="5"/>';
  s += '<path d="M80,566 Q80,558 88,558 H262 Q278,558 286,550 Q315,538 344,550 Q352,558 368,558 H572 Q580,558 580,566 V834 Q580,840 572,840 H88 Q80,840 80,834Z" fill="none" stroke="#fff" stroke-opacity=".16" stroke-width="1.6"/>';
  s += gem(315, 537, u);
  // emblemas de vida / ataque
  if (isC) {
    // ataque (espada) a esquerda, vida (gota) a direita
    s += '<circle cx="62" cy="802" r="43" fill="url(#' + u + 'at)" stroke="url(#' + u + 'rim)" stroke-width="6"/><ellipse cx="50" cy="778" rx="22" ry="9" fill="#fff" opacity=".22"/>';
    s += gl(KIND.creature, 62, 802, 3.5, '#fff', .55);
    s += '<text class="num big" x="62" y="822" text-anchor="middle" font-size="58">' + esc(k.atk) + '</text>';
    s += '<circle cx="568" cy="802" r="43" fill="url(#' + u + 'lf)" stroke="url(#' + u + 'rim)" stroke-width="6"/><ellipse cx="556" cy="778" rx="22" ry="9" fill="#fff" opacity=".18"/>';
    s += gl(GLYPH.Water, 568, 802, 3.1, '#ff3b3b', .6);
    s += '<text class="num big" x="568" y="822" text-anchor="middle" font-size="58">' + esc(k.life) + '</text>';
  }
  return s + '</svg>';
}

// posicao/zoom da arte (arte_posicoes.js -> window.ARTPOS = { Id: { x, y, z, f } }); x,y em fração da carta, z = zoom, f = espelhar
function applyArtPos(img, key) {
  const p = (root.ARTPOS || {})[key];
  img.style.transform = p ? 'translate(' + ((p.x || 0) * 100) + '%,' + ((p.y || 0) * 100) + '%) scale(' + (p.f ? -(p.z || 1) : (p.z || 1)) + ',' + (p.z || 1) + ')' : '';
}
// tenta imagens/Chave.png|jpg|jpeg e depois imagens/ChaveBig.*
function loadArt(artEl, key, onFound) {
  if (key in artCache) {
    if (artCache[key]) { const i = new Image(); i.alt = ''; i.src = artCache[key]; applyArtPos(i, key); artEl.appendChild(i); onFound && onFound(true); }
    else { artEl.classList.add('missing'); onFound && onFound(false); }
    return;
  }
  const cands = [];
  [key, key + 'Big'].forEach(k => EXTS.forEach(e => cands.push('imagens/' + k + '.' + e)));
  const img = new Image(); let i = 0; img.alt = '';
  img.onerror = () => { i++; if (i < cands.length) img.src = cands[i]; else { artCache[key] = null; artEl.classList.add('missing'); img.remove(); onFound && onFound(false); } };
  img.onload = () => { artCache[key] = img.src; applyArtPos(img, key); onFound && onFound(true); };
  img.src = cands[0];
  artEl.appendChild(img);
}

function rich(p, str) { str.split('§').forEach((t, i) => { if (!t) return; if (i % 2) p.appendChild(el('span', 'dv', t)); else p.appendChild(document.createTextNode(t)); }); }
function buildCard(k, ctx) {
  const color = (SCHOOLS[k.school] || {}).color || '#555';
  const card = el('div', 'card' + (k.kind === 'creature' ? ' kcr' : ' ksp'));
  card.style.setProperty('--c', color); card.style.setProperty('--cl', mix(color, 255, .55)); card.style.setProperty('--cd', mix(color, 0, .6));
  const art = el('div', 'art'); art.appendChild(el('div', 'ph', k.id)); loadArt(art, k.id); card.appendChild(art);
  card.insertAdjacentHTML('beforeend', frameSVG(k, color));
  card.appendChild(el('div', 'name', k.name));
  const tp = el('div', 'tpanel');
  tp.appendChild(el('div', 'typel', k.type + (k.lc ? ' · paga ' + k.lc + ' vida' : '')));
  const tb = el('div', 'textbox');
  fill(k, ctx).split('\n').forEach(par => {
    if (!par) return;
    const p = el('p'); const m = par.match(/^Habilidade ativada \(custo (\d+)\):\s*(.*)$/);
    if (m) { p.className = 'act'; p.appendChild(el('b', null, m[1])); p.appendChild(el('i', 'orb')); p.appendChild(document.createTextNode(': ')); rich(p, m[2]); }
    else if (par[0] === '~') { p.className = 'fm'; rich(p, par.slice(1)); }
    else rich(p, par);
    tb.appendChild(p);
  });
  tp.appendChild(tb); card.appendChild(tp);
  return card;
}

function fitText(scope) {
  (scope || document).querySelectorAll('.textbox').forEach(tb => {
    let fs = 6.7; tb.style.fontSize = fs + 'pt';
    while (tb.scrollHeight > tb.clientHeight + 0.5 && fs > 4.0) { fs -= 0.15; tb.style.fontSize = fs + 'pt'; }
  });
  (scope || document).querySelectorAll('.card > .name').forEach(n => {
    let fs = 8.4; n.style.fontSize = fs + 'pt';
    while (n.scrollWidth > n.clientWidth + 0.5 && fs > 4.5) { fs -= 0.2; n.style.fontSize = fs + 'pt'; }
  });
}

root.CARDUI = { buildCard, fitText, loadArt, applyArtPos, el, textColorFor, artCache };
})(window);
