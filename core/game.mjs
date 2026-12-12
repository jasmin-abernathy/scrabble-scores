import {TILES,remaining,finish,scoreMove} from './scoring.mjs';

export function normalizeWord(value) {
 return String(value).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toUpperCase().replace(/[^A-Z]/g,'');
}
export function parseTiles(value) {
 const raw=String(value).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toUpperCase().replace(/[ ,;\s]/g,'');
 if(!/^[A-Z?]*$/.test(raw)||raw.length>7) throw new Error('Enter up to seven letters (blank: ?).');
 return [...raw];
}
export function profileKey(name) {
 return name.trim().normalize('NFC').toLocaleLowerCase('en');
}
export function registerProfiles(profiles,names) {
 const result=[];
 for(const name of [...profiles,...names]){
  const value=name.trim();
  if(value&&!result.some(p=>profileKey(p)===profileKey(value)))result.push(value);
 }
 return result;
}
export function restoreProfiles(saved) {
 // Only migrate historical names if no explicit profile directory exists.
 return Array.isArray(saved.profiles)?registerProfiles(saved.profiles,[]):registerProfiles([],saved.games.flatMap(g=>g.players));
}
export function setPersonalName(data,name) {
 const value=name.trim();
 if(value.length>40)throw new Error('The name or nickname must be at most 40 characters.');
 const profiles=registerProfiles(data.profiles,value?[value]:[]);
 return {...data,profiles,selfName:value?(profiles.find(p=>profileKey(p)===profileKey(value))??value):''};
}
export function suggestedPlayers(data) {
 const names=[...data.names];
 while(names.length<2)names.push('');
 const own=data.selfName||'';
 if(own&&!names.some(n=>profileKey(n)===profileKey(own))){
  const empty=names.findIndex(n=>!n.trim());
  names[empty<0?0:empty]=own;
 }
 return names;
}
export function forgetProfile(data,name) {
 const key=profileKey(name);
 return {...data,profiles:data.profiles.filter(p=>profileKey(p)!==key),names:data.names.map(p=>profileKey(p)===key?'':p),selfName:profileKey(data.selfName||'')===key?'':data.selfName||''};
}
export function newGame(names) {
 const players=names.map(n=>n.trim());
 if(players.length<2||players.length>4||players.some(n=>!n)||new Set(players.map(n=>n.toLowerCase())).size!==players.length) throw new Error('Choose 2 to 4 different player names.');
 return {id:Date.now().toString(36),date:new Date().toISOString(),players,turns:[],result:null};
}
export function summarize(game) {
 const scores=game.players.map(()=>0),placed=[];
 let complete=true, countsKnown=true,bag=Object.values(TILES).reduce((sum,[n])=>sum+n,0)-7*game.players.length, racks=game.players.map(()=>7), placedCounts=game.players.map(()=>0), passes=0, finisher=null;
 for(const turn of game.turns){
  scores[turn.player]+=turn.points+(turn.challengeBonus||0);
  if(turn.tiles===null) complete=false;else placed.push(...turn.tiles);
  for(const penalty of turn.penalties||[])scores[penalty.player]-=penalty.points;
  const n=turn.tiles?.length??turn.tileCount;
  passes=turn.points===0?passes+1:0;
  if(!Number.isInteger(n)){countsKnown=false;continue;}
  placedCounts[turn.player]+=n;
  if(countsKnown){
   if(n<0||n>racks[turn.player]||finisher!==null&&n>0)throw new Error('Tile count is incompatible with the rack.');
   racks[turn.player]-=n;
   const draw=Math.min(bag,7-racks[turn.player]);bag-=draw;racks[turn.player]+=draw;
   if(!racks[turn.player]&&bag===0)finisher=turn.player;
  }
 }
 return {scores,placed,stock:remaining(placed),complete,countsKnown,bag:countsKnown?bag:null,rackCounts:countsKnown?racks:null,placedCounts,finisher:countsKnown?finisher:null,blocked:passes>=6,active:game.turns.length%game.players.length};
}
export function addTurn(game,turn) {
 if(game.result||summarize(game).finisher!==null) throw new Error('The game is over: confirm the racks or challenge the last play.');
 if(!Number.isSafeInteger(turn.points)||turn.points<0||turn.points>9999) throw new Error('Invalid score.');
 if(turn.tiles!==null&&(!Array.isArray(turn.tiles)||turn.tiles.length>7)) throw new Error('Invalid tiles.');
 if(turn.tileCount!=null&&(!Number.isInteger(turn.tileCount)||turn.tileCount<0||turn.tileCount>7||turn.tiles!==null&&turn.tiles.length!==turn.tileCount))throw new Error('Invalid tile count.');
 const next={...game,turns:[...game.turns,{...turn,player:summarize(game).active}]};
 summarize(next);
 return next;
}
// Shared references in secondary words are indexes into the primary word.
export function isOpeningMove(game) {
 return game.turns.every(t=>Array.isArray(t.tiles)&&t.tiles.length===0&&['Pass','Exchange','Rejected play'].includes(t.label));
}
export function calculateWords(primary,secondary=[],{opening=false}={}) {
 if(primary.length<2) throw new Error('Enter a main word of at least two letters.');
 const cells=primary.map((c,i)=>({...c,id:'p'+i}));
 if(opening){
  if(cells.some(c=>!c.fresh)||secondary.length)throw new Error('The first word must use only new tiles, with no crossword.');
  const premium=cells.filter(c=>(c.wordMultiplier??1)>1);
  if(premium.length>1||premium.some(c=>c.wordMultiplier!==2||(c.letterMultiplier??1)!==1))throw new Error('Only the centre square can double the first word.');
  if(!premium.length){
   const center=cells.find(c=>(c.letterMultiplier??1)===1);
   if(!center)throw new Error('Leave a tile without another premium for the centre square.');
   center.wordMultiplier=2;
  }
 }
 const words=[cells,...secondary.map(word=>{
  const used=new Set();
  return word.map(c=>{
   if(c.ref==null)return {tile:c.blank?'?':c.letter,fresh:false};
   const target=cells[c.ref];
   if(!target||!target.fresh||target.letter!==c.letter||used.has(c.ref))throw new Error('Invalid crossword intersection.');
   used.add(c.ref);return target;
  });
 })];
 if(words.slice(1).some(w=>w.length<2||!w.some(c=>c.fresh)))throw new Error('Each additional word must use at least one new tile.');
 const points=scoreMove(words);
 return {points,tiles:cells.filter(c=>c.fresh).map(c=>c.tile),words:words.map((w,i)=>({text:(i?secondary[i-1]:primary).map(c=>c.letter).join(''),tiles:w.map(c=>c.tile),replaces:i?secondary[i-1][0]?.replaces:primary[0]?.replaces})),label:[primary.map(c=>c.letter).join(''),...secondary.map(w=>w.map(c=>c.letter).join(''))].join(' / ')};
}
export function closeGame(game,racks,finisher=null) {
 const {scores,placed,stock,complete,countsKnown,rackCounts,bag}=summarize(game);
 if(countsKnown&&(racks.some((r,i)=>r.length!==rackCounts[i])||finisher!==null&&bag!==0))throw new Error('The racks or bag do not match the tracked tile counts.');
 if(racks.length!==scores.length||racks.some(r=>r.length>7))throw new Error('Invalid racks.');
 if(finisher!==null&&(!Number.isInteger(finisher)||!racks[finisher]||racks[finisher].length))throw new Error('The player going out must have an empty rack.');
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
 return secondary.flatMap((c,i)=>secondary[0]?.allowedIndex!=null&&secondary[0].allowedIndex!==i?[]:primary.flatMap((p,k)=>p.fresh&&p.letter===c.letter?[{i,k,letter:c.letter}]:[]));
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

// History is a list of known words, not a coordinate map. References identify
// individual occurrences; an explicitly completed word replaces its old entry.
export function knownWords(game){
 const entries=[];
 for(const [t,turn] of game.turns.entries()){
  const words=turn.words||(!turn.tiles?.length||!/^([A-Z]{2,15})( \/ [A-Z]{2,15})*$/.test(turn.label||'')?[]:turn.label.split(' / ').map(text=>({text,tiles:null})));
  for(const [i,w] of words.entries()){
   if(w.replaces){const p=entries.findIndex(e=>e.id===w.replaces);if(p>=0)entries.splice(p,1);}
   entries.push({...w,id:t+'-'+i});
  }
 }
 return entries;
}
export function boardConnections(game,word){
 return knownWords(game).flatMap(w=>[...word].flatMap((letter,i)=>[...w.text].flatMap((l,j)=>l===letter?[{id:w.id,text:w.text,i,j,letter,tile:w.tiles?.[j]??letter}]:[])));
}
export function extensionCells(entry,next,offset){
 if(!extensionOffsets(entry.text,next).includes(offset))throw new Error('Invalid word extension.');
 return [...next].map((letter,i)=>{const old=i>=offset&&i<offset+entry.text.length;return {letter,tile:old?(entry.tiles?.[i-offset]??letter):letter,fresh:!old,letterMultiplier:1,wordMultiplier:1,...(i===0&&entry.id?{replaces:entry.id}:{})};});
}
export function crossExtensions(game,primary,text){
 return knownWords(game).flatMap(entry=>extensionOffsets(entry.text,text).filter(()=>text.length-entry.text.length===1).flatMap(offset=>{
  const i=[...text].findIndex((_,k)=>k<offset||k>=offset+entry.text.length);
  return primary.flatMap((p,k)=>p.fresh&&p.letter===text[i]?[{entry,offset,i,k,letter:p.letter}]:[]);
 }));
}
export function contestLast(game,decisions,challenger=summarize(game).active,penalize=true){
 const last=game.turns.at(-1);
 if(!last||['Pass','Exchange','Rejected play'].includes(last.label)||last.contested)throw new Error('No play to challenge.');
 if(!Number.isInteger(challenger)||challenger<0||challenger>=game.players.length||challenger===last.player)throw new Error('Invalid challenger.');
 if(!decisions.length||decisions.some(x=>typeof x.valid!=='boolean'))throw new Error('Enter the verification results.');
 const rejected=decisions.some(x=>!x.valid),points=penalize&&!rejected?5*decisions.length:0;
 const penalties=[];
 const turn=rejected?{player:last.player,points:0,tiles:[],label:'Rejected play',contested:true,penalties,contestation:decisions}:{...last,contested:true,penalties,challengeBonus:points,contestation:decisions};
 const next={...game,turns:[...game.turns.slice(0,-1),turn]};summarize(next);return next;
}

export function manualScore(points,count,bonusIncluded=false){
 if(!Number.isSafeInteger(points)||points<0||points>9999||!Number.isInteger(count)||count<1||count>7)throw new Error('Invalid score or tile count.');
 if(count===7&&bonusIncluded&&points<50)throw new Error('A score including the bingo bonus must be at least 50 points.');
 return points+(count===7&&!bonusIncluded?50:0);
}
