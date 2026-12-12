// English physical tiles: [quantity, points]. ? is a blank.
export const TILES = Object.freeze(Object.fromEntries(Object.entries({
 A:[9,1],B:[2,3],C:[2,3],D:[4,2],E:[12,1],F:[2,4],G:[3,2],H:[2,4],I:[9,1],J:[1,8],K:[1,5],L:[4,1],M:[2,3],N:[6,1],O:[8,1],P:[2,3],Q:[1,10],R:[6,1],S:[4,1],T:[6,1],U:[4,1],V:[2,4],W:[2,4],X:[1,8],Y:[2,4],Z:[1,10],'?':[2,0]
}).map(([k,v])=>[k,Object.freeze(v)])));
export function remaining(placed) {
 const stock=Object.fromEntries(Object.entries(TILES).map(([k,v])=>[k,v[0]]));
 for(const tile of placed){
  if(!Object.prototype.hasOwnProperty.call(stock,tile)||stock[tile]===0) throw new Error('Invalid or excess tile');
  stock[tile]--;
 }
 return stock;
}
export function finish({scores,placed,racks,bag=[],finisher=null}){
 if(scores.length<2||scores.length>4||scores.length!==racks.length||!scores.every(Number.isSafeInteger)||racks.some(r=>!Array.isArray(r)||r.length>7)) throw new Error('Invalid players or racks');
 if(finisher!==null&&(!Number.isInteger(finisher)||finisher<0||finisher>=scores.length||racks[finisher].length||bag.length)) throw new Error('Inconsistent end of game');
 const left=remaining([...placed,...racks.flat(),...bag]);
 if(Object.values(left).some(Boolean)) throw new Error('Incomplete tile allocation');
 const penalties=racks.map(r=>r.reduce((s,t)=>s+TILES[t][1],0));
 const bonus=finisher===null?0:penalties.reduce((a,b)=>a+b,0);
 return scores.map((score,i)=>({score,adjustment:(i===finisher?bonus:0)-penalties[i],total:score-penalties[i]+(i===finisher?bonus:0)}));
}
// Words include existing tiles with fresh:false; their premiums are ignored.
// A blank is always represented by tile:'?', independently of its displayed letter.
export function scoreMove(words){
 const fresh=new Set();
 const total=words.reduce((sum,word)=>{
 let points=0,mult=1;
 for(const cell of word){
 if(!Object.prototype.hasOwnProperty.call(TILES,cell.tile)) throw new Error('Unknown tile');
 if(cell.fresh){
 if(typeof cell.id!=='string'||!cell.id) throw new Error('Tile identifier required');
 fresh.add(cell.id);
 const l=cell.letterMultiplier??1,w=cell.wordMultiplier??1;
 if(![1,2,3].includes(l)||![1,2,3].includes(w)) throw new Error('Invalid multiplier');
 points+=TILES[cell.tile][1]*l;mult*=w;
 }else points+=TILES[cell.tile][1];
 }
 return sum+points*mult;
 },0);
 if(fresh.size<1||fresh.size>7) throw new Error('Invalid number of tiles played');
 return total+(fresh.size===7?50:0);
}

