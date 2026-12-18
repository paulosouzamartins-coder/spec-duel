/* Spectromancer ÷3 - motor de regras + IA simples.
   Estado do jogo = JSON puro (clonável). Depende de dados_cartas.js. */
(function (root) {
'use strict';
const SPEC = (typeof module !== 'undefined' && module.exports) ? require('./dados_cartas.js') : root.SPEC;
const { BY_ID, CLASSES, ELEMENTS, CARDS } = SPEC;
const SL = 6;

/* ---------------------------- utilidades ---------------------------- */
const K = c => BY_ID[c.id];
const r3 = x => Math.max(1, Math.round(x / 3));
function rand(G) { let a = G.rs = (G.rs + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }
const ri = (G, a, b) => a + Math.floor(rand(G) * (b - a + 1));
const pick = (G, arr) => arr.length ? arr[Math.floor(rand(G) * arr.length)] : null;
function log(G, m) { G.log.push(m); if (G.log.length > 5000) G.log.shift(); }
const cs = (G, pi) => G.P[pi].slots.filter(Boolean);
const has = (G, pi, id) => G.P[pi].slots.some(c => c && c.id === id);
const count = (G, pi, id) => G.P[pi].slots.filter(c => c && c.id === id).length;
const neigh = (G, c) => { const s = G.P[c.owner].slots; return [s[c.slot - 1], s[c.slot + 1]].filter(Boolean); };
const opposing = (G, c) => G.P[1 - c.owner].slots[c.slot] || null;
const emptySlots = (G, pi) => { const o = []; G.P[pi].slots.forEach((c, i) => { if (!c) o.push(i); }); return o; };
const allCs = G => cs(G, 0).concat(cs(G, 1));
const pname = (G, pi) => G.P[pi].name;

/* ---------------------------- criação ---------------------------- */
function chunkPick(G, ids, size) {
  const sorted = ids.slice().sort((a, b) => BY_ID[a].cost - BY_ID[b].cost);
  const out = [];
  for (let i = 0; i < sorted.length; i += size) out.push(pick(G, sorted.slice(i, i + size)));
  return out;
}
function buildHand(G, cls) {
  const cl = CLASSES.find(c => c.id === cls);
  let ids = [];
  if (G.cfg.selection === 'all') {
    ELEMENTS.forEach(s => CARDS.filter(c => c.school === s).forEach(c => ids.push(c.id)));
    ids = ids.concat(cl.cards);
  } else {
    ELEMENTS.forEach(s => { ids = ids.concat(chunkPick(G, CARDS.filter(c => c.school === s).map(c => c.id), 3)); });
    ids = ids.concat(chunkPick(G, cl.cards, 2));
  }
  // habilidades das bestas escolhidas
  CARDS.filter(c => c.kind === 'ability' && ids.includes(c.beast)).forEach(c => ids.push(c.id));
  return ids;
}
function mkCr(G, pi, id, slot) {
  const k = BY_ID[id];
  return { uid: G.nid++, id, owner: pi, slot, hp: k.life, max: k.life, a: typeof k.atk === 'number' ? k.atk : 0, tok: 0, tmp: 0, tmp2: 0, tu: 0,
           fresh: true, skip: false, direct: false, attacked: false, dead: false };
}
function newGame(cfg) {
  cfg = Object.assign({ life: 20, startPower: 0, compensate: 0, baseGrowth: 1, selection: 'random', seed: (Math.random() * 2 ** 31) | 0, abilityFree: false, first: 0,
                        classes: ['Death', 'Holy'], names: ['Jogador 1', 'Jogador 2'], humans: [true, false] }, cfg);
  const G = { cfg, rs: cfg.seed | 0, nid: 1, turn: cfg.first, n: 1, winner: null, log: [], fx: [], fxOn: !!cfg.fx, P: [] };
  for (let i = 0; i < 2; i++) {
    const cl = CLASSES.find(c => c.id === cfg.classes[i]);
    const pow = {}; ELEMENTS.forEach(e => pow[e] = cfg.startPower); pow[cl.power] = cfg.startPower;
    G.P.push({ i, name: cfg.names[i], cls: cl.id, hp: cfg.life, maxHp: cfg.life, pow, hand: buildHand(G, cl.id),
               slots: Array(SL).fill(null), skip: false, left: 1, xs: 0, xc: 0, gt: 0, rs: 0, appr: false, played: 0 });
  }
  if (cfg.startDist) for (const P of G.P) {   // distribuicao inicial: especial 2; basicos 3..6 somando 19 (1o jogador) ou 18 (2o)
    const firstP = P.i === cfg.first, sp = CLASSES.find(c => c.id === P.cls).power;
    const el = {}; ELEMENTS.forEach(e => el[e] = 3); let extra = (firstP ? 19 : 18) - 12;
    while (extra > 0) { const ok = ELEMENTS.filter(e => el[e] < 6); const e = ok[Math.floor(rand(G) * ok.length)]; el[e]++; extra--; }
    ELEMENTS.forEach(e => P.pow[e] = el[e]); P.pow[sp] = 2;
  }
  if (cfg.compensate && !cfg.startDist) { const sec = G.P[1 - cfg.first]; for (const k in sec.pow) sec.pow[k] += cfg.compensate; }
  for (let i = 0; i < 2; i++) if (G.P[i].cls === 'Golem') { const g = mkCr(G, i, 'Golem', 2); g.fresh = false; G.P[i].slots[2] = g; }
  log(G, 'Partida iniciada. Começa ' + G.P[G.turn].name + '.');
  startTurn(G);
  return G;
}
function cloneG(G) { const l = G.log, f = G.fx; G.log = []; G.fx = []; const c = JSON.parse(JSON.stringify(G)); G.log = l; G.fx = f; c.fxOn = false; return c; }

/* ---------------------------- atributos ---------------------------- */
function baseAtk(G, c) {
  const k = K(c);
  if (k.elem) return Math.ceil((G.P[c.owner].pow[k.power] || 0) / 3);
  if (c.id === 'GolemInstructor') return Math.ceil(cs(G, c.owner).length / 3);
  if (c.id === 'Golem') return r3(3 + G.P[c.owner].gt + 2 * count(G, c.owner, 'GolemInstructor') + (c.tu || 0));
  if (c.id === 'MagicRabbit') return G.P[c.owner].rs || 0;   // 1 de ataque por marca de crescimento
  if (k.oa != null) return r3(k.oa + c.tok);
  return c.a;
}
function getAtk(G, c) {
  const k = K(c); const a = baseAtk(G, c); let b = c.tmp + c.tmp2;
  if (!k.wall) {
    for (const n of neigh(G, c)) if (n.id === 'OrcChieftain') b += 1;
    for (const m of cs(G, c.owner)) if (m.id === 'MinotaurCommander' && m !== c && a >= 2) b += 1;
  }
  if (c.id === 'GoblinHero') b += neigh(G, c).length;
  return Math.max(0, a + b);
}
const GROW = { PriestofFire: { Fire: 1 }, MerfolkElder: { Air: 1 }, ElfHermit: { Earth: 2 }, DwarvenCraftsman: { Mechanical: 1 },
  FireElemental: { Fire: 1 }, WaterElemental: { Water: 1 }, AirElemental: { Air: 1 }, EarthElemental: { Earth: 1 },
  DemonQuartermaster: { Demonic: 1 }, Hypnotist: { Illusion: 1 }, MindMaster: { '*': 1 }, BlindProphet: { Fire: 1, Water: 1, Air: 1, Earth: 1, Worship: -1 } };
function growth(G, pi, key) {
  let g = G.cfg.baseGrowth;
  for (const c of cs(G, pi)) { const t = GROW[c.id]; if (t) g += (t[key] || 0) + (t['*'] || 0); }
  for (const c of cs(G, 1 - pi)) if (c.id === 'AstralGuard') g -= 1;
  return Math.max(0, g);
}
function costOf(G, pi, id) {
  const k = BY_ID[id]; let c = k.cost; const o = 1 - pi; const isSp = k.kind !== 'creature';
  if (isSp) c += count(G, o, 'GoblinShaman');
  c += count(G, o, 'DampingTower');
  if (isSp) c -= count(G, pi, 'Timeweaver');
  return Math.max(0, c);
}

/* ---------------------------- dano / cura ---------------------------- */
function checkWin(G) {
  if (G.winner != null) return;
  const a = G.P[0].hp <= 0, b = G.P[1].hp <= 0;
  if (a && b) G.winner = G.turn; else if (a) G.winner = 1; else if (b) G.winner = 0;
  if (G.winner != null) log(G, '*** ' + G.P[G.winner].name + ' venceu! ***');
}
function sd(G, pi, amt) { // amplificadores de dano de feitiço
  if (amt <= 0) return amt; const P = G.P[pi]; let a = amt;
  if (has(G, pi, 'FaerieApprentice')) a += 1;   // 1 feitiço = 1 efeito: todo dano dele recebe +1
  if (has(G, pi, 'Dragon')) a += Math.max(1, Math.floor(a / 2));
  return a;
}
function hitC(G, t, amt, src) {
  if (!t || t.dead || G.winner != null || amt <= 0) return 0;
  if (src.kind === 'spell' && t.id === 'CursedUnicorn') { const b = opposing(G, t); if (b) t = b; }
  if (t.id !== 'Reaver') { const rv = G.P[t.owner].slots.find(x => x && x.id === 'Reaver'); if (rv) t = rv; }
  const k = K(t); let d = amt;
  if (src.kind !== 'attack' && (t.id === 'IceGolem' || t.id === 'SteelGolem' || t.id === 'Golem')) return 0;
  if (t.id === 'Initiate' && has(G, t.owner, 'VampireElder')) return 0;
  if (t.id === 'GuardianStatue' && !t.attacked) return 0;
  if (t.id === 'PhantomWarrior') d = 1;
  if (t.id === 'GiantTurtle') d = Math.max(0, d - k.p.r);
  if (d > 1 && neigh(G, t).some(n => n.id === 'HolyGuard')) d -= 1;
  const op = opposing(G, t); if (op && op.id === 'Justicar') d *= 2;
  if (src.kind === 'spell' && src.owner !== t.owner) {
    if (t.id === 'Fanatic') d *= 2;
    if (has(G, t.owner, 'TreefolkProtector')) d = Math.max(0, d - 1);
  }
  if (d <= 0) return 0;
  const before = t.hp; t.hp -= d; const lost = Math.min(d, before);
  if (G.fxOn) G.fx.push({ k: 'c', p: t.owner, s: t.slot, d });
  log(G, '  ' + k.name + ' (' + pname(G, t.owner) + ') sofre ' + d + ' (' + Math.max(0, t.hp) + '/' + t.max + ')');
  if (t.id === 'AngryAngryBear') t.tok += 1;
  if (t.id === 'WallofReflection') hitP(G, 1 - t.owner, lost, { kind: 'passive', owner: t.owner, cr: t });
  if (t.hp <= 0) kill(G, t, {});
  return d;
}
function hitP(G, pi, amt, src) {
  if (G.winner != null || amt <= 0) return 0;
  const P = G.P[pi]; let d = amt;
  const el = P.slots.find(x => x && x.id === 'WhiteElephant');
  if (el && !(src.cr && src.cr === el)) return hitC(G, el, d, src);
  const jr = G.P[1 - pi].slots.find(x => x && x.id === 'Justicar');
  if (jr && !P.slots[jr.slot]) d += 1;
  if (has(G, pi, 'IceGuard')) d = Math.ceil(d / 2);
  if (src.kind === 'spell' && src.owner !== pi && has(G, pi, 'TreefolkProtector')) d = Math.max(0, d - 1);
  if (d <= 0) return 0;
  P.hp -= d; if (G.fxOn) G.fx.push({ k: 'p', p: pi, d }); log(G, '  ' + P.name + ' sofre ' + d + ' (vida ' + Math.max(0, P.hp) + ')');
  for (const c of cs(G, 1 - pi)) if (c.id === 'VampireMystic') c.tmp += 1;
  for (const c of cs(G, pi)) if (c.id === 'Chastiser') c.tmp2 += 1;
  if (src.cr && src.kind === 'attack') {
    if (src.cr.id === 'GoblinSaboteur') loseCheapest(G, pi);
    if (src.cr.id === 'MasterLich') G.P[src.cr.owner].pow.Death += 2;
  }
  checkWin(G);
  return d;
}
function loseCheapest(G, pi) {
  const P = G.P[pi]; const keys = {};
  P.hand.forEach(id => { const k = BY_ID[id]; if (k.kind !== 'ability') (keys[k.power] = keys[k.power] || []).push(id); });
  const ks = Object.keys(keys); if (!ks.length) return;
  const key = pick(G, ks); const ids = keys[key].sort((a, b) => BY_ID[a].cost - BY_ID[b].cost);
  P.hand.splice(P.hand.indexOf(ids[0]), 1); log(G, '  ' + P.name + ' perde a carta ' + BY_ID[ids[0]].name);
}
const healC = (G, c, a) => { if (c && !c.dead) { const b = c.hp; c.hp = Math.min(c.max, c.hp + a); if (G.fxOn && c.hp > b) G.fx.push({ k: 'c', p: c.owner, s: c.slot, d: b - c.hp, heal: 1 }); } };
const healP = (G, pi, a) => { const P = G.P[pi], b = P.hp; P.hp = Math.min(P.maxHp, P.hp + a); if (G.fxOn && P.hp > b) G.fx.push({ k: 'p', p: pi, d: b - P.hp, heal: 1 }); };
const drain = (G, pi, n) => { const P = G.P[pi]; for (const k in P.pow) P.pow[k] = Math.max(0, P.pow[k] - n); };
const spC = (G, pi, t, a) => hitC(G, t, sd(G, pi, a), { kind: 'spell', owner: pi });
const spP = (G, pi, a) => hitP(G, 1 - pi, sd(G, pi, a), { kind: 'spell', owner: pi });
const abC = (G, c, t, a) => hitC(G, t, a, { kind: 'ability', owner: c.owner, cr: c });
const abP = (G, c, a) => hitP(G, 1 - c.owner, a, { kind: 'ability', owner: c.owner, cr: c });
const eachE = (G, pi, f) => cs(G, 1 - pi).slice().forEach(e => { if (!e.dead) f(e); });
const eachO = (G, pi, f) => cs(G, pi).slice().forEach(e => { if (!e.dead) f(e); });
const eachAll = (G, f) => allCs(G).slice().forEach(e => { if (!e.dead) f(e); });

function kill(G, c, info) {
  if (c.dead) return; c.dead = true; const P = G.P[c.owner]; const slot = c.slot, owner = c.owner;
  if (P.slots[slot] === c) P.slots[slot] = null;
  log(G, '  ✝ ' + K(c).name + ' (' + P.name + ') morre');
  const b = B[c.id];
  if (c.id === 'Phoenix' && !info.destroyed && P.pow.Fire >= 10) { summon(G, owner, 'Phoenix', slot, { noHook: 1, noReact: 1 }); log(G, '  🔥 ' + K(c).name + ' renasce!'); }
  else if (c.id === 'Golem') {
    const es = emptySlots(G, owner).filter(s => s !== slot);
    if (es.length) { const ns = pick(G, es); const g = mkCr(G, owner, 'Golem', ns); g.fresh = false; P.slots[ns] = g; log(G, '  ' + BY_ID.Golem.name + ' renasce'); hitP(G, owner, 3, { kind: 'passive', owner }); }
  } else if (b && b.death) b.death(G, c, info, slot);
  for (const x of allCs(G)) {
    if (x.dead) continue;
    if (x.id === 'KeeperofDeath' && x.owner !== owner) G.P[x.owner].pow.Death += 1;
    else if (x.id === 'Ghoul' && x.owner !== owner) x.tok += 1;
    else if (x.id === 'GoblinLooter') { const ks = Object.keys(G.P[x.owner].pow); G.P[x.owner].pow[pick(G, ks)] += 1; }
    else if (x.id === 'HolyAvenger' && x.owner === owner && Math.abs(x.slot - slot) === 1) x.tok += 2;
  }
}
const destroy = (G, c) => kill(G, c, { destroyed: true });

function summon(G, pi, id, slot, opts) {
  opts = opts || {}; const P = G.P[pi]; if (P.slots[slot]) return null;
  const c = mkCr(G, pi, id, slot); P.slots[slot] = c;
  if (id === 'MagicRabbit') { const n = P.rs || 0; c.max += n; c.hp += n; c.tok = n; c.rt = -1; }   // volta com as marcas já acumuladas
  const b = B[id];
  if (!opts.noHook && b && b.summon) b.summon(G, c);
  if (!opts.noReact && !c.dead) {
    for (const r of cs(G, 1 - pi)) if (r.id === 'DwarvenRifleman') abC(G, r, c, K(r).p.d);
    for (const t of cs(G, pi)) if (t.id === 'Templar' && t !== c && Math.abs(t.slot - slot) === 1) abP(G, t, K(t).p.d);
    const hero = G.P[1 - pi].slots[slot];
    if (hero && hero.id === 'GoblinHero') { const es = emptySlots(G, 1 - pi); if (es.length) moveTo(G, hero, pick(G, es)); }
  }
  return c;
}
function moveTo(G, c, ns) { const P = G.P[c.owner]; P.slots[c.slot] = null; c.slot = ns; P.slots[ns] = c; }
function putTokens(G, pi, id, slots) { slots.forEach(s => { if (s >= 0 && s < SL && !G.P[pi].slots[s]) summon(G, pi, id, s, { noHook: 1 }); }); }

/* ---------------------------- comportamento das cartas ---------------------------- */
const B = {};
const secret = (G, pi) => G.P[pi];
// FIRE
B.GoblinBerserker = { ts(G, c) { neigh(G, c).forEach(n => abC(G, c, n, K(c).p.d)); } };
B.WallofFire = { summon(G, c) { eachE(G, c.owner, e => abC(G, c, e, K(c).p.d)); } };
B.FlameWave = { cast(G, pi) { eachE(G, pi, e => spC(G, pi, e, K2('FlameWave').d)); } };
B.Bargul = { summon(G, c) { eachAll(G, e => { if (e !== c) abC(G, c, e, K(c).p.d); }); } };
B.Inferno = { cast(G, pi, t) { const p = K2('Inferno'); spC(G, pi, t, p.d); eachE(G, pi, e => { if (e !== t) spC(G, pi, e, p.e); }); } };
B.FireElemental = { summon(G, c) { const d = K(c).p.d; abP(G, c, d); eachE(G, c.owner, e => abC(G, c, e, d)); } };
B.Armageddon = { cast(G, pi) { const a = K2('Armageddon').d + Math.ceil(pw(G, pi, 'Fire') / 3); spP(G, pi, a); eachAll(G, e => spC(G, pi, e, a)); } };
// WATER
B.Meditation = { cast(G, pi) { const p = G.P[pi].pow; p.Fire++; p.Air++; p.Earth++; } };
B.SeaSprite = { ts(G, c) { hitP(G, c.owner, K(c).p.d, { kind: 'passive', owner: c.owner, cr: c }); } };
B.MerfolkApostate = { summon(G, c) { G.P[c.owner].pow.Fire += 2; } };
B.AcidicRain = { cast(G, pi) { eachAll(G, e => spC(G, pi, e, K2('AcidicRain').d)); drain(G, 1 - pi, 1); } };
B.WaterElemental = { summon(G, c) { healP(G, c.owner, K(c).p.h); } };
// AIR
B.Griffin = { summon(G, c) { if (pw(G, c.owner, 'Air') >= 5) abP(G, c, K(c).p.d); } };
B.CalltoThunder = { cast(G, pi, t) { const d = K2('CalltoThunder').d; spC(G, pi, t, d); spP(G, pi, d); } };
B.FaerieSage = { summon(G, c) { healP(G, c.owner, Math.min(K(c).p.m, Math.ceil(pw(G, c.owner, 'Earth') / 3))); } };
B.WallofLightning = { ts(G, c) { abP(G, c, K(c).p.d); } };
B.LightningBolt = { cast(G, pi) { spP(G, pi, K2('LightningBolt').d + Math.ceil(pw(G, pi, 'Air') / 3)); } };
B.ChainLightning = { cast(G, pi) { const d = K2('ChainLightning').d; spP(G, pi, d); eachE(G, pi, e => spC(G, pi, e, d)); } };
B.Tornado = { cast(G, pi, t) { destroy(G, t); } };
B.AirElemental = { summon(G, c) { abP(G, c, K(c).p.d); } };
B.Titan = { summon(G, c) { const o = opposing(G, c); if (o) abC(G, c, o, K(c).p.d); } };
// EARTH
B.ElvenHealer = { ts(G, c) { healP(G, c.owner, K(c).p.h); } };
B.NaturesRitual = { cast(G, pi, t) { const h = K2('NaturesRitual').h; healC(G, t, h); healP(G, pi, h); } };
B.Rejuvenation = { cast(G, pi) { healP(G, pi, Math.ceil(2 * pw(G, pi, 'Earth') / 3)); } };
B.NaturesFury = { cast(G, pi) { const a = cs(G, pi).map(c => getAtk(G, c)).sort((x, y) => y - x); spP(G, pi, (a[0] || 0) + (a[1] || 0)); } };
B.GiantSpider = { summon(G, c) { putTokens(G, c.owner, 'ForestSpider', [c.slot - 1, c.slot + 1]); } };
B.Troll = { ts(G, c) { healC(G, c, K(c).p.h); } };
B.StoneRain = { cast(G, pi) { eachAll(G, e => spC(G, pi, e, K2('StoneRain').d)); } };
B.MasterHealer = { ts(G, c) { const h = K(c).p.h; healP(G, c.owner, h); eachO(G, c.owner, e => healC(G, e, h)); } };
B.Hydra = { ts(G, c) { healC(G, c, K(c).p.h); } };
// DEATH
B.DarkRitual = { cast(G, pi) { const p = K2('DarkRitual'); eachE(G, pi, e => spC(G, pi, e, p.d)); eachO(G, pi, e => healC(G, e, p.h)); } };
B.CursedFog = { cast(G, pi) { const p = K2('CursedFog'); eachAll(G, e => spC(G, pi, e, p.d)); spP(G, pi, p.e); } };
B.Banshee = { summon(G, c) { const o = opposing(G, c); if (o) abC(G, c, o, Math.ceil(o.hp / 2)); } };
B.BloodRitual = { cast(G, pi, t) { const x = Math.min(t.hp, K2('BloodRitual').m); destroy(G, t); eachE(G, pi, e => spC(G, pi, e, x)); } };
B.DrainSouls = { cast(G, pi) { const all = allCs(G); const n = all.length; all.forEach(c => { c.hp = 0; kill(G, c, {}); });
  healP(G, pi, Math.ceil(2 * n / 3)); const P = G.P[pi]; const i = P.hand.indexOf('DrainSouls'); if (i >= 0) P.hand[i] = 'RageofSouls'; } };
B.RageofSouls = { cast(G, pi) { const d = K2('RageofSouls').d + Math.ceil(pw(G, pi, 'Death') / 3); let n = 0;
  eachE(G, pi, e => { spC(G, pi, e, d); if (e.dead) n++; }); healP(G, pi, Math.ceil(2 * n / 3)); } };
B.MasterLich = { summon(G, c) { eachE(G, c.owner, e => abC(G, c, e, K(c).p.d)); } };
// HOLY
B.Paladin = { summon(G, c) { eachO(G, c.owner, e => healC(G, e, K(c).p.h)); } };
B.Monk = { death(G, c) { G.P[c.owner].pow.Holy += 2; } };
B.DivineJustice = { cast(G, pi, t) { const p = K2('DivineJustice'); healC(G, t, p.h); eachAll(G, e => { if (e !== t) spC(G, pi, e, p.d); }); } };
B.DivineIntervention = { cast(G, pi) { const P = G.P[pi]; ELEMENTS.forEach(e => P.pow[e] += 2); healP(G, pi, K2('DivineIntervention').h); } };
B.WrathofGod = { cast(G, pi) { let alive = 0; eachE(G, pi, e => { spC(G, pi, e, K2('WrathofGod').d); if (!e.dead) alive++; }); G.P[pi].pow.Holy += alive; } };
B.Angel = { summon(G, c) { G.P[c.owner].pow.Holy += 3; } };
B.Archangel = { summon(G, c) { eachO(G, c.owner, e => { e.hp = e.max; }); } };
// MECHANICAL
B.Overtime = { cast(G, pi) { G.P[pi].pow.Mechanical += 1; } };
B.Ornithopter = { ts(G, c) { eachE(G, c.owner, e => abC(G, c, e, K(c).p.d)); } };
B.Cannon = { ts(G, c) { let best = null; cs(G, 1 - c.owner).forEach(e => { if (!best || e.hp > best.hp) best = e; }); if (best) abC(G, c, best, K(c).p.d); } };
B.Cannonade = { cast(G, pi) { eachE(G, pi, e => spC(G, pi, e, K2('Cannonade').d)); } };
B.SteamTank = { summon(G, c) { eachE(G, c.owner, e => abC(G, c, e, K(c).p.d)); } };
// ILLUSION
B.Madness = { cast(G, pi) { eachE(G, pi, e => spC(G, pi, e, getAtk(G, e))); } };
B.Hypnosis = { cast(G, pi) { const top = cs(G, 1 - pi).sort((a, b) => getAtk(G, b) - getAtk(G, a)).slice(0, 2);
  top.forEach(e => hitP(G, e.owner, getAtk(G, e), { kind: 'attack', owner: e.owner, cr: e })); } };
B.SpectralAssassin = { summon(G, c) { abP(G, c, K(c).p.d); } };
B.SpectralMage = { summon(G, c) { eachE(G, c.owner, e => abC(G, c, e, Math.ceil(K(e).cost / 3))); } };
B.Oracle = { ts(G, c) { abP(G, c, Math.ceil(G.P[c.owner].pow.Illusion / 3)); } };
B.Hypnotist = { summon(G, c) { const d = K(c).p.d; abP(G, c, d); eachE(G, c.owner, e => abC(G, c, e, d)); } };
// CONTROL
B.Weakness = { cast(G, pi) { drain(G, 1 - pi, 1); spP(G, pi, K2('Weakness').d); } };
B.PoisonousCloud = { cast(G, pi) { drain(G, 1 - pi, 1); eachE(G, pi, e => spC(G, pi, e, Math.ceil(e.hp / 2))); } };
B.AncientWitch = { summon(G, c) { drain(G, 1 - c.owner, 2); } };
B.AncientGiant = { summon(G, c) { G.P[1 - c.owner].skip = true; } };
// CHAOS
B.InsanianPeacekeeper = { ts(G, c) { healP(G, c.owner, ri(G, 1, 2)); } };
B.InsanianBerserker = { ts(G, c) { abP(G, c, ri(G, 1, 2)); } };
B.DoomBolt = { cast(G, pi) { const t = pick(G, cs(G, 1 - pi)); if (t) spC(G, pi, t, K2('DoomBolt').d); } };
B.ChaoticWave = { cast(G, pi) { eachE(G, pi, e => spC(G, pi, e, ri(G, 1, 4))); eachO(G, pi, e => healC(G, e, ri(G, 1, 4))); } };
B.InsanianShaman = { ts(G, c) { const P = G.P[1 - c.owner]; const k = pick(G, Object.keys(P.pow)); P.pow[k] = Math.max(0, P.pow[k] - 2); } };
B.InsanianLord = { ts(G, c) { const P = G.P[c.owner]; P.pow[pick(G, Object.keys(P.pow))] += 2; } };
B.InsanianCatapult = { ts(G, c) { const t = pick(G, cs(G, 1 - c.owner)); if (t) abC(G, c, t, K(c).p.d); } };
B.InsanianKing = { te(G, c) { const es = emptySlots(G, c.owner); if (es.length) summon(G, c.owner, 'InsanianSoldier', pick(G, es), { noHook: 1 }); } };
// DEMONIC
B.Lemure = { death(G, c, i, slot) { summon(G, c.owner, 'ScrambledLemure', slot, { noHook: 1, noReact: 1 }); } };
B.Explosion = { cast(G, pi, t) { const o = opposing(G, t); destroy(G, t); if (o) spC(G, pi, o, K2('Explosion').d); } };
B.PowerChains = { cast(G, pi, t) { const key = K(t).school; spC(G, pi, t, K2('PowerChains').d); const P = G.P[1 - pi]; P.pow[key] = Math.max(0, (P.pow[key] || 0) - 3); } };
B.Ergodemon = { death(G, c) { drain(G, 1 - c.owner, 1); } };
B.DemonQuartermaster = { death(G, c, i, slot) { summon(G, c.owner, 'EnragedQuartermaster', slot, { noHook: 1, noReact: 1 }); } };
B.HellFire = { cast(G, pi) { let n = 0; eachE(G, pi, e => { spC(G, pi, e, K2('HellFire').d); if (e.dead) n++; }); G.P[pi].pow.Fire += n; } };
B.Threeheadeddemon = { death(G, c, i, slot) { summon(G, c.owner, 'DemonApostate', slot, { noHook: 1, noReact: 1 }); } };
B.GreaterDemon = { summon(G, c) { const a = Math.min(K(c).p.m, Math.ceil(pw(G, c.owner, 'Fire') / 3)); abP(G, c, a); eachE(G, c.owner, e => abC(G, c, e, a)); } };
B.DemonApostate = { ts(G, c) { const h = K(c).p.h; healP(G, c.owner, h); eachO(G, c.owner, e => healC(G, e, h)); } };
// SORCERY
B.HealingSpray = { cast(G, pi, t) { const p = K2('HealingSpray'); const ns = neigh(G, t); healC(G, t, p.h); ns.forEach(n => healC(G, n, p.e)); } };
B.Fireball = { cast(G, pi, t) { const p = K2('Fireball'); const ns = neigh(G, t); spC(G, pi, t, p.d); ns.forEach(n => spC(G, pi, n, p.e)); } };
B.StealEssence = { cast(G, pi, t) { spC(G, pi, t, K2('StealEssence').d); if (t.dead) G.P[pi].pow.Sorcery += 4; } };
B.Sacrifice = { cast(G, pi, t) { destroy(G, t); const P = G.P[pi]; ELEMENTS.forEach(e => P.pow[e] += 3); } };
B.RitualofGlory = { cast(G, pi) { eachO(G, pi, e => { e.hp = e.max; if (!K(e).wall) e.tmp += K2('RitualofGlory').a; }); } };
B.ManaBurn = { cast(G, pi) { const P = G.P[1 - pi]; let mk = null; for (const k in P.pow) if (mk === null || P.pow[k] > P.pow[mk]) mk = k;
  const a = Math.ceil(P.pow[mk] / 3); if (a > 0) eachE(G, pi, e => spC(G, pi, e, a)); P.pow[mk] = Math.max(0, P.pow[mk] - 3); } };
B.SonicBoom = { cast(G, pi) { const d = K2('SonicBoom').d; spP(G, pi, d); eachE(G, pi, e => { spC(G, pi, e, d); if (!e.dead) e.skip = true; }); } };
B.Disintegrate = { cast(G, pi, t) { destroy(G, t); eachE(G, pi, e => { if (e !== t) spC(G, pi, e, K2('Disintegrate').d); }); } };
// BEAST
B.MagicHamster = { summon(G, c) { neigh(G, c).forEach(n => healC(G, n, K(c).p.h)); } };
B.Scorpion = { summon(G, c) { const o = opposing(G, c); if (o) o.skip = true; } };
B.Basilisk = { te(G, c) { eachE(G, c.owner, e => { if (e.hp <= 2) abC(G, c, e, 1); }); } };
B.AncientDragon = { summon(G, c) { const P = G.P[c.owner]; for (const k in P.pow) P.pow[k] += 1; } };
const pw = (G, pi, key) => (G.pre && G.pre.pi === pi) ? G.pre.pow[key] : G.P[pi].pow[key];   // poder no instante da conjuração
const beastOf = (G, pi, k, src) => { if (src == null) src = G.abSrc; return cs(G, pi).find(x => x.id === k.beast && (src == null || x.uid === src)); };
B.NaturalHealing = { cast(G, pi, t, k) { const b = beastOf(G, pi, k); eachO(G, pi, e => healC(G, e, k.p.h)); } };
B.Poison = { cast(G, pi, t, k) { abC(G, beastOf(G, pi, k), t, k.p.d); } };
B.Enrage = { cast(G, pi, t, k) { const b = beastOf(G, pi, k); b.hp = b.max; b.tok += 2; } };
B.PumpEnergy = { cast(G, pi) { const P = G.P[pi]; ELEMENTS.forEach(e => P.pow[e] += 1); } };
B.MoveFalcon = { cast(G, pi, t, k) { const b = beastOf(G, pi, k); moveTo(G, b, t); eachE(G, pi, e => abC(G, b, e, k.p.d)); } };
B.Trumpet = { cast(G, pi) { G.P[pi].pow.Beast += 1; } };
B.Gaze = { cast(G, pi, t, k) { abC(G, beastOf(G, pi, k), t, k.p.d); } };
B.BreatheFire = { cast(G, pi, t, k) { const b = beastOf(G, pi, k); abP(G, b, k.p.d); eachE(G, pi, e => abC(G, b, e, k.p.d)); } };
// GOBLIN
B.Rescueoperation = { cast(G, pi, t) { const es = emptySlots(G, t.owner); if (es.length) { moveTo(G, t, pick(G, es)); if (t.owner === pi) healC(G, t, K2('Rescueoperation').h); } } };
B.ArmyofRats = { cast(G, pi) { const d = K2('ArmyofRats').d; eachE(G, pi, e => spC(G, pi, e, d)); const t = pick(G, cs(G, pi)); if (t) spC(G, pi, t, d); } };
B.PortalJumper = { te(G, c) { const o = opposing(G, c); if (o) o.skip = true; const es = emptySlots(G, c.owner); if (es.length) moveTo(G, c, pick(G, es)); } };
B.GoblinRaider = { summon(G, c) { for (let i = 0; i < 2; i++) { const es = emptySlots(G, c.owner); if (es.length) summon(G, c.owner, 'GoblinRaider', pick(G, es), { noHook: 1 }); } } };
B.Ratmaster = { ts(G, c) { eachE(G, c.owner, e => abC(G, c, e, K(c).p.d)); const P = G.P[c.owner]; const k = pick(G, Object.keys(P.pow)); P.pow[k] = Math.max(0, P.pow[k] - 3); } };
// FOREST
B.CrazySquirrel = { summon(G, c) { const o = opposing(G, c); if (o) abC(G, c, o, K(c).p.d); } };
B.VindictiveRaccoon = { summon(G, c) { const o = opposing(G, c); if (o) abP(G, c, getAtk(G, o)); } };
const rabbitAtk = (G, pi) => { const r = cs(G, pi).find(x => x.id === 'MagicRabbit'); return r ? getAtk(G, r) : 0; };
B.EnragedBeaver = { summon(G, c) { const x = rabbitAtk(G, c.owner); if (x > 0) { abP(G, c, x); eachE(G, c.owner, e => abC(G, c, e, x)); } } };
B.RitualoftheForest = { cast(G, pi) { const x = rabbitAtk(G, pi) + K2('RitualoftheForest').h; healP(G, pi, x); eachO(G, pi, e => healC(G, e, x)); } };
B.BeeQueen = { summon(G, c) { putTokens(G, c.owner, 'BeeSoldier', [c.slot - 1, c.slot + 1]); }, death(G, c) { abP(G, c, K(c).p.d); } };
B.BeeSoldier = { death(G, c) { abP(G, c, K(c).p.d); } };
B.MagicRabbit = { ts(G, c) { c.rt = (c.rt || 0) + 1; if (c.rt >= 3) { c.rt = 0; const P = G.P[c.owner]; P.rs = (P.rs || 0) + 1; c.tok = P.rs; c.max += 1; c.hp += 1; log(G, '  ' + BY_ID.MagicRabbit.name + ' cresce (marcas: ' + P.rs + ')'); } } };
// TIME
B.Timeblazer = { summon(G, c) { neigh(G, c).forEach(n => { n.direct = true; }); } };
B.Hasten = { cast(G, pi, t) { const a = getAtk(G, t); const src = { kind: 'attack', owner: pi, cr: t }; t.attacked = true; hitP(G, 1 - pi, a, src); eachE(G, pi, e => hitC(G, e, a, src)); } };
B.TimeStop = { cast(G, pi) { eachE(G, pi, e => spC(G, pi, e, K2('TimeStop').d)); G.P[1 - pi].skip = true; } };
B.Timeweaver = { summon(G, c) { G.P[c.owner].xs += 1; } };
B.TimeDragon = { summon(G, c) { G.P[c.owner].xc += 1; } };
// SPIRIT
B.Crusader = { summon(G, c) { eachO(G, c.owner, e => healC(G, e, K(c).p.h)); } };
B.DivineMeddling = { cast(G, pi) { const P = G.P[pi]; ELEMENTS.forEach(e => P.pow[e] += 2); spP(G, pi, K2('DivineMeddling').d); } };
B.RageofGod = { cast(G, pi) { const p = K2('RageofGod'); let alive = 0; eachE(G, pi, e => { spC(G, pi, e, p.d); if (!e.dead) alive++; }); if (alive) spP(G, pi, alive * p.e); } };
B.AngelofWar = { summon(G, c) { const p = K(c).p; eachE(G, c.owner, e => abC(G, c, e, p.d)); eachO(G, c.owner, e => healC(G, e, p.h)); } };
// VAMPIRIC
B.BloodBoil = { cast(G, pi) { let n = 0; eachE(G, pi, e => { spC(G, pi, e, K2('BloodBoil').d); if (e.dead) n++; }); G.P[pi].pow.Blood += n; } };
B.DevotedServant = { ts(G, c) { c.rt = (c.rt || 0) + 1; if (c.rt >= 3) { c.rt = 0; c.a += 1; } }, death(G, c) { G.P[c.owner].pow.Blood += getAtk(G, c); } };
B.VampireElder = { summon(G, c) { putTokens(G, c.owner, 'Initiate', [c.slot - 1, c.slot + 1]); } };
B.MagisterofBlood = { summon(G, c) { const d = K(c).p.d; abP(G, c, d); eachE(G, c.owner, e => { if (G.P[c.owner].slots[e.slot]) abC(G, c, e, d); }); } };
// CULT
B.CalltoAncientSpirits = { cast(G, pi) { const p = K2('CalltoAncientSpirits'); eachE(G, pi, e => spC(G, pi, e, p.d)); eachO(G, pi, e => spC(G, pi, e, p.e)); } };
B.Zealot = { ts(G, c) { c.tok += 2; } };
B.CursedUnicorn = { ts(G, c) { if (opposing(G, c)) { c.hp -= K(c).p.d; log(G, '  ' + K(c).name + ' perde ' + K(c).p.d + ' de vida'); if (c.hp <= 0) kill(G, c, {}); } } };
B.GreaterBargul = { summon(G, c) { eachAll(G, e => { if (e !== c) abC(G, c, e, K(c).p.d); }); }, ts(G, c) { hitP(G, c.owner, 1, { kind: 'passive', owner: c.owner, cr: c }); } };
// GOLEM
const golemOf = (G, pi) => cs(G, pi).find(x => x.id === 'Golem');
B.GolemsFrenzy = { cast(G, pi) { let n = 0; eachE(G, pi, e => { spC(G, pi, e, K2('GolemsFrenzy').d); if (e.dead) n++; }); const g = golemOf(G, pi); if (g) g.tu += 3 * n; } };
B.GolemsJustice = { cast(G, pi) { const p = K2('GolemsJustice'); eachE(G, pi, e => spC(G, pi, e, p.d)); const g = golemOf(G, pi); if (g) neigh(G, g).forEach(n => healC(G, n, p.h)); } };
B.ArmyUpgrade = { cast(G, pi) { eachO(G, pi, e => healC(G, e, K2('ArmyUpgrade').h)); G.P[pi].gt += 2; } };
B.DarkSculptor = { summon(G, c) { const x = Math.ceil(allCs(G).length / 3); eachE(G, c.owner, e => abC(G, c, e, x)); } };
B.GolemGuide = { summon(G, c) { const g = golemOf(G, c.owner); if (g) { const s1 = g.slot, s2 = c.slot; const P = G.P[c.owner]; P.slots[s1] = c; P.slots[s2] = g; g.slot = s2; c.slot = s1; g.tu += 3; } } };
function K2(id) { return BY_ID[id].p; }

/* ---------------------------- fluxo do turno ---------------------------- */
function startTurn(G) {
  const pi = G.turn, P = G.P[pi];
  if (!(G.cfg.startDist && G.n === 1)) for (const k in P.pow) P.pow[k] += growth(G, pi, k);   // com poder inicial sorteado, o 1o jogador nao cresce no 1o turno
  P.left = 1; P.xs = 0; P.xc = count(G, pi, 'ChronoEngine'); P.appr = false; P.played = 0;
  log(G, '— Turno ' + G.n + ' · ' + P.name + ' —');
  if (P.skip) {
    P.skip = false; log(G, '  ' + P.name + ' perde o turno!'); chronoSkip(G, pi); clearTemps(G);
    G.turn = 1 - pi; G.n++; return startTurn(G);
  }
  if (P.cls === 'Forest' && !has(G, pi, 'MagicRabbit')) { const es = emptySlots(G, pi); if (es.length) { summon(G, pi, 'MagicRabbit', pick(G, es), { noHook: 1, noReact: 1 }); log(G, '  Um Coelho Mágico aparece'); } }
  for (const c of cs(G, pi).slice()) { if (c.dead) continue; const b = B[c.id]; if (b && b.ts) b.ts(G, c); if (G.winner != null) return; }
}
function chronoSkip(G, pi) { const n = count(G, pi, 'ChronoEngine'); if (n) G.P[pi].pow.Time += n; }
function clearTemps(G) { for (const c of allCs(G)) { c.tmp = 0; c.direct = false; c.tu = 0; } }
function canAttackNow(G, c) {
  if (!c.fresh) return true;
  if (c.id === 'FireDrake' || c.id === 'TimeDragon') return true;
  if (neigh(G, c).some(n => n.id === 'MerfolkOverlord')) return true;
  if (G.P[c.owner].slots.some(x => x && x.id === 'PriestessofMoments' && x !== c)) return true;
  return false;
}
function doAttack(G, c) {
  const pi = c.owner, o = 1 - pi, k = K(c); const atk = getAtk(G, c); c.attacked = true;
  const src = { kind: 'attack', owner: pi, cr: c }; let dealt = 0;
  const blocker = c.direct ? null : G.P[o].slots[c.slot];
  log(G, '  ' + k.name + ' (' + G.P[pi].name + ') ataca com ' + atk);
  if (atk > 0) {
    if (k.sweep) { dealt += hitP(G, o, atk, src); cs(G, o).slice().forEach(e => { dealt += hitC(G, e, atk, src); }); }
    else if (blocker) {
      if (blocker.id === 'Mindstealer') hitC(G, c, atk, { kind: 'attack', owner: o, cr: blocker });
      else { dealt += hitC(G, blocker, atk, src); if (blocker.dead && c.id === 'ChronoHunter' && !c.dead) G.P[pi].pow.Time += 2; }
    } else dealt += hitP(G, o, atk, src);
  }
  if (dealt > 0) {
    if (c.id === 'Zealot' && !c.dead) { c.hp -= dealt; if (c.hp <= 0) kill(G, c, {}); }
    cs(G, pi).slice().forEach(m => { if (m.id === 'MonumenttoRage' && !m.dead) { m.hp -= dealt; if (m.hp <= 0) kill(G, m, {}); } });
  }
}
function attackBegin(G) { G.atk = { s: 0 }; }
// executa o ataque da PRÓXIMA criatura que ataca; devolve {p,s} ou null quando acabou (permite animar um ataque por vez)
function attackNext(G) {
  const pi = G.turn, P = G.P[pi]; if (!G.atk) attackBegin(G);
  const horror = G.P[1 - pi].slots.find(x => x && x.id === 'AncientHorror');
  while (G.atk.s < SL && G.winner == null) {
    const s = G.atk.s++; const c = P.slots[s]; if (!c || c.dead) continue;
    if (!canAttackNow(G, c)) continue;
    if (c.skip) { c.skip = false; log(G, '  ' + K(c).name + ' não ataca (atordoado)'); continue; }
    if (horror && K(c).cost < (G.P[1 - pi].pow.Control || 0)) { log(G, '  ' + K(c).name + ' não ataca (' + BY_ID.AncientHorror.name + ')'); continue; }
    let n = 1;
    if (c.id === 'PriestessofMoments') n++;
    if (has(G, pi, 'MonumenttoRage')) n++;
    if (c.id === 'Golem' && has(G, pi, 'GolemHandler')) n++;
    for (let i = 0; i < n; i++) { if (c.dead || G.winner != null) break; doAttack(G, c); }
    if (c.id === 'Chastiser') c.tmp2 = 0;
    return { p: pi, s };
  }
  cs(G, pi).forEach(c => { c.fresh = false; });
  return null;
}
function attackPhase(G) { attackBegin(G); while (attackNext(G)); G.atk = null; }
function finishTurn(G) {
  attackPhase(G); if (G.winner != null) return;
  for (const c of cs(G, G.turn).slice()) { if (c.dead) continue; const b = B[c.id]; if (b && b.te) b.te(G, c); if (G.winner != null) return; }
  clearTemps(G);
}
// fim do ataque passo a passo: efeitos de fim de turno e troca de jogador
function attackEnd(G) {
  G.atk = null; if (G.winner != null) return;
  for (const c of cs(G, G.turn).slice()) { if (c.dead) continue; const b = B[c.id]; if (b && b.te) b.te(G, c); if (G.winner != null) return; }
  clearTemps(G);
  G.turn = 1 - G.turn; G.n++; startTurn(G);
}
function endTurn(G) {
  if (G.winner != null) return;
  finishTurn(G); if (G.winner != null) return;
  G.turn = 1 - G.turn; G.n++; startTurn(G);
}
const actionsLeft = (G, pi) => { const P = G.P[pi]; return P.left + P.xs + P.xc; };
function pass(G, pi, step) {
  if (G.winner != null || G.turn !== pi) return false; const P = G.P[pi];
  if (P.played === 0) { chronoSkip(G, pi); log(G, '  ' + P.name + ' passa sem jogar carta'); }
  P.left = 0; P.xs = 0; P.xc = 0; if (!step) endTurn(G); return true;
}

/* ---------------------------- jogar cartas ---------------------------- */
function targetsFor(G, pi, id) {
  const k = BY_ID[id], P = G.P[pi], out = [];
  const tg = k.kind === 'creature' ? (k.tg || 'empty') : (k.tg || 'none');
  const side = (p, f) => G.P[p].slots.forEach((c, s) => { if (c && (!f || f(c))) out.push({ p, s }); });
  switch (tg) {
    case 'none': return [null];
    case 'empty': case 'emptyOwn': P.slots.forEach((c, s) => { if (!c) out.push({ p: pi, s }); }); return out;
    case 'ownOther': side(pi); return out;
    case 'rabbit': side(pi, c => c.id === 'MagicRabbit'); return out;
    case 'own': side(pi, id === 'Hasten' ? (c => getAtk(G, c) <= K2('Hasten').m) : null); return out;
    case 'enemy': side(1 - pi); return out;
    case 'enemyElem': side(1 - pi, c => ELEMENTS.includes(K(c).school)); return out;
    case 'any': side(pi); side(1 - pi); return out;
  }
  return out;
}
function canPlay(G, pi, id, src) {
  if (G.winner != null || G.turn !== pi) return false;
  const P = G.P[pi], k = BY_ID[id]; if (!k || !P.hand.includes(id)) return false;
  const isSp = k.kind !== 'creature';
  const free = k.kind === 'ability' && G.cfg.abilityFree;
  if (!free) { if (isSp ? (P.left + P.xs + P.xc <= 0) : (P.left + P.xc <= 0)) return false; }
  if (P.pow[k.power] < costOf(G, pi, id)) return false;
  if (k.lc && P.hp <= k.lc) return false;
  if (k.kind === 'spell' && has(G, pi, 'Reaver')) return false;
  if (k.kind === 'ability' && !beastOf(G, pi, k, src)) return false;
  return targetsFor(G, pi, id).length > 0;
}
function play(G, pi, id, t, src) {
  if (!canPlay(G, pi, id, src)) return false;
  G.abSrc = src == null ? null : src;
  try { return play2(G, pi, id, t); } finally { G.abSrc = null; G.pre = null; }
}
function play2(G, pi, id, t) {
  const k = BY_ID[id], P = G.P[pi];
  if (k.kind !== 'creature' && k.kind !== 'ability' || k.kind === 'ability' || k.kind === 'creature') {/* validação de alvo abaixo */}
  const valid = targetsFor(G, pi, id);
  if (valid[0] !== null && !valid.some(v => t && v.p === t.p && v.s === t.s)) return false;
  G.pre = { pi, pow: Object.assign({}, P.pow) };
  P.pow[k.power] -= costOf(G, pi, id); if (k.lc) P.hp -= k.lc;
  const free = k.kind === 'ability' && G.cfg.abilityFree;
  if (!free) { if (k.kind !== 'creature' && P.xs > 0) P.xs--; else if (P.left > 0) P.left--; else P.xc--; }
  P.played++;
  log(G, P.name + ' usa ' + k.name);
  if (k.kind === 'creature') {
    let slot = t.s, extra = null;
    if (k.tg === 'ownOther' || k.tg === 'rabbit') { const victim = P.slots[slot]; if (k.tg === 'rabbit') extra = getAtk(G, victim); destroy(G, victim); }
    const c = summon(G, pi, id, slot);
    if (c && extra != null) c.a = extra;
  } else {
    const tgt = t ? (k.tg === 'emptyOwn' ? t.s : G.P[t.p].slots[t.s]) : null;
    const b = B[id]; if (b && b.cast) b.cast(G, pi, tgt, k);
  }
  checkWin(G);
  return true;
}

/* ---------------------------- IA ---------------------------- */
function moves(G, pi) {
  const out = []; for (const id of G.P[pi].hand) { if (!canPlay(G, pi, id)) continue; for (const t of targetsFor(G, pi, id)) out.push({ id, t }); } return out;
}
function evalState(G, me) {
  const you = 1 - me;
  if (G.winner === me) return 1e6; if (G.winner === you) return -1e6;
  const A = G.P[me], Bp = G.P[you];
  let s = 2 * (A.hp - Bp.hp);
  const HEIR = { Lemure: 'ScrambledLemure', DemonQuartermaster: 'EnragedQuartermaster', Threeheadeddemon: 'DemonApostate' };
  const val = c => 0.5 * c.hp + 2.6 * getAtk(G, c) + (HEIR[c.id] ? (() => { const h = BY_ID[HEIR[c.id]]; return 0.5 * h.life + 2.6 * (h.a != null ? h.a : (h.atk || 0)); })() : 0);
  cs(G, me).forEach(c => { s += val(c); if (!Bp.slots[c.slot]) s += 1.2 * getAtk(G, c); });
  cs(G, you).forEach(c => { s -= 1.05 * val(c); if (!A.slots[c.slot]) s -= 1.6 * getAtk(G, c); });
  for (const k in A.pow) s += 0.12 * A.pow[k] + 1.5 * growth(G, me, k);
  for (const k in Bp.pow) s -= 0.12 * Bp.pow[k] + 1.5 * growth(G, you, k);
  return s;
}
function simulate(G, pi, m) {
  const C = cloneG(G); C.rs = (Math.random() * 2 ** 31) | 0;
  if (m) play(C, pi, m.id, m.t);
  if (C.winner == null) finishTurn(C);
  return evalState(C, pi) + Math.random() * 0.4;
}
function aiPick(G, pi) {
  let best = null, bs = simulate(G, pi, null) - 0.5;
  for (const m of moves(G, pi)) { const s = simulate(G, pi, m); if (s > bs) { bs = s; best = m; } }
  return best;
}
// IA mais forte: media de varias simulacoes e, opcionalmente, olhando a melhor resposta do oponente (2 niveis)
function simulateDeep(G, pi, m, deep) {
  const C = cloneG(G); C.rs = (Math.random() * 2 ** 31) | 0;
  if (m) play(C, pi, m.id, m.t);
  if (C.winner == null) finishTurn(C);
  if (deep && C.winner == null) {
    const op = 1 - pi; C.turn = op; C.n++; startTurn(C);
    if (C.winner == null) { const om = aiPick(C, op); if (om) play(C, op, om.id, om.t); if (C.winner == null) finishTurn(C); }
  }
  return evalState(C, pi);
}
function aiPickPro(G, pi, samples, deep) {
  const avg = m => { let t = 0; for (let i = 0; i < samples; i++) t += simulateDeep(G, pi, m, deep); return t / samples; };
  let best = null, bs = avg(null) - 0.5;
  for (const m of moves(G, pi)) { const v = avg(m); if (v > bs) { bs = v; best = m; } }
  return best;
}
function randomPick(G, pi) { const m = moves(G, pi); return m.length && Math.random() < 0.9 ? m[Math.floor(Math.random() * m.length)] : null; }
// joga o turno inteiro da IA (usado nos testes)
function aiTurn(G, pi, picker) {
  picker = picker || aiPick; let guard = 0;
  while (G.winner == null && G.turn === pi && actionsLeft(G, pi) > 0 && guard++ < 6) {
    const m = picker(G, pi); if (!m) break; if (!play(G, pi, m.id, m.t)) break;
  }
  if (G.winner == null && G.turn === pi) { const P = G.P[pi]; if (P.played === 0) pass(G, pi); else { P.left = 0; P.xs = 0; P.xc = 0; endTurn(G); } }
}

const ENGINE = { SL, K, getAtk, growth, costOf, newGame, cloneG, play, pass, endTurn, finishTurn, attackBegin, attackNext, attackEnd, canPlay, targetsFor, actionsLeft, moves, aiPick, aiPickPro, aiTurn, randomPick, evalState, BY_ID, CLASSES, ELEMENTS };
if (typeof module !== 'undefined' && module.exports) module.exports = ENGINE;
root.ENGINE = ENGINE;
})(typeof window !== 'undefined' ? window : globalThis);
