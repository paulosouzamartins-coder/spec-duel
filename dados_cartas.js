/* Spectromancer ÷3 - dados das cartas (compartilhado por cartas_div3.html e simulador.html)
   Todos os números aqui já estão divididos por 3 (arredondamento para o mais próximo, mínimo 1),
   exceto poderes, custos e crescimento, que NÃO são divididos.
   Cartas com adj:'...' foram ajustadas à mão (veja a nota em português). */
(function (root) {
'use strict';

const SCHOOLS = {
  Fire:{pt:'Fogo',color:'#b8341f'}, Water:{pt:'Água',color:'#2a63ad'}, Air:{pt:'Ar',color:'#7fa9cf'}, Earth:{pt:'Terra',color:'#4d8a3a'},
  Death:{pt:'Morte',color:'#4b3a57'}, Holy:{pt:'Sagrado',color:'#d9bf5c'}, Mechanical:{pt:'Mecânica',color:'#7b8087'},
  Illusion:{pt:'Ilusão',color:'#9a5bb8'}, Control:{pt:'Controle',color:'#1f8a8a'}, Chaos:{pt:'Caos',color:'#d1581a'},
  Demonic:{pt:'Demoníaco',color:'#7a1c1c'}, Sorcery:{pt:'Feitiçaria',color:'#5a4bb0'}, Beast:{pt:'Bestas',color:'#8b6b3e'},
  Goblin:{pt:'Goblins',color:'#6c8c2a'}, Forest:{pt:'Floresta',color:'#2f6b3f'}, Time:{pt:'Tempo',color:'#2c8fa8'},
  Spirit:{pt:'Espírito',color:'#cdbd82'}, Vampiric:{pt:'Vampírico',color:'#8e1b3a'}, Cult:{pt:'Culto',color:'#5c4a2a'},
  Golem:{pt:'Golem',color:'#8a6d4f'}, Other:{pt:'Outras',color:'#5b5f66'}
};
// escola -> nome do poder que paga a carta
const POWER = { Spirit:'Holy', Vampiric:'Blood', Cult:'Worship' };
const ELEMENTS = ['Fire','Water','Air','Earth'];

const CARDS = [];
function mk(o){ o.power = o.power || POWER[o.school] || o.school; CARDS.push(o); return o; }
// criatura: cr(escola,id,nome,custo,ataque,vida,params,texto,extras)
const cr = (sc,id,name,cost,atk,life,p,text,o) => mk(Object.assign({school:sc,id,name,kind:'creature',cost,atk,life,p:p||{},text,type:sc+' Creature'},o||{}));
// feitiço
const sp = (sc,id,name,cost,p,text,o) => mk(Object.assign({school:sc,id,name,kind:'spell',cost,atk:null,life:null,p:p||{},text,type:sc+' Spell'},o||{}));
// habilidade ativada de uma Besta
const ab = (id,name,cost,beast,type,p,text,o) => mk(Object.assign({school:'Beast',id,name,kind:'ability',beast,cost,atk:null,life:null,p:p||{},text,type},o||{}));

/* ============================ FIRE ============================ */
cr('Fire','GoblinBerserker','Goblin Berserker',1,1,5,{d:1},"At the beginning of its owner's turn, Goblin Berserker deals {d} damage to its neighboring creatures.");
cr('Fire','WallofFire','Wall of Fire',2,0,2,{d:2},"When Wall of Fire is summoned it deals {d} damage to each of the opponent's creatures.",{wall:1});
cr('Fire','PriestofFire','Priest of Fire',3,1,4,{},"Priest of Fire increases the growth of its owner's Fire power by 1.");
cr('Fire','FireDrake','Fire Drake',4,1,6,{},"Fire Drake attacks the turn it enters play.");
cr('Fire','OrcChieftain','Orc Chieftain',5,1,6,{a:1},"Orc Chieftain increases the attack of its neighboring creatures by {a} (except walls).");
sp('Fire','FlameWave','Flame Wave',6,{d:3},"Flame Wave deals {d} damage to each of the opponent's creatures.");
cr('Fire','MinotaurCommander','Minotaur Commander',7,2,7,{a:1},"Minotaur Commander increases by {a} the attack of all other owner's creatures that have attack 2 or more (except walls).",{adj:'+1 em ataque 1-2 seria 50-100% de bônus; agora só vale para criaturas de ataque 2 ou mais.'});
cr('Fire','Bargul','Bargul',8,3,9,{d:1},"When Bargul is summoned it deals {d} damage to each other creature.");
sp('Fire','Inferno','Inferno',9,{d:6,e:3},"Inferno deals {d} damage to target opponent's creature and {e} damage to each of the opponent's other creatures.",{tg:'enemy'});
cr('Fire','FireElemental','Fire Elemental',10,'*',12,{d:1},"Attack is equal to ⌈Fire power ÷ 3⌉.\nWhen Fire Elemental is summoned it deals {d} damage to the opponent and to each of the opponent's creatures. Fire Elemental increases the growth of its owner's Fire power by 1.",{elem:1,adj:'Ataque = poder ÷ 3 (arredondado para cima), pois o poder não é dividido.'});
sp('Fire','Armageddon','Armageddon',11,{d:3},"Armageddon deals ({d} + ⌈its caster's Fire power ÷ 3⌉) damage to the opponent and to each creature.",{adj:'Parte fixa 8 → 3 e o bônus de poder é dividido por 3.'});
cr('Fire','Dragon','Dragon',12,3,13,{},"Dragon increases the damage its owner's spells deal by 50% (rounded down, at least +1).",{adj:'Arredonda para baixo (mín. +1) para não inflar feitiços pequenos.'});

/* ============================ WATER ============================ */
sp('Water','Meditation','Meditation',1,{},"Meditation increases its caster's Fire, Air and Earth powers by 1.");
cr('Water','SeaSprite','Sea Sprite',2,2,7,{d:1},"At the beginning of its owner's turn, Sea Sprite deals {d} damage to its owner.");
cr('Water','MerfolkApostate','Merfolk Apostate',3,1,3,{},"When Merfolk Apostate is summoned it increases its owner's Fire power by 2.");
cr('Water','IceGolem','Ice Golem',4,1,4,{},"Ice Golem receives no damage from spells and abilities.");
cr('Water','MerfolkElder','Merfolk Elder',5,1,5,{},"Merfolk Elder increases the growth of its owner's Air power by 1.");
cr('Water','IceGuard','Ice Guard',6,1,7,{},"Ice Guard reduces all damage dealt to its owner by 50% (total damage will be rounded up).");
cr('Water','GiantTurtle','Giant Turtle',7,2,5,{r:2},"Damage dealt to Giant Turtle is reduced by {r}.");
sp('Water','AcidicRain','Acidic Rain',8,{d:5},"Acidic Rain deals {d} damage to each creature, then decreases each of the opponent's powers by 1.");
cr('Water','MerfolkOverlord','Merfolk Overlord',9,2,12,{},"Merfolk Overlord allows creatures in its neighboring slots to attack the turn they enter play.");
cr('Water','WaterElemental','Water Elemental',10,'*',12,{h:3},"Attack is equal to ⌈Water power ÷ 3⌉.\nWhen Water Elemental is summoned it heals {h} life to its owner. Water Elemental increases the growth of its owner's Water power by 1.",{elem:1,adj:'Ataque = poder ÷ 3 (arredondado para cima).'});
cr('Water','MindMaster','Mind Master',11,2,8,{},"Mind Master increases the growth of each of its owner's powers by 1.");
cr('Water','AstralGuard','Astral Guard',12,1,6,{},"Astral Guard decreases the growth of each of the opponent's powers by 1.");

/* ============================ AIR ============================ */
cr('Air','FaerieApprentice','Faerie Apprentice',1,1,4,{},"Once per turn, the first damage dealt by its owner's spells is increased by 1.",{adj:'+1 em todos os feitiços seria 3x mais forte; agora só uma vez por turno.'});
cr('Air','Griffin','Griffin',2,1,5,{d:2},"When Griffin is summoned, if its owner's Air power is 5 or more, it deals {d} damage to the opponent.");
sp('Air','CalltoThunder','Call to Thunder',3,{d:2},"Call to Thunder deals {d} damage to target opponent's creature and {d} damage to the opponent.",{tg:'enemy'});
cr('Air','FaerieSage','Faerie Sage',4,1,6,{m:3},"When Faerie Sage is summoned it heals an amount of life to its owner equal to ⌈its owner's Earth power ÷ 3⌉, but not more than {m}.",{adj:'Cura = poder de Terra ÷ 3 (máx. 3).'});
cr('Air','WallofLightning','Wall of Lightning',5,0,9,{d:1},"At the beginning of its owner's turn, Wall of Lightning deals {d} damage to the opponent.",{wall:1});
sp('Air','LightningBolt','Lightning Bolt',6,{d:2},"Lightning Bolt deals ({d} + ⌈its caster's Air power ÷ 3⌉) damage to the opponent.",{adj:'5 + poder → 2 + poder ÷ 3.'});
cr('Air','Phoenix','Phoenix',7,2,5,{},"Each time Phoenix dies, if its owner's Fire power is 10 or greater, it rebirths (another Phoenix is put into the same slot). Phoenix cannot rebirth if a card says that it is ‘destroyed’.");
sp('Air','ChainLightning','Chain Lightning',8,{d:3},"Chain Lightning deals {d} damage to the opponent and to each of the opponent's creatures.");
cr('Air','LightningCloud','Lightning Cloud',9,1,7,{},"Lightning Cloud's attack damages the opponent and each of the opponent's creatures.",{sweep:1});
sp('Air','Tornado','Tornado',10,{},"Destroy target opponent's creature.",{tg:'enemy'});
cr('Air','AirElemental','Air Elemental',11,'*',15,{d:3},"Attack is equal to ⌈Air power ÷ 3⌉.\nWhen Air Elemental is summoned it deals {d} damage to the opponent. Air Elemental increases the growth of its owner's Air power by 1.",{elem:1,adj:'Ataque = poder ÷ 3 (arredondado para cima).'});
cr('Air','Titan','Titan',12,3,13,{d:5},"When Titan is summoned it deals {d} damage to the creature in the opposing slot.");

/* ============================ EARTH ============================ */
cr('Earth','ElvenHealer','Elven Healer',1,1,4,{h:1},"At the beginning of its owner's turn, Elven Healer heals {h} life to its owner.");
sp('Earth','NaturesRitual','Nature\'s Ritual',2,{h:3},"Nature's Ritual heals {h} life to target caster's creature and to its caster.",{tg:'own'});
cr('Earth','ForestSprite','Forest Sprite',3,1,7,{},"Forest Sprite's attack damages the opponent and each of the opponent's creatures.",{sweep:1});
sp('Earth','Rejuvenation','Rejuvenation',4,{},"Rejuvenation heals an amount of life to its caster equal to ⌈twice its caster's Earth power ÷ 3⌉.",{adj:'Cura = 2 × poder ÷ 3.'});
cr('Earth','ElfHermit','Elf Hermit',5,1,4,{},"Elf Hermit increases the growth of its owner's Earth power by 2.");
sp('Earth','NaturesFury','Nature\'s Fury',6,{},"Nature's Fury deals an amount of damage to the opponent equal to the total attack of its caster's two creatures with the highest attack.");
cr('Earth','GiantSpider','Giant Spider',7,1,8,{},"When Giant Spider is summoned, it puts a 1/4 Forest Spider into each of its empty neighboring slots.");
cr('Earth','Troll','Troll',8,2,9,{h:1},"At the beginning of its owner's turn, Troll heals {h} life to itself.");
sp('Earth','StoneRain','Stone Rain',9,{d:8},"Stone Rain deals {d} damage to each creature.");
cr('Earth','EarthElemental','Earth Elemental',10,'*',17,{},"Attack is equal to ⌈Earth power ÷ 3⌉.\nEarth Elemental increases the growth of its owner's Earth power by 1.",{elem:1,adj:'Ataque = poder ÷ 3 (arredondado para cima).'});
cr('Earth','MasterHealer','Master Healer',11,1,11,{h:1},"At the beginning of its owner's turn, Master Healer heals {h} life to its owner and to each of its owner's creatures.");
cr('Earth','Hydra','Hydra',12,1,13,{h:1},"Hydra's attack damages the opponent and each of the opponent's creatures. At the beginning of its owner's turn, Hydra heals {h} life to itself.",{sweep:1});

/* ============================ DEATH ============================ */
sp('Death','DarkRitual','Dark Ritual',1,{d:1,h:1},"Dark Ritual deals {d} damage to the opponent's creatures, then heals {h} life to each of its caster's creatures.");
sp('Death','CursedFog','Cursed Fog',2,{d:4,e:1},"Cursed Fog deals {d} damage to each creature and {e} damage to the opponent.");
cr('Death','Banshee','Banshee',3,1,7,{},"When Banshee is summoned it deals damage to the creature in the opposing slot equal to half of that creature's life (rounded up).");
cr('Death','EmissaryofDorlak','Emissary of Dorlak',4,2,16,{},"Emissary of Dorlak must be summoned onto another of its owner's creatures. That creature is destroyed.",{tg:'ownOther'});
sp('Death','BloodRitual','Blood Ritual',5,{m:11},"Destroy target caster's creature. Blood Ritual deals X damage to each of the opponent's creatures, where X is equal to the life of the destroyed creature, but not more than {m}.",{tg:'own'});
cr('Death','KeeperofDeath','Keeper of Death',6,2,12,{},"Each time an opponent's creature dies Keeper of Death increases its owner's Death power by 1.");
sp('Death','DrainSouls','Drain Souls',7,{},"Kill all creatures. Drain Souls heals an amount of life to its caster equal to ⌈2 × the number of creatures killed ÷ 3⌉. When Drain Souls is cast it is replaced by the Rage of Souls spell card.",{adj:'Cura = 2 × mortos ÷ 3 (arredondado para cima).'});
cr('Death','MasterLich','Master Lich',8,3,15,{d:3},"When Master Lich is summoned it deals {d} damage to each of the opponent's creatures. Each time Master Lich deals damage to the opponent, it increases its owner's Death power by 2.");

/* ============================ HOLY ============================ */
cr('Holy','Paladin','Paladin',1,1,3,{h:1},"When Paladin is summoned it heals {h} life to each of its owner's creatures.");
cr('Holy','Monk','Monk',2,1,4,{},"When Monk dies it increases its owner's Holy power by 2.");
cr('Holy','HolyGuard','Holy Guard',3,1,8,{},"Holy Guard decreases all damage dealt to its neighboring creatures by 1 (but never below 1).",{adj:'-2 virou -1, com mínimo de 1 de dano.'});
sp('Holy','DivineJustice','Divine Justice',4,{h:4,d:4},"Divine Justice heals {h} life to target caster's creature and deals {d} damage to each other creature.",{tg:'own'});
sp('Holy','DivineIntervention','Divine Intervention',5,{h:3},"Divine Intervention increases its caster's Fire, Water, Air and Earth powers by 2, then heals {h} life to its caster.");
sp('Holy','WrathofGod','Wrath of God',6,{d:4},"Wrath of God deals {d} damage to each of the opponent's creatures, then increases its caster's Holy power by 1 for each of the opponent's creatures that did not die.");
cr('Holy','Angel','Angel',7,3,14,{},"When Angel is summoned it increases its owner's Holy power by 3.");
cr('Holy','Archangel','Archangel',8,3,16,{},"When Archangel is summoned it completely heals each of its owner's creatures.");

/* ============================ MECHANICAL ============================ */
sp('Mechanical','Overtime','Overtime',0,{},"Overtime increases its caster's Mechanics power by 1.");
cr('Mechanical','DwarvenRifleman','Dwarven Rifleman',2,1,6,{d:1},"Each time the opponent summons a creature Dwarven Rifleman deals {d} damage to that creature.");
cr('Mechanical','DwarvenCraftsman','Dwarven Craftsman',3,1,6,{},"Dwarven Craftsman increases the growth of its owner's Mechanics power by 1.");
cr('Mechanical','Ornithopter','Ornithopter',4,1,8,{d:1},"At the beginning of its owner's turn, Ornithopter deals {d} damage to each of the opponent's creatures.");
cr('Mechanical','SteelGolem','Steel Golem',5,2,7,{},"Steel Golem receives no damage from spells and abilities.",{adj:'Removi o "-1 de dano": em ataques de 1-2 viraria imunidade quase total.'});
cr('Mechanical','Cannon','Cannon',6,3,10,{d:3},"At the beginning of its owner's turn, Cannon deals {d} damage to the opponent's creature with the most life.");
sp('Mechanical','Cannonade','Cannonade',7,{d:6},"Cannonade deals {d} damage to each of the opponent's creatures.");
cr('Mechanical','SteamTank','Steam Tank',8,2,17,{d:4},"When Steam Tank is summoned it deals {d} damage to each of the opponent's creatures.");

/* ============================ ILLUSION ============================ */
sp('Illusion','Madness','Madness',1,{},"Madness deals damage to each of the opponent's creatures equal to the attack of that creature.");
cr('Illusion','PhantomWarrior','Phantom Warrior',2,1,2,{},"Damage dealt to Phantom Warrior is reduced to 1.",{adj:'Vida 2 (em vez de 1) para a proteção "dano reduzido a 1" continuar funcionando.'});
sp('Illusion','Hypnosis','Hypnosis',3,{},"The two opponent's creatures with the highest attack immediately attack the opponent.");
cr('Illusion','WallofReflection','Wall of Reflection',4,0,7,{},"Each time Wall of Reflection receives damage it deals an equal amount of damage to the opponent, but not more than the life lost by Wall of Reflection.",{wall:1});
cr('Illusion','SpectralAssassin','Spectral Assassin',5,2,7,{d:4},"When Spectral Assassin is summoned it deals {d} damage to the opponent.");
cr('Illusion','SpectralMage','Spectral Mage',6,2,11,{},"When Spectral Mage is summoned it deals damage to each of the opponent's creatures equal to ⌈the cost of that creature ÷ 3⌉.",{adj:'Dano = custo ÷ 3 (o custo não é dividido).'});
cr('Illusion','Oracle','Oracle',7,3,14,{},"At the beginning of its owner's turn, Oracle deals damage to the opponent equal to ⌈its owner's Illusion power ÷ 3⌉.",{adj:'Dano = poder de Ilusão ÷ 3.'});
cr('Illusion','Hypnotist','Hypnotist',8,2,13,{d:2},"When Hypnotist is summoned it deals {d} damage to the opponent and to each of the opponent's creatures. Hypnotist increases the growth of its owner's Illusion power by 1.");

/* ============================ CONTROL ============================ */
cr('Control','GoblinShaman','Goblin Shaman',1,1,4,{},"Goblin Shaman increases the cost of all of the opponent's spells by 1.");
sp('Control','Weakness','Weakness',2,{d:1},"Weakness decreases each of the opponent's powers by 1, then deals {d} damage to the opponent.");
cr('Control','DampingTower','Damping Tower',3,0,6,{},"Damping Tower increases the cost of all of the opponent's cards by 1.",{wall:1});
cr('Control','AncientHorror','Ancient Horror',4,2,8,{},"During the opponent's attack, each of their creatures with cost less than Ancient Horror's owner's Control power skip their attack.");
sp('Control','PoisonousCloud','Poisonous Cloud',5,{},"Poisonous Cloud decreases all of the opponent's powers by 1, then deals damage to each of the opponent's creatures equal to half of its life (rounded up).");
cr('Control','AncientWitch','Ancient Witch',6,1,6,{},"When Ancient Witch is summoned, it decreases each of the opponent's powers by 2.");
cr('Control','Mindstealer','Mindstealer',7,3,12,{},"Each time a creature in the opposing slot performs its attack, it deals damage to itself instead of Mindstealer.");
cr('Control','AncientGiant','Ancient Giant',8,3,16,{},"When Ancient Giant is summoned it forces the opponent to skip their next turn.");

/* ============================ CHAOS ============================ */
cr('Chaos','InsanianPeacekeeper','Insanian Peacekeeper',1,1,4,{},"At the beginning of its owner's turn, Insanian Peacekeeper heals 1-2 life to its owner (flip a coin).",{adj:'Aleatório 1-6 → 1-2.'});
cr('Chaos','InsanianBerserker','Insanian Berserker',2,1,5,{},"At the beginning of its owner's turn, Insanian Berserker deals 1-2 damage to the opponent (flip a coin).",{adj:'Aleatório 1-6 → 1-2.'});
sp('Chaos','DoomBolt','Doom Bolt',3,{d:8},"Doom Bolt deals {d} damage to a random opponent's creature.");
sp('Chaos','ChaoticWave','Chaotic Wave',4,{},"Chaotic Wave deals 1-4 damage (roll a d4) to each of the opponent's creatures, then heals 1-4 life to each of its caster's creatures.",{adj:'Aleatório 2-12 → 1-4 (d4).'});
cr('Chaos','InsanianShaman','Insanian Shaman',5,1,8,{},"At the beginning of its owner's turn, Insanian Shaman decreases a random opponent's power by 2.");
cr('Chaos','InsanianLord','Insanian Lord',6,2,9,{},"At the beginning of its owner's turn, Insanian Lord increases a random owner's power by 2.");
cr('Chaos','InsanianCatapult','Insanian Catapult',7,2,13,{d:3},"At the beginning of its owner's turn, Insanian Catapult deals {d} damage to a random opponent's creature.");
cr('Chaos','InsanianKing','Insanian King',8,2,15,{},"At the end of its owner's turn, Insanian King puts a 1/5 Soldier into a random empty slot.");

/* ============================ DEMONIC ============================ */
cr('Demonic','Lemure','Lemure',1,1,3,{},"When Lemure dies it is replaced by a 1/2 Scrambled Lemure.");
sp('Demonic','Explosion','Explosion',2,{d:9},"Destroy target caster's creature. Explosion deals {d} damage to the creature in the opposing slot.",{tg:'own'});
sp('Demonic','PowerChains','Power Chains',3,{d:4},"Power Chains deals {d} damage to target opponent's Fire, Water, Air or Earth creature, then decreases that opponent's power by 3.",{tg:'enemyElem'});
cr('Demonic','Ergodemon','Ergodemon',4,2,8,{},"When Ergodemon dies, it decreases each of the opponent's powers by 1.");
cr('Demonic','DemonQuartermaster','Demon Quartermaster',5,1,7,{},"Demon Quartermaster increases the growth of its owner's Demonic power by 1. When Demon Quartermaster dies it is replaced by a 2/7 Enraged Quartermaster.");
sp('Demonic','HellFire','Hellfire',6,{d:4},"Hellfire deals {d} damage to each of the opponent's creatures, then increases its caster's Fire power by 1 for each creature killed by this spell.");
cr('Demonic','Threeheadeddemon','Three-headed Demon',7,1,10,{},"Three-headed Demon's attack damages the opponent and each of the opponent's creatures. When Three-headed Demon dies it is replaced by a 1/8 Demon Apostate.",{sweep:1});
cr('Demonic','GreaterDemon','Greater Demon',8,3,14,{m:3},"When Greater Demon is summoned it deals an amount of damage to the opponent and to each of the opponent's creatures equal to ⌈its owner's Fire power ÷ 3⌉, but not more than {m}.",{adj:'Dano = poder de Fogo ÷ 3 (máx. 3).'});

/* ============================ SORCERY ============================ */
sp('Sorcery','HealingSpray','Healing Spray',1,{h:3,e:2},"Healing Spray heals {h} life to target caster's creature and {e} life to its neighboring creatures.",{tg:'own'});
sp('Sorcery','Fireball','Fireball',2,{d:3,e:2},"Fireball deals {d} damage to target opponent's creature and {e} damage to its neighboring creatures.",{tg:'enemy'});
sp('Sorcery','StealEssence','Steal Essence',3,{d:2},"Steal Essence deals {d} damage to target creature. If the creature is killed by this spell, its caster's Sorcery power is increased by 4.",{tg:'any'});
sp('Sorcery','Sacrifice','Sacrifice',4,{},"Destroy target caster's creature. Sacrifice increases its caster's Fire, Water, Air and Earth powers by 3.",{tg:'own'});
sp('Sorcery','RitualofGlory','Ritual of Glory',5,{a:1},"Ritual of Glory completely heals each of its caster's creatures, then increases their attack by {a} until end of turn (except walls).");
sp('Sorcery','ManaBurn','Mana Burn',6,{},"Mana Burn deals an amount of damage to each of the opponent's creatures equal to ⌈the opponent's highest power ÷ 3⌉, then decreases that opponent's power by 3.",{adj:'Dano = maior poder ÷ 3.'});
sp('Sorcery','SonicBoom','Sonic Boom',7,{d:4},"Sonic Boom deals {d} damage to the opponent and to each of the opponent's creatures. Those creatures skip their attack next turn.");
sp('Sorcery','Disintegrate','Disintegrate',8,{d:4},"Destroy target opponent's creature. Disintegrate deals {d} damage to each of the opponent's other creatures.",{tg:'enemy'});

/* ============================ BEAST ============================ */
cr('Beast','MagicHamster','Magic Hamster',1,1,3,{h:3},"When Magic Hamster is summoned it heals {h} life to each of its neighboring creatures.\nActivated ability (cost 3): Magic Hamster heals 6 life to all of its owner's creatures.",{type:'Beast Creature'});
cr('Beast','Scorpion','Scorpion',2,2,6,{},"When Scorpion is summoned it causes the creature in the opposing slot to skip its attack next turn.\nActivated ability (cost 2): Scorpion deals 5 damage to target opponent's creature.");
cr('Beast','Wolverine','Wolverine',3,2,8,{},"Activated ability (cost 2): Wolverine completely heals itself and gains 2 growth points (attack = (6 + points) ÷ 3, rounded).",{oa:6,adj:'+2 permanente vira "pontos de crescimento": ataque = (6 + pontos) ÷ 3.'});
cr('Beast','EnergyBeast','Energy Beast',4,2,11,{},"Activated ability (cost 1): Energy Beast increases its owner's Fire, Water, Air and Earth powers by 1.");
cr('Beast','DeathFalcon','Death Falcon',5,2,15,{},"Activated ability (cost 1): Death Falcon moves to target empty slot and deals 1 damage to each of the opponent's creatures.");
cr('Beast','WhiteElephant','White Elephant',6,3,13,{},"All damage that would be dealt to its owner is dealt to White Elephant instead.\nActivated ability (cost 0): White Elephant increases its owner's Beast power by 1.");
cr('Beast','Basilisk','Basilisk',7,2,18,{},"At the end of its owner's turn Basilisk deals 1 damage to each of the opponent's creatures with 2 or less life.\nActivated ability (cost 0): Deals 2 damage to target creature.",{adj:'Limite "vida 8 ou menos" → "vida 2 ou menos" (evita pegar criaturas de vida original 9).'});
cr('Beast','AncientDragon','Ancient Dragon',8,3,15,{},"When Ancient Dragon is summoned it increases each of its owner's powers by 1.\nActivated ability (cost 3): Ancient Dragon deals 3 damage to the opponent and to each of the opponent's creatures.");
ab('NaturalHealing','Natural Healing',3,'MagicHamster',"Hamster's Ability",{h:6},"Magic Hamster heals {h} life to all of its owner's creatures.");
ab('Poison','Poison',2,'Scorpion',"Scorpion's Ability",{d:5},"Scorpion deals {d} damage to target opponent's creature.",{tg:'enemy'});
ab('Enrage','Enrage',2,'Wolverine',"Wolverine's Ability",{},"Wolverine completely heals itself and gains 2 growth points.",{adj:'Veja Wolverine.'});
ab('PumpEnergy','Pump Energy',1,'EnergyBeast',"Energy Beast's Ability",{},"Energy Beast increases its owner's Fire, Water, Air and Earth powers by 1.");
ab('MoveFalcon','Move Falcon',1,'DeathFalcon',"Falcon's Ability",{d:1},"Death Falcon moves to target empty slot and deals {d} damage to each of the opponent's creatures.",{tg:'emptyOwn'});
ab('Trumpet','Trumpet',0,'WhiteElephant',"Elephant's Ability",{},"White Elephant increases its owner's Beast power by 1.");
ab('Gaze','Gaze',0,'Basilisk',"Basilisk's Ability",{d:2},"Deals {d} damage to target creature.",{tg:'any'});
ab('BreatheFire','Breathe Fire',3,'AncientDragon',"Dragon's Ability",{d:3},"Ancient Dragon deals {d} damage to the opponent and to each of the opponent's creatures.");

/* ============================ GOBLIN ============================ */
sp('Goblin','Rescueoperation','Rescue Operation',0,{h:2},"Move target creature to a random empty slot. If that creature is owned by this spell's caster, Rescue Operation heals {h} life to it.",{tg:'any',type:"Goblin's Spell"});
cr('Goblin','GoblinHero','Goblin Hero',1,1,5,{},"Goblin Hero's attack is increased by 1 for each neighboring creature. Each time the opponent summons a creature in the opposing slot, Goblin Hero moves to a random empty slot.",{type:'Goblin Creature'});
cr('Goblin','GoblinSaboteur','Goblin Saboteur',2,2,7,{},"Each time Goblin Saboteur deals damage to the opponent, the opponent loses the cheapest card of a random power type.",{type:'Goblin Creature'});
sp('Goblin','ArmyofRats','Army of Rats',3,{d:4},"Army of Rats deals {d} damage to each of the opponent's creatures, then deals {d} damage to a random caster's creature.",{type:"Goblin's Spell"});
cr('Goblin','PortalJumper','Portal Jumper',4,2,9,{},"At the end of its owner's turn Portal Jumper stuns the creature in the opposing slot, preventing it from attacking for one turn, then moves to a random slot.",{type:'Goblin Creature'});
cr('Goblin','GoblinLooter','Goblin Looter',5,2,9,{},"Each time any creature dies Goblin Looter increases a random power of its owner by 1.",{type:'Goblin Creature'});
cr('Goblin','GoblinRaider','Goblin Raider',6,1,8,{},"When Goblin Raider is summoned, it puts two other Goblin Raiders into random empty slots.",{type:'Goblin Creature'});
cr('Goblin','Ratmaster','Ratmaster',7,2,16,{d:2},"At the beginning of its owner's turn Ratmaster deals {d} damage to each of the opponent's creatures and decreases a random owner's power by 3.",{type:'Goblin Creature'});

/* ============================ FOREST ============================ */
cr('Forest','CrazySquirrel','Crazy Squirrel',1,1,1,{d:3},"When Crazy Squirrel is summoned it deals {d} damage to the creature in the opposing slot.");
cr('Forest','ForestWolf','Forest Wolf',2,'*',8,{},"Forest Wolf must be summoned onto Magic Rabbit. Magic Rabbit is killed. The attack of Forest Wolf is equal to the attack of the killed Rabbit.",{tg:'rabbit'});
cr('Forest','VindictiveRaccoon','Vindictive Raccoon',3,1,5,{},"When Vindictive Raccoon is summoned it deals damage to the opponent equal to the attack of the creature in the opposing slot.");
cr('Forest','EnragedBeaver','Enraged Beaver',4,1,3,{},"When Enraged Beaver is summoned it deals X damage to the opponent and to each of the opponent's creatures where X is equal to the attack of Magic Rabbit.");
sp('Forest','RitualoftheForest','Ritual of the Forest',5,{h:2},"Ritual of the Forest heals X+{h} life to its caster and to each of its caster's creatures where X is equal to the attack of Magic Rabbit.");
cr('Forest','TreefolkProtector','Treefolk Protector',6,1,8,{},"Treefolk Protector decreases by 1 damage dealt by the opponent's spells to its owner and its owner's creatures.");
cr('Forest','BeeQueen','Bee Queen',7,1,5,{d:1},"When Bee Queen is summoned it puts a 1/3 Bee Soldier into each of its empty neighboring slots. When Bee Queen or a Bee Soldier dies it deals {d} damage to the opponent.");
cr('Forest','AngryAngryBear','Angry Angry Bear',8,2,10,{},"Each time Angry Angry Bear receives damage it gains 1 growth point (attack = (5 + points) ÷ 3, rounded).",{oa:5,adj:'+1 permanente por dano vira "pontos de crescimento": ataque = (5 + pontos) ÷ 3.'});

/* ============================ TIME ============================ */
cr('Time','ChronoHunter','Chrono Hunter',1,1,4,{},"Each time Chrono Hunter kills an opponent's creature it increases its owner's Time power by 2.");
cr('Time','Timeblazer','Timeblazer',2,2,6,{},"When Timeblazer is summoned each of its neighbouring creatures attack the opponent this turn instead of the creature in the opposing slot.");
sp('Time','Hasten','Hasten',3,{m:3},"Target caster's creature with attack {m} or less immediately attacks the opponent and all the opponent's creatures.",{tg:'own'});
sp('Time','TimeStop','Time Stop',4,{d:1},"Time Stop deals {d} damage to each of the opponent's creatures and forces the opponent to skip their next turn.");
cr('Time','Timeweaver','Timeweaver',5,2,8,{},"When Timeweaver is summoned its owner is able to cast an additional spell this turn. Timeweaver decreases the cost of its owner's spells by 1.");
cr('Time','PriestessofMoments','Priestess of Moments',6,1,12,{},"Priestess of Moments performs an additional attack in each of its owner's turns, and allows its owner's other creatures to attack the turn they enter play.");
cr('Time','ChronoEngine','Chrono Engine',7,1,11,{},"Chrono Engine allows its owner to use an additional card each turn. Each time its owner skips a turn Chrono Engine increases its owner's Time power by 1.");
cr('Time','TimeDragon','Time Dragon',8,3,13,{},"When Time Dragon is summoned its owner may use an additional card this turn. Time Dragon attacks the turn it enters play.");

/* ============================ SPIRIT ============================ */
cr('Spirit','Crusader','Crusader',1,1,5,{h:1},"When Crusader is summoned it heals {h} life to each of its owner's creatures.",{type:'Holy Creature'});
cr('Spirit','HolyAvenger','Holy Avenger',2,1,8,{},"Each time a neighboring creature dies, Holy Avenger gains 2 growth points (attack = (4 + points) ÷ 3, rounded).",{type:'Holy Creature',oa:4,adj:'+2 permanente vira pontos de crescimento: ataque = (4 + pontos) ÷ 3.'});
cr('Spirit','Templar','Templar',3,1,9,{d:1},"Each time its owner summons a creature into a neighboring slot, Templar deals {d} damage to the opponent.",{type:'Holy Creature'});
sp('Spirit','DivineJustice','Divine Justice',4,{h:4,d:4},"Divine Justice heals {h} life to target caster's creature and deals {d} damage to each other creature.",{tg:'own',type:'Holy Spell'});
sp('Spirit','DivineMeddling','Divine Meddling',5,{d:3},"Divine Meddling increases its caster's Fire, Water, Air and Earth powers by 2, then deals {d} damage to the opponent.",{type:'Holy Spell'});
sp('Spirit','RageofGod','Rage of God',6,{d:4,e:1},"Rage of God deals {d} damage to each of the opponent's creatures, then deals {e} damage to the opponent for each of the opponent's creatures that did not die.",{type:'Holy Spell'});
cr('Spirit','Angel','Angel',7,3,14,{},"When Angel is summoned it increases its owner's Holy power by 3.",{type:'Holy Creature'});
cr('Spirit','AngelofWar','Angel of War',8,3,12,{d:3,h:3},"When Angel of War is summoned it deals {d} damage to each of the opponent's creatures and heals {h} life to each of its owner's creatures.",{type:'Holy Creature'});

/* ============================ VAMPIRIC (custo: sangue + vida) ============================ */
sp('Vampiric','BloodBoil','Blood Boil',1,{d:1},"Blood Boil deals {d} damage to each of the opponent's creatures, then increases its owner's Blood power by 1 for each creature killed by this spell.",{lc:1,type:'Blood Spell'});
cr('Vampiric','Ghoul','Ghoul',2,1,8,{},"Each time an opponent's creature dies Ghoul gains 1 growth point (attack = (4 + points) ÷ 3, rounded).",{lc:1,oa:4,type:'Blood Creature',adj:'+1 permanente vira pontos de crescimento: ataque = (4 + pontos) ÷ 3.'});
cr('Vampiric','DevotedServant','Devoted Servant',3,1,6,{},"At the beginning of its owner's turn, Devoted Servant gains 1 growth point (attack = (1 + points) ÷ 3, rounded, at least 1). When Devoted Servant dies it increases its owner's Blood power by an amount equal to its attack.",{lc:2,oa:1,type:'Blood Creature',adj:'+1 por turno vira pontos de crescimento: ataque = (1 + pontos) ÷ 3.'});
cr('Vampiric','VampireMystic','Vampire Mystic',4,2,15,{},"Each time the opponent receives damage, Vampire Mystic's attack increases by 1 until end of turn.",{lc:3,type:'Blood Creature'});
cr('Vampiric','Justicar','Justicar',5,1,16,{},"The opposing creature receives double damage from all sources. While Justicar is unblocked all damage done to the opponent is increased by 1.",{lc:3,type:'Blood Creature'});
cr('Vampiric','Chastiser','Chastiser',6,3,17,{},"Each time its owner receives damage Chastiser's attack increases by 1 until after its next attack.",{lc:4,type:'Blood Creature'});
cr('Vampiric','VampireElder','Vampire Elder',7,2,9,{},"When Vampire Elder is summoned it puts a 2/5 Initiate into each of its empty neighboring slots. While Vampire Elder is in play Initiates receive no damage.",{lc:5,type:'Blood Creature'});
cr('Vampiric','MagisterofBlood','Magister of Blood',8,3,11,{d:5},"When Magister of Blood is summoned it deals {d} damage to the opponent and to each of the opponent's blocked creatures.",{lc:5,type:'Blood Creature'});

/* ============================ CULT ============================ */
cr('Cult','Fanatic','Fanatic',1,1,9,{},"Fanatic receives double damage from the opponent's spells.");
sp('Cult','CalltoAncientSpirits','Call to Ancient Spirits',2,{d:3,e:2},"Call to Ancient Spirits deals {d} damage to each of the opponent's creatures, then deals {e} damage to each of its caster's creatures.");
cr('Cult','Zealot','Zealot',3,1,14,{},"At the beginning of its owner's turn, Zealot gains 2 growth points (attack = (3 + points) ÷ 3, rounded). Each time Zealot deals damage it loses an equal amount of life.",{oa:3,adj:'+2 por turno vira pontos de crescimento: ataque = (3 + pontos) ÷ 3.'});
cr('Cult','MonumenttoRage','Monument to Rage',4,0,21,{},"Owner's creatures perform an additional attack each turn. Each time an owner's creature deals damage by attacking, Monument to Rage loses an equal amount of life.");
cr('Cult','CursedUnicorn','Cursed Unicorn',5,2,18,{d:2},"While Cursed Unicorn is blocked, it loses {d} life each turn but all spell damage done to Cursed Unicorn is redirected to the opposite creature.");
cr('Cult','BlindProphet','Blind Prophet',6,2,9,{},"Blind Prophet increases the growth of its owner's Fire, Water, Air and Earth powers by 1 and decreases the growth of its owner's Worship power by 1.");
cr('Cult','Reaver','Reaver',7,3,19,{},"All damage that would be dealt to its owner's other creatures is redirected to Reaver instead. While Reaver is in play, its owner can't cast spells.");
cr('Cult','GreaterBargul','Greater Bargul',8,4,19,{d:7},"When Greater Bargul is summoned it deals {d} damage to each other creature. At the beginning of its owner's turn Greater Bargul deals 1 damage to its owner.");

/* ============================ GOLEM ============================ */
sp('Golem','GolemsFrenzy','Golem\'s Frenzy',1,{d:1},"Golem's Frenzy deals {d} damage to each of the opponent's creatures. For each creature killed by this spell, Golem's attack is increased by 1 until end of turn.");
cr('Golem','GuardianStatue','Guardian Statue',2,1,3,{},"Guardian Statue receives no damage until it performs its first attack.");
sp('Golem','GolemsJustice','Golem\'s Justice',3,{d:1,h:1},"Golem's Justice deals {d} damage to each of the opponent's creatures, then heals {h} life to Golem's neighbours.");
sp('Golem','ArmyUpgrade','Army Upgrade',4,{h:1},"Army Upgrade heals {h} life to each of its caster's creatures. Golem gains 2 growth points permanently (attack = (3 + points) ÷ 3, rounded); the points remain even after Golem is killed.",{adj:'+2 permanente vira pontos de crescimento.'});
cr('Golem','GolemInstructor','Golem Instructor',5,'*',7,{},"Attack is equal to ⌈the number of owner's creatures ÷ 3⌉.\nGolem Instructor gives Golem 2 growth points while in play.",{adj:'Ataque = nº de criaturas ÷ 3.'});
cr('Golem','DarkSculptor','Dark Sculptor',6,1,3,{},"When Dark Sculptor is summoned it deals X damage to each of the opponent's creatures, where X is equal to ⌈the number of creatures in play ÷ 3⌉.",{adj:'X = nº de criaturas ÷ 3.'});
cr('Golem','GolemGuide','Golem Guide',7,2,11,{},"When Golem Guide is summoned it swaps positions with Golem and gives Golem 3 growth points until end of turn.");
cr('Golem','GolemHandler','Golem Handler',8,2,13,{},"While Golem Handler is in play, Golem performs an additional attack during each of its owner's turns.");

/* ============================ OTHER / TOKENS ============================ */
sp('Other','RageofSouls','Rage of Souls',7,{d:3},"Deals ({d} + ⌈caster's Death power ÷ 3⌉) damage to each of opponent's creatures. Caster gains ⌈2 × the number of creatures killed by this spell ÷ 3⌉ life.",{power:'Death',type:'Death Spell · Token',adj:'9 + poder → 3 + poder ÷ 3.'});
cr('Other','ScrambledLemure','Scrambled Lemure',1,1,2,{},"",{type:'Demonic Creature · Token'});
cr('Other','EnragedQuartermaster','Enraged Quartermaster',5,2,7,{},"",{type:'Demonic Creature · Token'});
cr('Other','DemonApostate','Demon Apostate',7,1,8,{h:1},"At the beginning of its owner's turn Demon Apostate heals {h} life to its owner and to each of its owner's creatures.",{type:'Demonic Creature · Token'});
cr('Other','MagicRabbit','Magic Rabbit',3,1,3,{},"Each turn Mad Hermit summons Magic Rabbit as a passive class ability. There can be only one Magic Rabbit in play. At the beginning of its owner's turn Magic Rabbit gains 1 growth point (attack = (1 + points) ÷ 3, rounded, at least 1).",{oa:1,type:'Forest Creature · Token',adj:'+1 por turno vira pontos de crescimento.'});
cr('Other','BeeSoldier','Bee Soldier',0,1,3,{d:1},"When Bee Soldier dies it deals {d} damage to opponent.",{type:'Forest Creature · Token'});
cr('Other','Initiate','Initiate',0,2,5,{},"While Vampire Elder is in play Initiates receive no damage.",{type:'Blood Creature · Token'});
cr('Other','Golem','Golem',3,1,3,{},"Golem receives no damage from spells and abilities. When Golem dies Golem is put into another random empty slot (with full life) and its owner loses 3 life. Attack = (3 + growth points) ÷ 3, rounded.",{type:'Creature · Token'});
cr('Other','ForestSpider','Forest Spider',0,1,4,{},"",{type:'Earth Creature · Token'});
cr('Other','InsanianSoldier','Insanian Soldier',0,1,5,{},"",{type:'Chaos Creature · Token'});

/* ============================ ÍNDICES ============================ */
const BY_ID = {};
CARDS.forEach(c => { if (!BY_ID[c.id]) BY_ID[c.id] = c; });

const CLASSES = [
  {id:'Death',pt:'Necromante',school:'Death',desc:'Dano em área e criaturas poderosas que crescem com as mortes.'},
  {id:'Holy',pt:'Clérigo',school:'Holy',desc:'Cura, proteção e anjos.'},
  {id:'Mechanical',pt:'Mecânico',school:'Mechanical',desc:'Máquinas resistentes e dano contínuo.'},
  {id:'Illusion',pt:'Ilusionista',school:'Illusion',desc:'Dano direto ao oponente e truques.'},
  {id:'Control',pt:'Controlador',school:'Control',desc:'Sabota o poder e o ritmo do oponente.'},
  {id:'Chaos',pt:'Mago do Caos',school:'Chaos',desc:'Efeitos aleatórios.'},
  {id:'Demonic',pt:'Demonologista',school:'Demonic',desc:'Criaturas que deixam herdeiros e drenam poder.'},
  {id:'Sorcery',pt:'Feiticeiro',school:'Sorcery',desc:'Só feitiços, que roubam poder e aumentam os elementos.'},
  {id:'Beast',pt:'Mestre das Feras',school:'Beast',desc:'Bestas com habilidades ativadas (cartas de habilidade).'},
  {id:'Goblin',pt:'Chefe Goblin',school:'Goblin',desc:'Criaturas que se movem e bagunçam o tabuleiro.'},
  {id:'Forest',pt:'Eremita Louco',school:'Forest',desc:'Começa gerando um Coelho Mágico a cada turno.'},
  {id:'Time',pt:'Mestre do Tempo',school:'Time',desc:'Turnos e cartas extras, ataques imediatos.'},
  {id:'Spirit',pt:'Sacerdote do Espírito',school:'Spirit',desc:'Variante Sagrada mais agressiva.'},
  {id:'Vampiric',pt:'Mago de Sangue',school:'Vampiric',desc:'Paga vida além de poder (Sangue).'},
  {id:'Cult',pt:'Cultista',school:'Cult',desc:'Criaturas enormes com desvantagens pesadas.'},
  {id:'Golem',pt:'Mestre dos Golens',school:'Golem',desc:'Começa com um Golem em jogo e o fortalece.'}
];
CLASSES.forEach(cl => {
  cl.power = POWER[cl.school] || cl.school;
  cl.cards = CARDS.filter(c => c.school === cl.school && c.kind !== 'ability').map(c => c.id);
});

function dynVal(k, ctx) {
  const D = DYN[k.id]; if (!D || !D.c || !ctx) return null; const c = D.c; let n = 0;
  if (c.pow) n = Math.ceil((c.mul || 1) * (c.who === 'opp' ? Math.max(0, ...Object.values(ctx.opp || {})) : (ctx.pow[c.pow] || 0)) / 3);
  else if (c.cnt) n = Math.ceil((c.mul || 1) * ((c.cnt === 'own' ? ctx.nOwn : ctx.nAll) + (c.self && !ctx.inst ? 1 : 0)) / 3);
  let v = (c.b ? (k.p[c.b] || 0) : 0) + n; if (c.cap) v = Math.min(v, k.p[c.cap]); return v;
}
// marcadores: §valor§ = valor variavel (verde); linha iniciada por ~ = formula (italico)
function fill(k, ctx) {
  const sub = s => s.replace(/\{(\w+)\}/g, (m, x) => (k.p && k.p[x] != null) ? k.p[x] : m), D = DYN[k.id];
  if (!D) return sub(k.text || '');
  if (D.c) { const v = dynVal(k, ctx); return sub(D.t.replace('{v}', '§' + (v == null ? 'X' : v) + '§')) + '\n~(' + (v == null ? 'X = ' : '') + sub(D.f) + ')'; }
  let out = sub(D.t); if (D.f) out += '\n~(' + D.f + (D.pts && ctx && ctx.tok != null ? '; pontos atuais: §' + ctx.tok + '§' : '') + ')'; return out;
}

/* ===== TRADUÇÃO PT-BR =====
   Glossário (usado em todas as cartas, regras e log):
   power=poder · growth=crescimento · growth point=ponto de crescimento · slot=faixa · summon=invocar · cast=conjurar/conjurador
   owner=dono · opponent=oponente · neighboring=vizinha · opposing=oposta · blocked=bloqueada · unblocked=livre
   damage=dano · heal=curar/cura · life=vida · attack=ataque · wall=muralha · destroy=destruir · kill=matar · stun=atordoar
   skip attack=não ataca · spell=feitiço · creature=criatura · ability=habilidade · token=ficha · random=aleatória
   Blood=Sangue · Worship=Adoração · Mechanics=Mecânica · Holy=Sagrado */
const PT = {
GoblinBerserker:['Goblin Furioso',"No início do turno do dono, Goblin Furioso causa {d} de dano às criaturas vizinhas."],
WallofFire:['Muralha de Fogo',"Quando Muralha de Fogo é invocada, causa {d} de dano a cada criatura do oponente."],
PriestofFire:['Sacerdote do Fogo',"Sacerdote do Fogo aumenta em 1 o crescimento do poder de Fogo do dono."],
FireDrake:['Dragonete de Fogo',"Dragonete de Fogo ataca no turno em que entra em jogo."],
OrcChieftain:['Chefe Orc',"Chefe Orc aumenta em {a} o ataque das criaturas vizinhas (exceto muralhas)."],
FlameWave:['Onda de Chamas',"Onda de Chamas causa {d} de dano a cada criatura do oponente."],
MinotaurCommander:['Comandante Minotauro',"Comandante Minotauro aumenta em {a} o ataque de todas as outras criaturas do dono que tenham ataque 2 ou mais (exceto muralhas)."],
Bargul:['Bargul',"Quando Bargul é invocado, causa {d} de dano a cada outra criatura."],
Inferno:['Inferno',"Inferno causa {d} de dano a uma criatura-alvo do oponente e {e} de dano a cada outra criatura do oponente."],
FireElemental:['Elemental de Fogo',"O ataque é igual a ⌈poder de Fogo ÷ 3⌉.\nQuando Elemental de Fogo é invocado, causa {d} de dano ao oponente e a cada criatura do oponente. Elemental de Fogo aumenta em 1 o crescimento do poder de Fogo do dono."],
Armageddon:['Armagedom',"Armagedom causa ({d} + ⌈poder de Fogo do conjurador ÷ 3⌉) de dano ao oponente e a cada criatura."],
Dragon:['Dragão',"Dragão aumenta em 50% o dano dos feitiços do dono (arredondado para baixo, no mínimo +1)."],
Meditation:['Meditação',"Meditação aumenta em 1 os poderes de Fogo, Ar e Terra do conjurador."],
SeaSprite:['Duende do Mar',"No início do turno do dono, Duende do Mar causa {d} de dano ao dono."],
MerfolkApostate:['Tritão Apóstata',"Quando Tritão Apóstata é invocado, aumenta em 2 o poder de Fogo do dono."],
IceGolem:['Golem de Gelo',"Golem de Gelo não sofre dano de feitiços nem de habilidades."],
MerfolkElder:['Tritão Ancião',"Tritão Ancião aumenta em 1 o crescimento do poder de Ar do dono."],
IceGuard:['Guarda de Gelo',"Guarda de Gelo reduz em 50% todo o dano causado ao dono (o dano total é arredondado para cima)."],
GiantTurtle:['Tartaruga Gigante',"O dano causado a Tartaruga Gigante é reduzido em {r}."],
AcidicRain:['Chuva Ácida',"Chuva Ácida causa {d} de dano a cada criatura e depois diminui em 1 cada poder do oponente."],
MerfolkOverlord:['Senhor dos Tritões',"Senhor dos Tritões permite que as criaturas nas faixas vizinhas ataquem no turno em que entram em jogo."],
WaterElemental:['Elemental de Água',"O ataque é igual a ⌈poder de Água ÷ 3⌉.\nQuando Elemental de Água é invocado, cura {h} de vida do dono. Elemental de Água aumenta em 1 o crescimento do poder de Água do dono."],
MindMaster:['Mestre da Mente',"Mestre da Mente aumenta em 1 o crescimento de cada poder do dono."],
AstralGuard:['Guarda Astral',"Guarda Astral diminui em 1 o crescimento de cada poder do oponente."],
FaerieApprentice:['Aprendiz de Fada',"Uma vez por turno, o primeiro dano causado pelos feitiços do dono aumenta em 1."],
Griffin:['Grifo',"Quando Grifo é invocado, se o poder de Ar do dono for 5 ou mais, causa {d} de dano ao oponente."],
CalltoThunder:['Chamado do Trovão',"Chamado do Trovão causa {d} de dano a uma criatura-alvo do oponente e {d} de dano ao oponente."],
FaerieSage:['Sábio das Fadas',"Quando Sábio das Fadas é invocado, cura a vida do dono em ⌈poder de Terra do dono ÷ 3⌉, mas não mais que {m}."],
WallofLightning:['Muralha de Raios',"No início do turno do dono, Muralha de Raios causa {d} de dano ao oponente."],
LightningBolt:['Raio',"Raio causa ({d} + ⌈poder de Ar do conjurador ÷ 3⌉) de dano ao oponente."],
Phoenix:['Fênix',"Cada vez que Fênix morre, se o poder de Fogo do dono for 10 ou mais, ela renasce (outra Fênix é colocada na mesma faixa). Fênix não renasce se uma carta disser que ela foi ‘destruída’."],
ChainLightning:['Relâmpago em Cadeia',"Relâmpago em Cadeia causa {d} de dano ao oponente e a cada criatura do oponente."],
LightningCloud:['Nuvem de Raios',"O ataque de Nuvem de Raios causa dano ao oponente e a cada criatura do oponente."],
Tornado:['Tornado',"Destrói uma criatura-alvo do oponente."],
AirElemental:['Elemental de Ar',"O ataque é igual a ⌈poder de Ar ÷ 3⌉.\nQuando Elemental de Ar é invocado, causa {d} de dano ao oponente. Elemental de Ar aumenta em 1 o crescimento do poder de Ar do dono."],
Titan:['Titã',"Quando Titã é invocado, causa {d} de dano à criatura na faixa oposta."],
ElvenHealer:['Curandeira Élfica',"No início do turno do dono, Curandeira Élfica cura {h} de vida do dono."],
NaturesRitual:['Ritual da Natureza',"Ritual da Natureza cura {h} de vida de uma criatura-alvo do conjurador e do próprio conjurador."],
ForestSprite:['Duende da Floresta',"O ataque de Duende da Floresta causa dano ao oponente e a cada criatura do oponente."],
Rejuvenation:['Rejuvenescimento',"Rejuvenescimento cura a vida do conjurador em ⌈o dobro do poder de Terra do conjurador ÷ 3⌉."],
ElfHermit:['Elfo Eremita',"Elfo Eremita aumenta em 2 o crescimento do poder de Terra do dono."],
NaturesFury:['Fúria da Natureza',"Fúria da Natureza causa ao oponente dano igual à soma do ataque das duas criaturas do conjurador com maior ataque."],
GiantSpider:['Aranha Gigante',"Quando Aranha Gigante é invocada, coloca uma Aranha da Floresta 1/4 em cada faixa vizinha vazia."],
Troll:['Troll',"No início do turno do dono, Troll cura {h} de vida de si mesmo."],
StoneRain:['Chuva de Pedras',"Chuva de Pedras causa {d} de dano a cada criatura."],
EarthElemental:['Elemental de Terra',"O ataque é igual a ⌈poder de Terra ÷ 3⌉.\nElemental de Terra aumenta em 1 o crescimento do poder de Terra do dono."],
MasterHealer:['Mestre Curandeiro',"No início do turno do dono, Mestre Curandeiro cura {h} de vida do dono e de cada criatura do dono."],
Hydra:['Hidra',"O ataque de Hidra causa dano ao oponente e a cada criatura do oponente. No início do turno do dono, Hidra cura {h} de vida de si mesma."],
DarkRitual:['Ritual Sombrio',"Ritual Sombrio causa {d} de dano às criaturas do oponente e depois cura {h} de vida de cada criatura do conjurador."],
CursedFog:['Névoa Maldita',"Névoa Maldita causa {d} de dano a cada criatura e {e} de dano ao oponente."],
Banshee:['Banshee',"Quando Banshee é invocada, causa à criatura na faixa oposta dano igual à metade da vida dela (arredondado para cima)."],
EmissaryofDorlak:['Emissário de Dorlak',"Emissário de Dorlak deve ser invocado sobre outra criatura do dono. Essa criatura é destruída."],
BloodRitual:['Ritual de Sangue',"Destrói uma criatura-alvo do conjurador. Ritual de Sangue causa X de dano a cada criatura do oponente, onde X é a vida da criatura destruída, mas não mais que {m}."],
KeeperofDeath:['Guardião da Morte',"Cada vez que uma criatura do oponente morre, Guardião da Morte aumenta em 1 o poder da Morte do dono."],
DrainSouls:['Drenar Almas',"Mata todas as criaturas. Drenar Almas cura a vida do conjurador em ⌈2 × o número de criaturas mortas ÷ 3⌉. Quando é conjurada, Drenar Almas é substituída pelo feitiço Fúria das Almas."],
MasterLich:['Mestre Lich',"Quando Mestre Lich é invocado, causa {d} de dano a cada criatura do oponente. Cada vez que Mestre Lich causa dano ao oponente, aumenta em 2 o poder da Morte do dono."],
Paladin:['Paladino',"Quando Paladino é invocado, cura {h} de vida de cada criatura do dono."],
Monk:['Monge',"Quando Monge morre, aumenta em 2 o poder Sagrado do dono."],
HolyGuard:['Guarda Sagrado',"Guarda Sagrado diminui em 1 todo o dano causado às criaturas vizinhas (mas nunca abaixo de 1)."],
DivineJustice:['Justiça Divina',"Justiça Divina cura {h} de vida de uma criatura-alvo do conjurador e causa {d} de dano a cada outra criatura."],
DivineIntervention:['Intervenção Divina',"Intervenção Divina aumenta em 2 os poderes de Fogo, Água, Ar e Terra do conjurador e depois cura {h} de vida do conjurador."],
WrathofGod:['Ira de Deus',"Ira de Deus causa {d} de dano a cada criatura do oponente e depois aumenta em 1 o poder Sagrado do conjurador para cada criatura do oponente que não morreu."],
Angel:['Anjo',"Quando Anjo é invocado, aumenta em 3 o poder Sagrado do dono."],
Archangel:['Arcanjo',"Quando Arcanjo é invocado, cura completamente cada criatura do dono."],
Overtime:['Hora Extra',"Hora Extra aumenta em 1 o poder Mecânico do conjurador."],
DwarvenRifleman:['Fuzileiro Anão',"Cada vez que o oponente invoca uma criatura, Fuzileiro Anão causa {d} de dano a essa criatura."],
DwarvenCraftsman:['Artesão Anão',"Artesão Anão aumenta em 1 o crescimento do poder Mecânico do dono."],
Ornithopter:['Ornitóptero',"No início do turno do dono, Ornitóptero causa {d} de dano a cada criatura do oponente."],
SteelGolem:['Golem de Aço',"Golem de Aço não sofre dano de feitiços nem de habilidades."],
Cannon:['Canhão',"No início do turno do dono, Canhão causa {d} de dano à criatura do oponente com mais vida."],
Cannonade:['Canhonada',"Canhonada causa {d} de dano a cada criatura do oponente."],
SteamTank:['Tanque a Vapor',"Quando Tanque a Vapor é invocado, causa {d} de dano a cada criatura do oponente."],
Madness:['Loucura',"Loucura causa a cada criatura do oponente dano igual ao ataque dela."],
PhantomWarrior:['Guerreiro Fantasma',"O dano causado a Guerreiro Fantasma é reduzido a 1."],
Hypnosis:['Hipnose',"As duas criaturas do oponente com maior ataque atacam imediatamente o próprio oponente."],
WallofReflection:['Muralha do Reflexo',"Cada vez que Muralha do Reflexo sofre dano, causa ao oponente a mesma quantidade de dano, mas não mais que a vida perdida por Muralha do Reflexo."],
SpectralAssassin:['Assassino Espectral',"Quando Assassino Espectral é invocado, causa {d} de dano ao oponente."],
SpectralMage:['Mago Espectral',"Quando Mago Espectral é invocado, causa a cada criatura do oponente dano igual a ⌈custo dessa criatura ÷ 3⌉."],
Oracle:['Oráculo',"No início do turno do dono, Oráculo causa ao oponente dano igual a ⌈poder de Ilusão do dono ÷ 3⌉."],
Hypnotist:['Hipnotizador',"Quando Hipnotizador é invocado, causa {d} de dano ao oponente e a cada criatura do oponente. Hipnotizador aumenta em 1 o crescimento do poder de Ilusão do dono."],
GoblinShaman:['Xamã Goblin',"Xamã Goblin aumenta em 1 o custo de todos os feitiços do oponente."],
Weakness:['Fraqueza',"Fraqueza diminui em 1 cada poder do oponente e depois causa {d} de dano ao oponente."],
DampingTower:['Torre Amortecedora',"Torre Amortecedora aumenta em 1 o custo de todas as cartas do oponente."],
AncientHorror:['Horror Ancestral',"Durante o ataque do oponente, cada criatura dele com custo menor que o poder de Controle do dono de Horror Ancestral não ataca."],
PoisonousCloud:['Nuvem Venenosa',"Nuvem Venenosa diminui em 1 todos os poderes do oponente e depois causa a cada criatura do oponente dano igual à metade da sua vida (arredondado para cima)."],
AncientWitch:['Bruxa Ancestral',"Quando Bruxa Ancestral é invocada, diminui em 2 cada poder do oponente."],
Mindstealer:['Ladrão de Mentes',"Cada vez que uma criatura na faixa oposta realiza seu ataque, ela causa o dano a si mesma em vez de a Ladrão de Mentes."],
AncientGiant:['Gigante Ancestral',"Quando Gigante Ancestral é invocado, o oponente perde o próximo turno."],
InsanianPeacekeeper:['Pacificador Insaniano',"No início do turno do dono, Pacificador Insaniano cura de 1 a 2 de vida do dono (jogue uma moeda)."],
InsanianBerserker:['Berserker Insaniano',"No início do turno do dono, Berserker Insaniano causa de 1 a 2 de dano ao oponente (jogue uma moeda)."],
DoomBolt:['Raio da Perdição',"Raio da Perdição causa {d} de dano a uma criatura aleatória do oponente."],
ChaoticWave:['Onda Caótica',"Onda Caótica causa de 1 a 4 de dano (jogue um d4) a cada criatura do oponente e depois cura de 1 a 4 de vida de cada criatura do conjurador."],
InsanianShaman:['Xamã Insaniano',"No início do turno do dono, Xamã Insaniano diminui em 2 um poder aleatório do oponente."],
InsanianLord:['Lorde Insaniano',"No início do turno do dono, Lorde Insaniano aumenta em 2 um poder aleatório do dono."],
InsanianCatapult:['Catapulta Insaniana',"No início do turno do dono, Catapulta Insaniana causa {d} de dano a uma criatura aleatória do oponente."],
InsanianKing:['Rei Insaniano',"No fim do turno do dono, Rei Insaniano coloca um Soldado 1/5 em uma faixa vazia aleatória."],
Lemure:['Lêmure',"Quando Lêmure morre, é substituído por um Lêmure Embaralhado 1/2."],
Explosion:['Explosão',"Destrói uma criatura-alvo do conjurador. Explosão causa {d} de dano à criatura na faixa oposta."],
PowerChains:['Correntes do Poder',"Correntes do Poder causa {d} de dano a uma criatura de Fogo, Água, Ar ou Terra do oponente e depois diminui em 3 esse poder do oponente."],
Ergodemon:['Ergodemônio',"Quando Ergodemônio morre, diminui em 1 cada poder do oponente."],
DemonQuartermaster:['Intendente Demônio',"Intendente Demônio aumenta em 1 o crescimento do poder Demoníaco do dono. Quando morre, é substituído por um Intendente Enfurecido 2/7."],
HellFire:['Fogo do Inferno',"Fogo do Inferno causa {d} de dano a cada criatura do oponente e depois aumenta em 1 o poder de Fogo do conjurador para cada criatura morta por este feitiço."],
Threeheadeddemon:['Demônio de Três Cabeças',"O ataque de Demônio de Três Cabeças causa dano ao oponente e a cada criatura do oponente. Quando morre, é substituído por um Demônio Apóstata 1/8."],
GreaterDemon:['Grande Demônio',"Quando Grande Demônio é invocado, causa ao oponente e a cada criatura do oponente dano igual a ⌈poder de Fogo do dono ÷ 3⌉, mas não mais que {m}."],
HealingSpray:['Jato Curativo',"Jato Curativo cura {h} de vida de uma criatura-alvo do conjurador e {e} de vida das criaturas vizinhas a ela."],
Fireball:['Bola de Fogo',"Bola de Fogo causa {d} de dano a uma criatura-alvo do oponente e {e} de dano às criaturas vizinhas a ela."],
StealEssence:['Roubar Essência',"Roubar Essência causa {d} de dano a uma criatura-alvo. Se a criatura morrer por este feitiço, o poder de Feitiçaria do conjurador aumenta em 4."],
Sacrifice:['Sacrifício',"Destrói uma criatura-alvo do conjurador. Sacrifício aumenta em 3 os poderes de Fogo, Água, Ar e Terra do conjurador."],
RitualofGlory:['Ritual da Glória',"Ritual da Glória cura completamente cada criatura do conjurador e depois aumenta em {a} o ataque delas até o fim do turno (exceto muralhas)."],
ManaBurn:['Queima de Mana',"Queima de Mana causa a cada criatura do oponente dano igual a ⌈maior poder do oponente ÷ 3⌉ e depois diminui em 3 esse poder do oponente."],
SonicBoom:['Estrondo Sônico',"Estrondo Sônico causa {d} de dano ao oponente e a cada criatura do oponente. Essas criaturas não atacam no próximo turno."],
Disintegrate:['Desintegrar',"Destrói uma criatura-alvo do oponente. Desintegrar causa {d} de dano a cada outra criatura do oponente."],
MagicHamster:['Hamster Mágico',"Quando Hamster Mágico é invocado, cura {h} de vida de cada criatura vizinha.\nHabilidade ativada (custo 3): Hamster Mágico cura 6 de vida de todas as criaturas do dono."],
Scorpion:['Escorpião',"Quando Escorpião é invocado, a criatura na faixa oposta não ataca no próximo turno.\nHabilidade ativada (custo 2): Escorpião causa 5 de dano a uma criatura-alvo do oponente."],
Wolverine:['Carcaju',"Habilidade ativada (custo 2): Carcaju cura-se completamente e ganha 2 pontos de crescimento (ataque = (6 + pontos) ÷ 3, arredondado)."],
EnergyBeast:['Besta de Energia',"Habilidade ativada (custo 1): Besta de Energia aumenta em 1 os poderes de Fogo, Água, Ar e Terra do dono."],
DeathFalcon:['Falcão da Morte',"Habilidade ativada (custo 1): Falcão da Morte move-se para uma faixa vazia alvo e causa 1 de dano a cada criatura do oponente."],
WhiteElephant:['Elefante Branco',"Todo o dano que seria causado ao dono é causado a Elefante Branco.\nHabilidade ativada (custo 0): Elefante Branco aumenta em 1 o poder de Besta do dono."],
Basilisk:['Basilisco',"No fim do turno do dono, Basilisco causa 1 de dano a cada criatura do oponente com 2 ou menos de vida.\nHabilidade ativada (custo 0): causa 2 de dano a uma criatura-alvo."],
AncientDragon:['Dragão Ancestral',"Quando Dragão Ancestral é invocado, aumenta em 1 cada poder do dono.\nHabilidade ativada (custo 3): Dragão Ancestral causa 3 de dano ao oponente e a cada criatura do oponente."],
NaturalHealing:['Cura Natural',"Hamster Mágico cura {h} de vida de todas as criaturas do dono."],
Poison:['Veneno',"Escorpião causa {d} de dano a uma criatura-alvo do oponente."],
Enrage:['Enfurecer',"Carcaju cura-se completamente e ganha 2 pontos de crescimento."],
PumpEnergy:['Impulso de Energia',"Besta de Energia aumenta em 1 os poderes de Fogo, Água, Ar e Terra do dono."],
MoveFalcon:['Mover Falcão',"Falcão da Morte move-se para uma faixa vazia alvo e causa {d} de dano a cada criatura do oponente."],
Trumpet:['Trombeta',"Elefante Branco aumenta em 1 o poder de Besta do dono."],
Gaze:['Olhar',"Causa {d} de dano a uma criatura-alvo."],
BreatheFire:['Sopro de Fogo',"Dragão Ancestral causa {d} de dano ao oponente e a cada criatura do oponente."],
Rescueoperation:['Operação Resgate',"Move uma criatura-alvo para uma faixa vazia aleatória. Se a criatura for do conjurador, Operação Resgate cura {h} de vida dela."],
GoblinHero:['Herói Goblin',"O ataque de Herói Goblin aumenta em 1 para cada criatura vizinha. Cada vez que o oponente invoca uma criatura na faixa oposta, Herói Goblin move-se para uma faixa vazia aleatória."],
GoblinSaboteur:['Sabotador Goblin',"Cada vez que Sabotador Goblin causa dano ao oponente, o oponente perde a carta mais barata de um tipo de poder aleatório."],
ArmyofRats:['Exército de Ratos',"Exército de Ratos causa {d} de dano a cada criatura do oponente e depois causa {d} de dano a uma criatura aleatória do conjurador."],
PortalJumper:['Saltador de Portais',"No fim do turno do dono, Saltador de Portais atordoa a criatura na faixa oposta (ela não ataca por um turno) e depois move-se para uma faixa aleatória."],
GoblinLooter:['Saqueador Goblin',"Cada vez que qualquer criatura morre, Saqueador Goblin aumenta em 1 um poder aleatório do dono."],
GoblinRaider:['Invasor Goblin',"Quando Invasor Goblin é invocado, coloca dois outros Invasores Goblin em faixas vazias aleatórias."],
Ratmaster:['Mestre dos Ratos',"No início do turno do dono, Mestre dos Ratos causa {d} de dano a cada criatura do oponente e diminui em 3 um poder aleatório do dono."],
CrazySquirrel:['Esquilo Louco',"Quando Esquilo Louco é invocado, causa {d} de dano à criatura na faixa oposta."],
ForestWolf:['Lobo da Floresta',"Lobo da Floresta deve ser invocado sobre o Coelho Mágico. O Coelho Mágico é morto. O ataque de Lobo da Floresta é igual ao ataque do Coelho morto."],
VindictiveRaccoon:['Guaxinim Vingativo',"Quando Guaxinim Vingativo é invocado, causa ao oponente dano igual ao ataque da criatura na faixa oposta."],
EnragedBeaver:['Castor Enfurecido',"Quando Castor Enfurecido é invocado, causa X de dano ao oponente e a cada criatura do oponente, onde X é o ataque do Coelho Mágico."],
RitualoftheForest:['Ritual da Floresta',"Ritual da Floresta cura X+{h} de vida do conjurador e de cada criatura do conjurador, onde X é o ataque do Coelho Mágico."],
TreefolkProtector:['Protetor Arbóreo',"Protetor Arbóreo diminui em 1 o dano causado pelos feitiços do oponente ao dono e às criaturas do dono."],
BeeQueen:['Abelha-Rainha',"Quando Abelha-Rainha é invocada, coloca um Soldado Abelha 1/3 em cada faixa vizinha vazia. Quando Abelha-Rainha ou um Soldado Abelha morre, causa {d} de dano ao oponente."],
AngryAngryBear:['Urso Zangadíssimo',"Cada vez que Urso Zangadíssimo sofre dano, ganha 1 ponto de crescimento (ataque = (5 + pontos) ÷ 3, arredondado)."],
ChronoHunter:['Caçador Cronal',"Cada vez que Caçador Cronal mata uma criatura do oponente, aumenta em 2 o poder do Tempo do dono."],
Timeblazer:['Incendiário do Tempo',"Quando Incendiário do Tempo é invocado, cada criatura vizinha ataca o oponente neste turno, em vez da criatura na faixa oposta."],
Hasten:['Acelerar',"Uma criatura-alvo do conjurador com ataque {m} ou menos ataca imediatamente o oponente e todas as criaturas do oponente."],
TimeStop:['Parar o Tempo',"Parar o Tempo causa {d} de dano a cada criatura do oponente e faz o oponente perder o próximo turno."],
Timeweaver:['Tecelão do Tempo',"Quando Tecelão do Tempo é invocado, o dono pode conjurar um feitiço adicional neste turno. Tecelão do Tempo diminui em 1 o custo dos feitiços do dono."],
PriestessofMoments:['Sacerdotisa dos Instantes',"Sacerdotisa dos Instantes realiza um ataque adicional em cada turno do dono e permite que as outras criaturas do dono ataquem no turno em que entram em jogo."],
ChronoEngine:['Motor Cronal',"Motor Cronal permite ao dono usar uma carta adicional por turno. Cada vez que o dono perde um turno, Motor Cronal aumenta em 1 o poder do Tempo do dono."],
TimeDragon:['Dragão do Tempo',"Quando Dragão do Tempo é invocado, o dono pode usar uma carta adicional neste turno. Dragão do Tempo ataca no turno em que entra em jogo."],
Crusader:['Cruzado',"Quando Cruzado é invocado, cura {h} de vida de cada criatura do dono."],
HolyAvenger:['Vingador Sagrado',"Cada vez que uma criatura vizinha morre, Vingador Sagrado ganha 2 pontos de crescimento (ataque = (4 + pontos) ÷ 3, arredondado)."],
Templar:['Templário',"Cada vez que o dono invoca uma criatura em uma faixa vizinha, Templário causa {d} de dano ao oponente."],
DivineMeddling:['Interferência Divina',"Interferência Divina aumenta em 2 os poderes de Fogo, Água, Ar e Terra do conjurador e depois causa {d} de dano ao oponente."],
RageofGod:['Ira Divina',"Ira Divina causa {d} de dano a cada criatura do oponente e depois causa {e} de dano ao oponente para cada criatura do oponente que não morreu."],
AngelofWar:['Anjo da Guerra',"Quando Anjo da Guerra é invocado, causa {d} de dano a cada criatura do oponente e cura {h} de vida de cada criatura do dono."],
BloodBoil:['Sangue Fervente',"Sangue Fervente causa {d} de dano a cada criatura do oponente e depois aumenta em 1 o poder de Sangue do dono para cada criatura morta por este feitiço."],
Ghoul:['Carniçal',"Cada vez que uma criatura do oponente morre, Carniçal ganha 1 ponto de crescimento (ataque = (4 + pontos) ÷ 3, arredondado)."],
DevotedServant:['Servo Devoto',"No início do turno do dono, Servo Devoto ganha 1 ponto de crescimento (ataque = (1 + pontos) ÷ 3, arredondado, no mínimo 1). Quando Servo Devoto morre, aumenta o poder de Sangue do dono em quantidade igual ao seu ataque."],
VampireMystic:['Místico Vampiro',"Cada vez que o oponente sofre dano, o ataque de Místico Vampiro aumenta em 1 até o fim do turno."],
Justicar:['Justiceiro',"A criatura oposta sofre o dobro de dano de todas as fontes. Enquanto Justiceiro está livre, todo o dano causado ao oponente aumenta em 1."],
Chastiser:['Castigador',"Cada vez que o dono sofre dano, o ataque de Castigador aumenta em 1 até depois do seu próximo ataque."],
VampireElder:['Ancião Vampiro',"Quando Ancião Vampiro é invocado, coloca um Iniciado 2/5 em cada faixa vizinha vazia. Enquanto Ancião Vampiro estiver em jogo, os Iniciados não sofrem dano."],
MagisterofBlood:['Magíster de Sangue',"Quando Magíster de Sangue é invocado, causa {d} de dano ao oponente e a cada criatura bloqueada do oponente."],
Fanatic:['Fanático',"Fanático sofre o dobro de dano dos feitiços do oponente."],
CalltoAncientSpirits:['Chamado dos Espíritos Antigos',"Chamado dos Espíritos Antigos causa {d} de dano a cada criatura do oponente e depois causa {e} de dano a cada criatura do conjurador."],
Zealot:['Zelote',"No início do turno do dono, Zelote ganha 2 pontos de crescimento (ataque = (3 + pontos) ÷ 3, arredondado). Cada vez que Zelote causa dano, perde a mesma quantidade de vida."],
MonumenttoRage:['Monumento à Fúria',"As criaturas do dono realizam um ataque adicional a cada turno. Cada vez que uma criatura do dono causa dano ao atacar, Monumento à Fúria perde a mesma quantidade de vida."],
CursedUnicorn:['Unicórnio Maldito',"Enquanto Unicórnio Maldito está bloqueado, perde {d} de vida a cada turno, mas todo o dano de feitiços causado a ele é redirecionado à criatura oposta."],
BlindProphet:['Profeta Cego',"Profeta Cego aumenta em 1 o crescimento dos poderes de Fogo, Água, Ar e Terra do dono e diminui em 1 o crescimento do poder de Adoração do dono."],
Reaver:['Saqueador',"Todo o dano que seria causado às outras criaturas do dono é redirecionado a Saqueador. Enquanto Saqueador estiver em jogo, o dono não pode conjurar feitiços."],
GreaterBargul:['Grande Bargul',"Quando Grande Bargul é invocado, causa {d} de dano a cada outra criatura. No início do turno do dono, Grande Bargul causa 1 de dano ao dono."],
GolemsFrenzy:['Frenesi do Golem',"Frenesi do Golem causa {d} de dano a cada criatura do oponente. Para cada criatura morta por este feitiço, o ataque do Golem aumenta em 1 até o fim do turno."],
GuardianStatue:['Estátua Guardiã',"Estátua Guardiã não sofre dano até realizar seu primeiro ataque."],
GolemsJustice:['Justiça do Golem',"Justiça do Golem causa {d} de dano a cada criatura do oponente e depois cura {h} de vida das criaturas vizinhas ao Golem."],
ArmyUpgrade:['Melhoria do Exército',"Melhoria do Exército cura {h} de vida de cada criatura do conjurador. O Golem ganha 2 pontos de crescimento permanentes (ataque = (3 + pontos) ÷ 3, arredondado); os pontos permanecem mesmo que o Golem morra."],
GolemInstructor:['Instrutor de Golens',"O ataque é igual a ⌈número de criaturas do dono ÷ 3⌉.\nInstrutor de Golens dá 2 pontos de crescimento ao Golem enquanto estiver em jogo."],
DarkSculptor:['Escultor Sombrio',"Quando Escultor Sombrio é invocado, causa X de dano a cada criatura do oponente, onde X é ⌈número de criaturas em jogo ÷ 3⌉."],
GolemGuide:['Guia de Golens',"Quando Guia de Golens é invocado, troca de posição com o Golem e dá 3 pontos de crescimento ao Golem até o fim do turno."],
GolemHandler:['Adestrador de Golens',"Enquanto Adestrador de Golens estiver em jogo, o Golem realiza um ataque adicional em cada turno do dono."],
RageofSouls:['Fúria das Almas',"Causa ({d} + ⌈poder da Morte do conjurador ÷ 3⌉) de dano a cada criatura do oponente. O conjurador ganha ⌈2 × o número de criaturas mortas por este feitiço ÷ 3⌉ de vida."],
ScrambledLemure:['Lêmure Embaralhado',""],
EnragedQuartermaster:['Intendente Enfurecido',""],
DemonApostate:['Demônio Apóstata',"No início do turno do dono, Demônio Apóstata cura {h} de vida do dono e de cada criatura do dono."],
MagicRabbit:['Coelho Mágico',"A cada turno, o Eremita Louco invoca o Coelho Mágico como habilidade passiva da classe. Só pode haver um Coelho Mágico em jogo. No início do turno do dono, Coelho Mágico ganha 1 ponto de crescimento (ataque = (1 + pontos) ÷ 3, arredondado, no mínimo 1)."],
BeeSoldier:['Soldado Abelha',"Quando Soldado Abelha morre, causa {d} de dano ao oponente."],
Initiate:['Iniciado',"Enquanto Ancião Vampiro estiver em jogo, os Iniciados não sofrem dano."],
Golem:['Golem',"Golem não sofre dano de feitiços nem de habilidades. Quando Golem morre, é colocado em outra faixa vazia aleatória (com vida cheia) e o dono perde 3 de vida. Ataque = (3 + pontos de crescimento) ÷ 3, arredondado."],
ForestSpider:['Aranha da Floresta',""],
InsanianSoldier:['Soldado Insaniano',""]
};
const PT_KIND = { creature: ['Criatura', 'f'], spell: ['Feitiço', 'm'] };
const PT_SCH = { Fire:['de Fogo','de Fogo'], Water:['de Água','de Água'], Air:['de Ar','de Ar'], Earth:['de Terra','de Terra'],
  Death:['da Morte','da Morte'], Holy:['Sagrada','Sagrado'], Mechanical:['Mecânica','Mecânico'], Illusion:['de Ilusão','de Ilusão'],
  Control:['de Controle','de Controle'], Chaos:['do Caos','do Caos'], Demonic:['Demoníaca','Demoníaco'], Sorcery:['de Feitiçaria','de Feitiçaria'],
  Beast:['Bestial','Bestial'], Goblin:['Goblin','Goblin'], Forest:['da Floresta','da Floresta'], Time:['do Tempo','do Tempo'],
  Blood:['de Sangue','de Sangue'], Cult:['do Culto','do Culto'], Golem:['de Golem','de Golem'], Other:['','']};
const PT_ABIL = { "Hamster's Ability":'Habilidade do Hamster', "Scorpion's Ability":'Habilidade do Escorpião', "Wolverine's Ability":'Habilidade do Carcaju',
  "Energy Beast's Ability":'Habilidade da Besta de Energia', "Falcon's Ability":'Habilidade do Falcão', "Elephant's Ability":'Habilidade do Elefante',
  "Basilisk's Ability":'Habilidade do Basilisco', "Dragon's Ability":'Habilidade do Dragão', "Goblin's Spell":'Feitiço Goblin' };
function ptType(en) {
  const tok = / · Token$/.test(en); const b = en.replace(/ · Token$/, '');
  let r;
  if (PT_ABIL[b]) r = PT_ABIL[b];
  else { const m = b.match(/^(?:(\w+) )?(Creature|Spell)$/); if (!m) r = b; else { const k = m[2] === 'Creature' ? ['Criatura', 0] : ['Feitiço', 1]; const s = m[1] ? PT_SCH[m[1]][k[1]] : ''; r = k[0] + (s ? ' ' + s : ''); } }
  return r + (tok ? ' · Ficha' : '');
}

CARDS.forEach(k => { const t = PT[k.id]; k.en = k.name; k.textEn = k.text; k.typeEn = k.type; if (t) { k.name = t[0]; k.text = t[1]; } k.type = ptType(k.type); });

const DYN = {"FireElemental":{"t":"O ataque é igual a {v}.\nQuando Elemental de Fogo é invocado, causa {d} de dano ao oponente e a cada criatura do oponente. Elemental de Fogo aumenta em 1 o crescimento do poder de Fogo do dono.","c":{"pow":"Fire"},"f":"1 a cada 3 de poder de Fogo do dono, arredondado para cima"},"WaterElemental":{"t":"O ataque é igual a {v}.\nQuando Elemental de Água é invocado, cura {h} de vida do dono. Elemental de Água aumenta em 1 o crescimento do poder de Água do dono.","c":{"pow":"Water"},"f":"1 a cada 3 de poder de Água do dono, arredondado para cima"},"AirElemental":{"t":"O ataque é igual a {v}.\nQuando Elemental de Ar é invocado, causa {d} de dano ao oponente. Elemental de Ar aumenta em 1 o crescimento do poder de Ar do dono.","c":{"pow":"Air"},"f":"1 a cada 3 de poder de Ar do dono, arredondado para cima"},"EarthElemental":{"t":"O ataque é igual a {v}.\nElemental de Terra aumenta em 1 o crescimento do poder de Terra do dono.","c":{"pow":"Earth"},"f":"1 a cada 3 de poder de Terra do dono, arredondado para cima"},"Armageddon":{"t":"Armagedom causa {v} de dano ao oponente e a cada criatura.","c":{"b":"d","pow":"Fire"},"f":"{d} + 1 a cada 3 de poder de Fogo do conjurador, arredondado para cima"},"LightningBolt":{"t":"Raio causa {v} de dano ao oponente.","c":{"b":"d","pow":"Air"},"f":"{d} + 1 a cada 3 de poder de Ar do conjurador, arredondado para cima"},"RageofSouls":{"t":"Causa {v} de dano a cada criatura do oponente. O conjurador ganha 2 de vida a cada 3 criaturas mortas por este feitiço.","c":{"b":"d","pow":"Death"},"f":"{d} + 1 a cada 3 de poder da Morte do conjurador, arredondado para cima"},"Rejuvenation":{"t":"Rejuvenescimento cura {v} de vida do conjurador.","c":{"pow":"Earth","mul":2},"f":"2 a cada 3 de poder de Terra do conjurador, arredondado para cima"},"DrainSouls":{"t":"Mata todas as criaturas. Drenar Almas cura {v} de vida do conjurador. Quando é conjurada, Drenar Almas é substituída pelo feitiço Fúria das Almas.","c":{"cnt":"all","mul":2},"f":"2 a cada 3 criaturas mortas, arredondado para cima"},"ManaBurn":{"t":"Queima de Mana causa {v} de dano a cada criatura do oponente e depois diminui em 3 o maior poder do oponente.","c":{"pow":"max","who":"opp"},"f":"1 a cada 3 do maior poder do oponente, arredondado para cima"},"FaerieSage":{"t":"Quando Sábio das Fadas é invocado, cura {v} de vida do dono.","c":{"pow":"Earth","cap":"m"},"f":"1 a cada 3 de poder de Terra do dono, máximo {m}"},"Oracle":{"t":"No início do turno do dono, Oráculo causa {v} de dano ao oponente.","c":{"pow":"Illusion"},"f":"1 a cada 3 de poder de Ilusão do dono, arredondado para cima"},"GreaterDemon":{"t":"Quando Grande Demônio é invocado, causa {v} de dano ao oponente e a cada criatura do oponente.","c":{"pow":"Fire","cap":"m"},"f":"1 a cada 3 de poder de Fogo do dono, máximo {m}"},"GolemInstructor":{"t":"O ataque é igual a {v}.\nInstrutor de Golens dá 2 pontos de crescimento ao Golem enquanto estiver em jogo.","c":{"cnt":"own","self":1},"f":"1 a cada 3 criaturas do dono, arredondado para cima"},"DarkSculptor":{"t":"Quando Escultor Sombrio é invocado, causa {v} de dano a cada criatura do oponente.","c":{"cnt":"all","self":1},"f":"1 a cada 3 criaturas em jogo, arredondado para cima"},"Wolverine":{"t":"Habilidade ativada (custo 2): Carcaju cura-se completamente e ganha 2 pontos de crescimento.","f":"ataque = (6 + pontos de crescimento) ÷ 3, arredondado","pts":1},"AngryAngryBear":{"t":"Cada vez que Urso Zangadíssimo sofre dano, ganha 1 ponto de crescimento.","f":"ataque = (5 + pontos de crescimento) ÷ 3, arredondado","pts":1},"HolyAvenger":{"t":"Cada vez que uma criatura vizinha morre, Vingador Sagrado ganha 2 pontos de crescimento.","f":"ataque = (4 + pontos de crescimento) ÷ 3, arredondado","pts":1},"Ghoul":{"t":"Cada vez que uma criatura do oponente morre, Carniçal ganha 1 ponto de crescimento.","f":"ataque = (4 + pontos de crescimento) ÷ 3, arredondado","pts":1},"DevotedServant":{"t":"No início do turno do dono, Servo Devoto ganha 1 ponto de crescimento. Quando Servo Devoto morre, aumenta o poder de Sangue do dono em quantidade igual ao seu ataque.","f":"ataque = (1 + pontos de crescimento) ÷ 3, arredondado, no mínimo 1","pts":1},"Zealot":{"t":"No início do turno do dono, Zelote ganha 2 pontos de crescimento. Cada vez que Zelote causa dano, perde a mesma quantidade de vida.","f":"ataque = (3 + pontos de crescimento) ÷ 3, arredondado","pts":1},"MagicRabbit":{"t":"A cada turno, o Eremita Louco invoca o Coelho Mágico como habilidade passiva da classe. Só pode haver um Coelho Mágico em jogo. No início do turno do dono, Coelho Mágico ganha 1 ponto de crescimento.","f":"ataque = (1 + pontos de crescimento) ÷ 3, arredondado, no mínimo 1","pts":1},"Golem":{"t":"Golem não sofre dano de feitiços nem de habilidades. Quando Golem morre, é colocado em outra faixa vazia aleatória (com vida cheia) e o dono perde 3 de vida.","f":"ataque = (3 + pontos de crescimento) ÷ 3, arredondado","pts":0},"ArmyUpgrade":{"t":"Melhoria do Exército cura {h} de vida de cada criatura do conjurador. O Golem ganha 2 pontos de crescimento permanentes; os pontos permanecem mesmo que o Golem morra."}};

const SPEC = { SCHOOLS, POWER, ELEMENTS, CARDS, BY_ID, CLASSES, fill, DYN };
if (typeof module !== 'undefined' && module.exports) module.exports = SPEC;
root.SPEC = SPEC;
})(typeof window !== 'undefined' ? window : globalThis);
