import {TILES,remaining,finish,scoreMove} from './scoring.mjs';

export function normalizeWord(value) {
 return String(value).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toUpperCase().replace(/[^A-Z]/g,'');
}
export function parseTiles(value) {
 const raw=String(value).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toUpperCase().replace(/[ ,;\s]/g,'');
 if(!/^[A-Z?]*$/.test(raw)||raw.length>7) throw new Error('Saisissez au maximum sept lettres (joker : ?).');
 return [...raw];
}
export function newGame(names) {
 const players=names.map(n=>n.trim());
 if(players.length<2||players.length>4||players.some(n=>!n)||new Set(players.map(n=>n.toLowerCase())).size!==players.length) throw new Error('Choisissez 2 à 4 prénoms différents.');
 return {id:Date.now().toString(36),date:new Date().toISOString(),players,turns:[],result:null};
}
export function summarize(game) {
 const scores=game.players.map(()=>0),placed=[];
 let complete=true;
 for(const turn of game.turns){
  scores[turn.player]+=turn.points;
  if(turn.tiles===null) complete=false;else placed.push(...turn.tiles);
 }
 return {scores,placed,stock:remaining(placed),complete,active:game.turns.length%game.players.length};
}
export function addTurn(game,turn) {
 if(game.result) throw new Error('La partie est terminée.');
 if(!Number.isSafeInteger(turn.points)||turn.points<0||turn.points>9999) throw new Error('Score invalide.');
 if(turn.tiles!==null&&(!Array.isArray(turn.tiles)||turn.tiles.length>7)) throw new Error('Jetons invalides.');
 const next={...game,turns:[...game.turns,{...turn,player:summarize(game).active}]};
 summarize(next);
 return next;
}
// Shared references in secondary words are indexes into the primary word.
export function isOpeningMove(game) {
 return game.turns.every(t=>Array.isArray(t.tiles)&&t.tiles.length===0&&['Passe','Échange'].includes(t.label));
}
export function calculateWords(primary,secondary=[],{opening=false}={}) {
 if(primary.length<2) throw new Error('Saisissez un mot principal d’au moins deux lettres.');
 const cells=primary.map((c,i)=>({...c,id:'p'+i}));
 if(opening){
  if(cells.some(c=>!c.fresh)||secondary.length)throw new Error('Le premier mot doit être entièrement nouveau, sans mot croisé.');
  const premium=cells.filter(c=>(c.wordMultiplier??1)>1);
  if(premium.length>1||premium.some(c=>c.wordMultiplier!==2||(c.letterMultiplier??1)!==1))throw new Error('Seule la case centrale compte double au premier coup.');
  if(!premium.length){
   const center=cells.find(c=>(c.letterMultiplier??1)===1);
   if(!center)throw new Error('Laissez une lettre sans prime pour la case centrale.');
   center.wordMultiplier=2;
  }
 }
 const words=[cells,...secondary.map(word=>{
  const used=new Set();
  return word.map(c=>{
   if(c.ref==null)return {tile:c.blank?'?':c.letter,fresh:false};
   const target=cells[c.ref];
   if(!target||!target.fresh||target.letter!==c.letter||used.has(c.ref))throw new Error('Association de lettre croisée invalide.');
   used.add(c.ref);return target;
  });
 })];
 if(words.slice(1).some(w=>w.length<2||!w.some(c=>c.fresh)))throw new Error('Chaque mot secondaire doit utiliser au moins un nouveau jeton.');
 const points=scoreMove(words);
 return {points,tiles:cells.filter(c=>c.fresh).map(c=>c.tile),label:[primary.map(c=>c.letter).join(''),...secondary.map(w=>w.map(c=>c.letter).join(''))].join(' / ')};
}
export function closeGame(game,racks,finisher=null) {
 const {scores,placed,stock,complete}=summarize(game);
 if(racks.length!==scores.length||racks.some(r=>r.length>7))throw new Error('Chevalets invalides.');
 if(finisher!==null&&(!Number.isInteger(finisher)||!racks[finisher]||racks[finisher].length))throw new Error('Le joueur qui termine doit avoir un chevalet vide.');
 const leftover=remaining([...placed,...racks.flat()]);
 let adjustments;
 if(complete){
  const bag=Object.entries(leftover).flatMap(([t,n])=>Array(n).fill(t));
  adjustments=finish({scores,placed,racks,bag,finisher});
 }else{
  // Unknown played tiles: verify upper bounds but do not infer the bag.
  const costs=racks.map(r=>r.reduce((s,t)=>s+TILES[t][1],0));
  adjustments=scores.map((score,i)=>{const adjustment=i===finisher?costs.reduce((a,b)=>a+b,0):-costs[i];return{score,adjustment,total:score+adjustment};});
 }
 return {...game,result:{racks,finisher,adjustments,complete}};
}


// A perpendicular word intersects the main line at exactly one newly placed tile.
// Equal letters are candidate intersections, not necessarily the same physical tile.
export function crossCandidates(primary,secondary) {
 return secondary.flatMap((c,i)=>primary.flatMap((p,k)=>p.fresh&&p.letter===c.letter?[{i,k,letter:c.letter}]:[]));
}
export function resolveCross(primary,secondary) {
 const candidates=crossCandidates(primary,secondary);
 const selected=candidates.find(({i,k})=>secondary[i].chosen&&secondary[i].ref===k);
 const match=selected||(candidates.length===1?candidates[0]:null);
 return secondary.map((c,i)=>({...c,ref:match?.i===i?match.k:null,chosen:!!selected&&selected.i===i,...(match?.i===i?{blank:false}:{})}));
}
// Locate a previously placed complete word inside its extension (prefix and/or suffix).
export function extensionOffsets(oldWord,newWord) {
 const old=normalizeWord(oldWord),next=normalizeWord(newWord);
 if(old.length<2||next.length<=old.length||next.length>15||next.length-old.length>7)return [];
 return Array.from({length:next.length-old.length+1},(_,i)=>i).filter(i=>next.slice(i,i+old.length)===old);
}
