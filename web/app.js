'use strict';
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const btn=(label,action,cls='')=>'<button class="'+cls+'" data-act="'+action+'">'+label+'</button>';
const storeKey='scrabble-scores-en-v1';
let data={games:[],current:null,names:['',''],timer:0,profiles:[],selfName:'',verifyAll:false};
try{const saved=JSON.parse(localStorage.getItem(storeKey));if(saved&&Array.isArray(saved.games))data={...data,...saved,profiles:restoreProfiles(saved)};}catch{}
let manualCount=null,manualBonusIncluded=false,connectionChoice=null,setupVerify=false;
let game=data.games.find(g=>g.id===data.current)||null,screen='home',mode='manual',amount='',manualTiles='',track=false,primary=[],secondary=[],word='',racks=[],rackDrafts=[],finisher=null,confirmed=false,noticeId,deadline=0,timerId;
function save(){try{if(game){const i=data.games.findIndex(g=>g.id===game.id);if(i<0)data.games.push(game);else data.games[i]=game;data.current=game.result?null:game.id;}localStorage.setItem(storeKey,JSON.stringify(data));}catch(e){notifyUser('Could not save: '+e.message);}}
function notifyUser(s){const d=document.querySelector('dialog[open]');if(d){let n=d.querySelector('.dialog-error');if(!n){n=document.createElement('p');n.className='dialog-error';n.setAttribute('role','alert');d.prepend(n);}n.textContent=s;return;}$('notice').textContent=s;clearTimeout(noticeId);noticeId=setTimeout(()=>$('notice').textContent='',6000);}
function mount(html){$('app').innerHTML=html;}
function title(k,t,d=''){return '<div class="kicker">'+k+'</div><h1>'+t+'</h1>'+(d?'<p class="muted">'+d+'</p>':'');}
function home(){screen='home';clearInterval(timerId);const active=data.games.filter(g=>!g.result);const finished=data.games.filter(g=>g.result).length;mount(title('Game log','Ready to play?','Offline scorekeeping for English-language Scrabble.')+'<div class="panel stack">'+btn('New game','new','primary')+active.map(g=>btn('Resume · '+esc(g.players.join(' / ')),'resume:'+g.id)).join('')+'</div><div class="grid"><div class="panel"><div class="score">'+finished+'</div><small>Completed games</small></div><div class="panel"><div class="score">'+active.length+'</div><small>In progress</small></div></div><div class="panel stack">'+btn('Game history','history')+btn('Statistics','stats')+btn('Settings','settings')+btn('Check a word','dictionary')+'</div><div class="panel"><h2>Reference dictionary</h2><p><strong>Collins Scrabble Words (CSW24)</strong>, international English-language reference. North American word lists differ (NWL2023 in competitive play). This edition uses CSW24.</p><p class="muted">The official word list is not bundled. The Collins checker opens in your browser (Internet required).</p>'+btn('Collins word checker','dictionary')+'</div><div class="foot">No account · No ads · Independent app · Created by Jasmin Lévêque (Le Potager du Web) · MIT</div>');}
let setupNames=[],setupTimer=0;
function setup(){screen='setup';mount(title('New game','Players','2 to 4 players, in playing order.')+'<div class="panel">'+setupNames.map((n,i)=>'<label for="name'+i+'">Player '+(i+1)+'</label><div class="row"><input style="flex:1" id="name'+i+'" data-name="'+i+'" maxlength="40" list="saved-players" placeholder="Name" value="'+esc(n)+'">'+(data.profiles.length?btn('Choose','pick-player:'+i):'')+(setupNames.length>2?btn('Remove','remove:'+i):'')+'</div>').join('')+(setupNames.length<4?'<br>'+btn('+ Add player','add-player','full'):'')+'<datalist id="saved-players">'+data.profiles.map(p=>'<option value="'+esc(p)+'"></option>').join('')+'</datalist><p class="muted">Enter a name or choose a saved player. New players are automatically saved when the game starts.</p><label class="check"><input id="verify-all" type="checkbox" '+(setupVerify?'checked':'')+'> Check all words before accepting a turn (family mode)</label><label for="timer">Timer per turn</label><select id="timer">'+[0,30,45,60,90,120,180,240,300].map(n=>'<option value="'+n+'" '+(n===setupTimer?'selected':'')+'>'+(n?n+' seconds':'Off')+'</option>').join('')+'</select><br><br>'+btn('Start game','start','primary full')+'</div>');}
function resetDraft(){amount='';manualTiles='';manualCount=null;manualBonusIncluded=false;connectionChoice=null;word='';primary=[];secondary=[];}
function beginTimer(){clearInterval(timerId);deadline=game.timer?Date.now()+game.timer*1000:0;if(deadline){tick();timerId=setInterval(tick,250);}}
function tick(){const el=$('clock');if(!el)return;const s=Math.max(0,Math.ceil((deadline-Date.now())/1000));el.textContent=Math.floor(s/60)+':'+String(s%60).padStart(2,'0');if(!s)clearInterval(timerId);}
const playerColors=['#39846b','#bd693b','#477eac','#9258a3'];
function cards(summary){return '<div class="grid">'+game.players.map((p,i)=>'<div class="player '+(summary.active===i?'active':'')+'" style="--player-color:'+playerColors[i]+'"><div class="row spread"><strong>'+esc(p)+'</strong>'+(summary.active===i?'<span class="pill">To play</span>':'')+'</div><div class="score">'+summary.scores[i]+'</div><small>'+summary.placedCounts[i]+' played'+(summary.countsKnown?' · '+summary.rackCounts[i]+' on rack':'')+'</small></div>').join('')+'</div>';}
function manualForm(){return '<div class="number">'+(amount||'0')+'</div><div class="keypad">'+['1','2','3','4','5','6','7','8','9','C','0','⌫'].map(x=>btn(x,'key:'+x)).join('')+'</div><label>Number of tiles played (required)</label><div class="count-buttons">'+Array.from({length:summarize(game).rackCounts?.[summarize(game).active]??7},(_,i)=>btn(i+1,'count:'+(i+1),manualCount===i+1?'primary':'')).join('')+'</div>'+(manualCount===7?'<div class="panel"><strong>Bingo! +50 points</strong><label class="check"><input id="bonus-included" type="checkbox" '+(manualBonusIncluded?'checked':'')+'> Bonus already included in entered score</label><strong>Total: '+(Number(amount||0)+(manualBonusIncluded?0:50))+' points</strong></div>':'')+'<label class="check"><input type="checkbox" id="track" '+(track?'checked':'')+'> Specify tiles played (optional)</label>'+(track?'<label for="manual-tiles">New tiles only (? = blank)</label><input id="manual-tiles" value="'+esc(manualTiles)+'" maxlength="20" placeholder="e.g. ABE?">':'')+'<p class="muted note">Do not count tiles already on the board. Use Pass or Exchange for a turn without playing tiles.</p>'+btn('Save score','submit-manual','primary full');}
function letterCell(letter){return {letter,tile:letter,fresh:true,letterMultiplier:1,wordMultiplier:1};}
function tileLabel(c){return !c.fresh?(c.tile==='?'?'Existing blank':'Existing'):[c.tile==='?'?'Blank':'',c.letterMultiplier>1?'L×'+c.letterMultiplier:'',c.wordMultiplier>1?'W×'+c.wordMultiplier:''].filter(Boolean).join(' · ')||'Normal';}
function tileHtml(c,i){return '<div class="tilegroup"><button class="tile '+(!c.fresh?'existing':c.wordMultiplier>1?'word':c.letterMultiplier>1?'special':'')+'" data-act="cell:'+i+'" aria-label="Configure '+c.letter+' '+(i+1)+'">'+c.letter+'<sub>'+TILES[c.tile][1]+'</sub></button><span class="note">'+tileLabel(c)+'</span></div>';}
function mainMatches(){return isOpeningMove(game)?[]:boardConnections(game,word);}
function applyMainConnection(match){
 primary=primary.map((c,i)=>c.autoOld?{...letterCell(c.letter)}:c);
 if(match){const c=primary[match.i];primary[match.i]={...c,fresh:false,tile:match.tile,letterMultiplier:1,wordMultiplier:1,autoOld:true};}
}
function syncMain(){
 if(connectionChoice==='manual'||connectionChoice==='extension')return;
 const matches=mainMatches();
 const selected=matches.find(m=>connectionChoice===m.id+':'+m.i+':'+m.j);
 applyMainConnection(selected||(matches.length===1?matches[0]:null));
}
function mainConnectionHtml(){
 if(isOpeningMove(game)||connectionChoice==='extension'||word.length<2)return '';
 const matches=mainMatches();
 if(!matches.length)return '<p class="muted">No known connection. If turns were entered manually, tap existing tiles or add another word formed.</p>';
 const chosen=matches.find(m=>connectionChoice===m.id+':'+m.i+':'+m.j);
 return '<div class="connection"><label for="main-connection">Board intersection</label><select id="main-connection"><option value="">'+(matches.length===1?'Unique intersection found':'Choose the actual shared tile')+'</option>'+matches.map(m=>{const v=m.id+':'+m.i+':'+m.j;return '<option value="'+v+'" '+((chosen===m||matches.length===1&&connectionChoice!=='manual')?'selected':'')+'>'+m.letter+' · '+esc(word)+' ('+(m.i+1)+') with '+esc(m.text)+' ('+(m.j+1)+')</option>';}).join('')+'<option value="manual" '+(connectionChoice==='manual'?'selected':'')+'>Manual intersection / extended word</option></select><p class="muted note">Identical words can occur in different positions. Confirm the actual connection and tap other existing tiles if needed.</p></div>';
}
function applyCrossExtension(w,m){
 return w.map((c,i)=>({...c,ref:i===m.i?m.k:null,chosen:i===m.i,blank:i!==m.i&&m.entry.tiles?.[i-m.offset]==='?',...(i===0?{replaces:m.entry.id,explicitHistory:true,allowedIndex:m.i}:{})}));
}
function syncCrosses(){secondary=secondary.map(w=>{
 if(w[0]?.explicitHistory&&w[0].allowedIndex!=null&&!crossCandidates(primary,w).length)return w.map(c=>({...c,ref:null,chosen:false}));
 if(!w[0]?.explicitHistory&&!w.some(c=>c.chosen)){
  const matches=crossExtensions(game,primary,w.map(c=>c.letter).join(''));
  if(matches.length===1)return resolveCross(primary,applyCrossExtension(w,matches[0]));
 }
 return resolveCross(primary,w);
});}
function crossHtml(w,j){
 const matches=crossCandidates(primary,w);
 const extensions=crossExtensions(game,primary,w.map(c=>c.letter).join(''));
 const historyOptions=extensions.length?'<div class="stack"><small>Extensions found in history</small>'+extensions.map((m,i)=>btn(esc(m.entry.text)+' → '+esc(w.map(c=>c.letter).join(''))+' · '+m.letter,'cross-history:'+j+':'+i,w[0]?.replaces===m.entry.id?'primary':'')).join('')+'</div>':'';
 const selected=w.findIndex(c=>c.ref!=null);
 const chosen=selected>=0?w[selected]:null;
 const options=matches.length>1?'<div class="stack"><p class="muted">Several intersections are possible: choose the actual shared tile on the board.</p>'+matches.map(({i,k,letter})=>btn((w[i].ref===k?'✓ ':'')+letter+' · '+esc(word)+' ('+(k+1)+') ↔ '+esc(w.map(c=>c.letter).join(''))+' ('+(i+1)+')','cross-match:'+j+':'+i+':'+k,w[i].ref===k?'primary':'')).join('')+'</div>':'';
 const status=w.length<2?'Enter the entire word, including tiles already on the board.':!matches.length?'No shared new tile. Check the complete word or the main word tile status.':chosen?'Intersection: '+chosen.letter+' (same tile as in '+esc(word)+'). The other tiles were already on the board.':'Choose the actual intersection below.';
 const tiles=w.map((c,i)=>{const linked=c.ref!=null;const p=linked?primary[c.ref]:null;return '<div class="tilegroup"><button type="button" class="tile '+(linked?'special':'existing')+'" '+(linked?'disabled':'data-act="cross-blank:'+j+':'+i+'"')+' aria-label="'+(linked?'Shared tile ':'Existing blank : ')+c.letter+'">'+c.letter+'<sub>'+(linked?TILES[p.tile][1]:c.blank?0:TILES[c.letter][1])+'</sub></button><span class="note">'+(linked?'Shared':c.blank?'Existing blank':'Existing')+'</span></div>';}).join('');
 return '<div class="panel"><div class="row spread"><h3>Additional word '+(j+1)+'</h3>'+btn('Remove','cross-remove:'+j)+'</div><input aria-label="Crossword '+(j+1)+'" data-cross="'+j+'" value="'+esc(w.map(c=>c.letter).join(''))+'" placeholder="e.g. CATS" maxlength="15" autocapitalize="characters"><p class="muted note" style="max-width:none">'+status+'</p>'+btn('Extend a word on the board','cross-extend:'+j,'full')+'<div class="tilegrid">'+tiles+'</div>'+historyOptions+options+(w.length?'<p class="muted note" style="max-width:none">Tap an existing tile only if it is a blank.</p>':'')+'</div>';
}
function extensionDialog(crossIndex=null){
 const entries=knownWords(game);
 const d=dialog('<h2>Extend an existing word</h2><p>Choose a known word or enter a word from a manual turn.</p><label for="word-search">Search the board</label><input id="word-search" placeholder="Search for a word" autocomplete="off"><label for="old-select">Existing words</label><select id="old-select"></select><label for="old-word">Existing word</label><input id="old-word" placeholder="e.g. CAT" maxlength="15" autocapitalize="characters"><label for="extended-word">Resulting word</label><input id="extended-word" value="'+esc(crossIndex===null?word:secondary[crossIndex].map(c=>c.letter).join(''))+'" placeholder="e.g. CATS" maxlength="15" autocapitalize="characters"><div id="extension-choices"></div><div class="actions"><button id="cancel-extension">Cancel</button><button class="primary" id="apply-extension" disabled>Apply</button></div>');
 let offsets=[],old='',next='',entry=null;
 function filter(){const q=normalizeWord($('word-search').value);$('old-select').innerHTML='<option value="">Manual entry</option>'+entries.filter(w=>w.text.includes(q)).map(w=>'<option value="'+w.id+'">'+esc(w.text)+'</option>').join('');if(entry)$('old-select').value=entry.id;}
 function refresh(){old=normalizeWord($('old-word').value);next=normalizeWord($('extended-word').value);offsets=extensionOffsets(old,next);if(crossIndex!==null)offsets=offsets.filter(()=>next.length-old.length===1);$('extension-choices').innerHTML=offsets.length?'<label for="extension-offset">Existing tiles</label><select id="extension-offset">'+offsets.map(i=>'<option value="'+i+'">'+esc(next.slice(0,i))+' ['+esc(old)+'] '+esc(next.slice(i+old.length))+'</option>').join('')+'</select><p class="muted">Only letters outside brackets are new.</p>':'<p class="muted">The resulting word must extend the existing word'+(crossIndex!==null?' by one shared new tile':' at the beginning or end')+'.</p>';$('apply-extension').disabled=!offsets.length;}
 $('word-search').oninput=filter;$('old-select').onchange=()=>{entry=entries.find(w=>w.id===$('old-select').value)||null;if(entry){$('old-word').value=entry.text;if(!$('extended-word').value)$('extended-word').value=entry.text;}refresh();};
 $('old-word').oninput=()=>{if(entry&&normalizeWord($('old-word').value)!==entry.text){entry=null;$('old-select').value='';}refresh();};$('extended-word').oninput=refresh;$('cancel-extension').onclick=()=>d.close();
 $('apply-extension').onclick=()=>{const i=Number($('extension-offset').value),source=entry||(entries.filter(w=>w.text===old).length===1?entries.find(w=>w.text===old):{text:old});if(crossIndex===null){word=next;primary=extensionCells(source,next,i);connectionChoice='extension';}else{const cells=extensionCells(source,next,i),newIndex=cells.findIndex(c=>c.fresh),matches=primary.flatMap((c,k)=>c.fresh&&c.letter===cells[newIndex].letter?[k]:[]);if(!matches.length){notifyUser('The new tile must also appear in the main word.');return;}secondary[crossIndex]=cells.map((c,k)=>({letter:c.letter,blank:!c.fresh&&c.tile==='?',ref:k===newIndex&&matches.length===1?matches[0]:null,chosen:k===newIndex&&matches.length===1,...(k===0?{explicitHistory:true,replaces:source.id,allowedIndex:newIndex}:{})}));}syncCrosses();d.close();play();};
 filter();refresh();
}
function preview(){try{syncCrosses();if(!isOpeningMove(game)&&connectionChoice!=='extension'&&connectionChoice!=='manual'&&!primary.some(c=>!c.fresh)&&mainMatches().length>1)throw new Error('Choose the intersection with a word on the board.');if(!isOpeningMove(game)&&knownWords(game).length&&connectionChoice!=='manual'&&connectionChoice!=='extension'&&!primary.some(c=>!c.fresh)&&!secondary.length)throw new Error('Identify the board connection or add another word formed.');if(secondary.some(w=>w.length>=2&&crossCandidates(primary,w).length>1&&!w.some(c=>c.ref!=null)))throw new Error('Choose the shared tile of the additional word.');const turn=calculateWords(primary,secondary,{opening:isOpeningMove(game)});remaining([...summarize(game).placed,...turn.tiles]);if(turn.tiles.length>(summarize(game).rackCounts?.[summarize(game).active]??7))throw new Error('Too many tiles for the rack.');return {text:turn.points+' points',valid:true};}catch(e){return{text:primary.length?e.message:'Enter a word',valid:false};}}
function updatePreview(){const p=preview();$('preview').textContent=p.text;document.querySelector('[data-act="submit-word"]').disabled=!p.valid;}
function wordForm(){let p=preview();return (isOpeningMove(game)?'<p class="pill">First word: automatic centre square ×2</p>':'')+(isOpeningMove(game)?'':btn('Extend an existing word','extend','full'))+'<label for="word">Main word</label><input id="word" value="'+esc(word)+'" maxlength="15" placeholder="e.g. GARDEN" autocomplete="off" autocapitalize="characters"><div id="main-connection-area">'+mainConnectionHtml()+'</div><div class="tilegrid">'+primary.map(tileHtml).join('')+'</div><p class="muted">Tap a tile to change its premium, status or mark it as a blank.</p>'+secondary.map(crossHtml).join('')+(isOpeningMove(game)?'':btn('+ Add another word','cross-add','full'))+'<div class="row spread" style="margin:14px 0"><strong>Total</strong><span class="total" id="preview">'+esc(p.text)+'</span></div><button class="primary full" data-act="submit-word" '+(p.valid?'':'disabled')+'>Save turn</button>';}
function turnsHtml(g,editable=false){return g.turns.length?'<ul class="history">'+g.turns.map((t,i)=>'<li><span><strong>'+esc(g.players[t.player])+'</strong><br><small>'+esc(t.label||'Turn '+(i+1))+'</small></span><span><b>'+t.points+' pts</b> '+(t.challengeBonus?'<small> · +'+t.challengeBonus+' challenge bonus</small>':t.penalties?.length?'<small> · '+t.penalties.map(p=>esc(g.players[p.player])+' −'+p.points).join(', ')+'</small>':'')+' '+(editable?btn('Edit','edit:'+i):'')+'</span></li>').reverse().join('')+'</ul>':'<p class="muted">No recorded turns.</p>';}
function play(){syncCrosses();screen='play';const s=summarize(game);mount(title('Game in progress',esc(game.players[s.active])+'’s turn')+(game.timer?'<div class="row spread"><span>Timer</span><strong id="clock">—</strong>'+btn('Restart','timer')+'</div>':'')+cards(s)+'<div class="bag-info"><strong>Bag: '+(s.countsKnown?s.bag+' tile(s)':'unknown count (older turns)')+'</strong></div>'+'<div class="row spread" style="margin-top:12px"><small>Turn '+(game.turns.length+1)+' · v0.1.3</small>'+btn('Finish game','finish','danger')+'</div><div class="turn-quick-actions">'+btn('Pass','pass','turn-pass')+btn('Exchange','exchange','turn-exchange')+'</div><div class="panel"><div class="tabs">'+btn('Manual score','mode:manual',mode==='manual'?'selected':'')+btn('Word scoring','mode:word',mode==='word'?'selected':'')+'</div>'+(mode==='manual'?manualForm():wordForm())+'</div><div class="turn-detail-actions">'+btn('Undo last turn','undo','turn-undo')+btn('Challenge last play','contest','turn-contest')+btn('Check a word','dictionary','turn-dictionary')+'</div><div class="panel"><h2>Turn history</h2>'+turnsHtml(game,true)+'</div>');tick();}
function record(t){game=addTurn(game,t);save();resetDraft();play();beginTimer();offerEnd();}
function offerEnd(){const s=summarize(game);if(s.finisher===null&&!s.blocked)return;const d=dialog('<h2>'+(s.finisher!==null?'Rack empty, bag empty':'Stalled game')+'</h2><p>You can still challenge the last play. Then confirm the racks to calculate the final scores.</p><div class="actions"><button id="end-later">Later</button><button class="primary" id="end-now">Finish</button></div>');$('end-later').onclick=()=>d.close();$('end-now').onclick=()=>{d.close();startFinish();};}
function startFinish(){const s=summarize(game);racks=game.players.map(()=>[]);rackDrafts=game.players.map(()=>'');finisher=s.finisher;confirmed=false;finishScreen();}

function dialog(html){const d=document.createElement('dialog');d.className='dialog';d.innerHTML=html;document.body.append(d);d.addEventListener('close',()=>d.remove());d.showModal();return d;}
function cellDialog(i){const c=primary[i];const d=dialog('<h2>Letter '+c.letter+'</h2><label class="check"><input id="existing" type="checkbox" '+(!c.fresh?'checked':'')+'> Already on the board</label><label class="check"><input id="blank" type="checkbox" '+(c.tile==='?'?'checked':'')+'> Blank (0 point)</label><label>Letter premium</label><select id="lm"><option value="1">Normal</option><option value="2">Double letter</option><option value="3">Triple letter</option></select><label>Word premium</label><select id="wm"><option value="1">Normal</option><option value="2">Double word</option><option value="3">Triple word</option></select><br><br><div class="actions"><button id="cancel-cell">Cancel</button><button id="save-cell" class="primary">Apply</button></div>');$('lm').value=c.letterMultiplier;$('wm').value=c.wordMultiplier;$('cancel-cell').onclick=()=>d.close();$('save-cell').onclick=()=>{if(c.fresh===$('existing').checked){connectionChoice='manual';delete c.autoOld;delete primary[0].replaces;}c.fresh=!$('existing').checked;c.tile=$('blank').checked?'?':c.letter;c.letterMultiplier=c.fresh?Number($('lm').value):1;c.wordMultiplier=c.fresh?Number($('wm').value):1;if(!c.fresh)secondary.forEach(w=>w.forEach(x=>{if(x.ref===i)x.ref=null;}));d.close();play();};}
function editTurn(i){const t=game.turns[i];const d=dialog('<h2>Edit turn</h2><p>'+esc(game.players[t.player])+'</p><label>Points</label><input id="edit-points" type="number" min="0" max="9999" value="'+t.points+'"><label class="check"><input id="edit-track" type="checkbox" '+(t.tiles!==null?'checked':'')+'> Known tiles</label><label>Number of tiles played (if letters unknown)</label><input id="edit-count" type="number" min="0" max="7" value="'+(t.tiles?.length??t.tileCount??'')+'"><label>Newly played tiles</label><input id="edit-tiles" value="'+esc(t.tiles?.join('')||'')+'"><br><br><div class="actions"><button id="edit-cancel">Cancel</button><button id="edit-save" class="primary">Save</button></div>');$('edit-cancel').onclick=()=>d.close();$('edit-save').onclick=()=>{try{const points=Number($('edit-points').value);if(!Number.isSafeInteger(points)||points<0||points>9999)throw new Error('Invalid score');if(t.words?.length&&($('edit-track').checked!==true||$('edit-tiles').value!==t.tiles.join('')))throw new Error('To change a word’s tiles, undo the affected turns and enter them again.');const tileCount=$('edit-count').value===''?undefined:Number($('edit-count').value);if(tileCount!==undefined&&(!Number.isInteger(tileCount)||tileCount<0||tileCount>7))throw new Error('Invalid tile count.');const tiles=$('edit-track').checked?parseTiles($('edit-tiles').value):null;const next={...game,turns:game.turns.map((x,j)=>j===i?{...x,points,tiles,tileCount:tiles?.length??tileCount}:x)};summarize(next);game=next;save();d.close();play();}catch(e){notifyUser(e.message);}};}
function finishPreview(s,costs){
 return game.players.map((p,i)=>{const adj=i===finisher?costs.reduce((a,b)=>a+b,0):-costs[i];return '<div class="row spread"><span>'+esc(p)+' <small>('+s.scores[i]+', '+(adj>=0?'+':'')+adj+')</small></span><strong>'+(s.scores[i]+adj)+'</strong></div>';}).join('');
}
function readManualRacks(){
 const s=summarize(game);
 const next=rackDrafts.map((raw,i)=>i===finisher?[]:parseTiles(raw));
 for(const [i,r] of next.entries()){
  if(s.rackCounts&&r.length>s.rackCounts[i])throw new Error(game.players[i]+' : too many tiles for the rack.');
 }
 remaining([...s.placed,...next.flat()]);
 return next;
}
function updateManualRacks(){
 const s=summarize(game),err=$('rack-input-error'),button=document.querySelector('[data-act="confirm-finish"]');
 if(!err)return;
 try{
  racks=readManualRacks();
  const costs=racks.map(r=>r.reduce((sum,t)=>sum+TILES[t][1],0));
  racks.forEach((r,i)=>{
   $('rack-cost-'+i).textContent=costs[i]+' pts';
   const count=$('rack-count-'+i);
   if(count)count.textContent=r.length+' / '+(s.rackCounts?.[i]??7)+' tile(s)';
  });
  $('rack-result-preview').innerHTML=finishPreview(s,costs);
  err.textContent='';
  button.disabled=!!s.rackCounts&&racks.some((r,i)=>r.length!==s.rackCounts[i]);
 }catch(e){
  err.textContent=e.message;
  button.disabled=true;
 }
}
function finishScreen(){
 screen='finish';clearInterval(timerId);
 const s=summarize(game);
 const available=remaining([...s.placed,...racks.flat()]);
 const count=Object.values(available).reduce((a,b)=>a+b,0);
 const options=game.players.map((p,i)=>s.countsKnown&&(s.bag!==0||s.rackCounts[i]!==0)?'':'<option value="'+i+'" '+(finisher===i?'selected':'')+'>'+esc(p)+' went out, bag empty</option>').join('');
 const auto=s.complete&&finisher!==null&&game.players.length===2&&count+racks[1-finisher].length<=7?btn('Automatically allocate remaining tiles','auto-rack','full'):'';
 const costs=racks.map(r=>r.reduce((a,t)=>a+TILES[t][1],0));
 const panels=game.players.map((p,i)=>{
   const heading='<div class="row spread"><h2>'+esc(p)+'</h2><strong id="rack-cost-'+i+'">'+costs[i]+' pts</strong></div>';
   const selected=racks[i].map((t,j)=>btn((t==='?'?'Blank':t)+' ×','rack-remove:'+i+':'+j)).join('');
   const tiles=Object.entries(available).filter(([t,n])=>n>0).map(([t,n])=>'<button class="tile" data-act="rack-add:'+i+':'+t+'" '+(racks[i].length>=(s.rackCounts?.[i]??7)?'disabled':'')+' aria-label="Add '+(t==='?'?'blank':t)+'">'+(t==='?'?'☆':t)+'<sub>'+n+'</sub></button>').join('');
   const body=i===finisher?'<p class="muted">Empty rack</p>':!s.complete?'<label for="rack-input-'+i+'">Remaining tiles</label><input id="rack-input-'+i+'" data-rack-input="'+i+'" value="'+esc(rackDrafts[i]||'')+'" maxlength="20" placeholder="e.g. A E Z ?" autocapitalize="characters" autocomplete="off" spellcheck="false"><div class="row spread"><small id="rack-count-'+i+'">'+racks[i].length+' / '+(s.rackCounts?.[i]??7)+' tile(s)</small>'+btn('+ Blank','rack-blank:'+i)+'</div>':'<div class="rack">'+selected+'</div><h3>Add tiles ('+racks[i].length+'/'+(s.rackCounts?.[i]??7)+')</h3><div class="tilegrid">'+tiles+'</div>';
   return '<div class="panel">'+heading+body+'</div>';
 }).join('');
 const countInfo=s.countsKnown?'<p class="muted">Bag: '+s.bag+' tile(s). Expected rack counts : '+s.rackCounts.join(' / ')+'</p>':'';
 const confirmation='<label class="check"><input id="confirm-racks" type="checkbox" '+(confirmed?'checked':'')+'> I confirm all racks are entered'+(finisher!==null?' and the bag is empty.':'.')+'</label>';
 const note=s.complete?'<p class="muted">'+count+' tile(s) still unallocated'+(finisher===null?': treated as being in the bag.':'. The bag must be empty.')+'</p>'+ (finisher===null?confirmation:''):confirmation;
 const result=finishPreview(s,costs);
 mount(title('End of game','Remaining tiles',s.complete?'Allocate the unplayed tiles to the racks.':'At least one turn contains unknown tiles. Enter the actual tiles left on each rack (? = blank). Leave empty for an empty rack.')+'<div class="panel"><label for="finisher">How did the game end?</label><select id="finisher"><option value="">Stalled game / no player went out</option>'+options+'</select>'+auto+countInfo+'</div>'+panels+(!s.complete?'<p id="rack-input-error" class="dialog-error" role="alert"></p>':'')+note+'<div class="panel"><h2>Final scores (preview)</h2><div id="rack-result-preview">'+result+'</div></div><div class="stack">'+btn('Confirm result','confirm-finish','primary')+btn('Back to game','back-play')+'</div>');
 if(!s.complete)updateManualRacks();
}
function results(){screen='result';clearInterval(timerId);const a=game.result.adjustments;const order=game.players.map((_,i)=>i).sort((i,j)=>a[j].total-a[i].total);const best=a[order[0]].total;const winners=order.filter(i=>a[i].total===best).map(i=>game.players[i]);mount(title('Game over',winners.length>1?'Tie!':'Congratulations '+esc(winners[0])+' !',esc(winners.join(' and '))+' · '+best+' points')+'<div class="panel">'+order.map((i,j)=>'<div class="row spread" style="padding:10px 0;border-bottom:1px solid var(--line)"><span><strong>'+ (order.findIndex(k=>a[k].total===a[i].total)+1)+'. '+esc(game.players[i])+'</strong><br><small>'+a[i].score+' '+(a[i].adjustment>=0?'+':'−')+' '+Math.abs(a[i].adjustment)+' points</small></span><span class="rank">'+a[i].total+'</span></div>').join('')+'</div><div class="panel"><h2>History</h2>'+turnsHtml(game)+'</div><div class="stack">'+btn('Share results','share','primary')+btn('Back to home','home')+'</div>');}
function history(){screen='history';mount(title('Game log','History')+'<div class="panel stack">'+(data.games.length?[...data.games].reverse().map(g=>btn(esc(g.players.join(' / '))+' · '+new Date(g.date).toLocaleDateString('en-GB')+' · '+(g.result?'Completed':'In progress'),'resume:'+g.id)).join(''):'<p>No saved games.</p>')+'</div>');}
function stats(){screen='stats';const map=new Map();for(const g of data.games.filter(g=>g.result)){const best=Math.max(...g.result.adjustments.map(a=>a.total));g.players.forEach((p,i)=>{const v=map.get(p)||{games:0,wins:0,points:0,best:0};v.games++;const total=g.result.adjustments[i].total;v.points+=total;if(total===best)v.wins++;v.best=Math.max(v.best,...g.turns.filter(t=>t.player===i).map(t=>t.points));map.set(p,v);});}mount(title('Game log','Statistics')+(map.size?[...map].map(([p,v])=>'<div class="panel"><h2>'+esc(p)+'</h2><div class="row spread"><span>Games: '+v.games+'</span><span>Wins: '+v.wins+'</span></div><div class="row spread"><span>Average: '+Math.round(v.points/v.games)+'</span><span>Best turn: '+v.best+'</span></div></div>').join(''):'<p>Finish a game to see statistics.</p>'));}
function share(){const text='Scrabble – results\n'+game.players.map((p,i)=>p+' : '+game.result.adjustments[i].total+' points').join('\n');if(window.NativeShare?.share){window.NativeShare.share(text);}else if(navigator.share){navigator.share({text}).catch(()=>{});}else{const d=dialog('<h2>Copy results</h2><textarea style="width:100%;min-height:120px">'+esc(text)+'</textarea><br><button id="close-share">Close</button>');$('close-share').onclick=()=>d.close();}}
const DICTIONARY_URL='https://scrabblechecker.collinsdictionary.com/check/';
function copyDictionaryWord(word){
 const focused=document.activeElement;
 const field=document.createElement('textarea');field.value=word;field.readOnly=true;
 field.style.cssText='position:fixed;left:0;top:0;width:1px;height:1px;opacity:0;pointer-events:none';
 (document.querySelector('dialog[open]')||document.body).appendChild(field);
 let copied=false;
 try{field.focus();field.select();field.setSelectionRange(0,word.length);copied=!!document.execCommand('copy');}catch{}finally{field.remove();focused?.focus();}
 if(!copied){
  try{if(navigator.clipboard?.writeText){navigator.clipboard.writeText(word).catch(()=>notifyUser('Could not copy: copy the word manually before pasting it on the official website.'));return;}}catch{}
  notifyUser('Could not copy: copy the word manually before pasting it on the official website.');
 }
}
function openDictionary(value=''){
 const word=typeof value==='string'?normalizeWord(value).slice(0,15):'';
 if(window.NativeShare?.dictionary){window.NativeShare.dictionary(word);return;}
 if(word)copyDictionaryWord(word);
 window.open(DICTIONARY_URL,'_blank','noopener');
}
const lexText={"legacy":"Previously imported word list","active":"Active word list","none":"No active word list","empty":"No personal word list","new":"Add a word list (keep existing ones)","replace":"Replace: ","name":"Word list name","target":"What should happen to the new file?","add":"Save new word list","saveReplace":"Confirm replacement","delete":"Delete active word list","deleteConfirm":"Confirm deletion of: ","cancel":"Cancel","close":"Close","loading":"Loading word lists…","error":"Could not manage word lists: ","badfile":"No recognised words found in the file.","large":"File too large (8 MB maximum).","nameRequired":"Enter a word list name.","words":" words loaded","stored":" word list(s) saved on this device","present":"Present","absent":"Absent","in":" in word list “","end":"”.","unavailable":"No active local word list: use the Collins checker.","copy":"Copy word and open Collins checker","open":"Open Collins word checker","pending":" recognised words, ready to import.","done":"Word list saved.","removed":"Word list deleted.","invalid":"Unrecognised word list data.","missing":"The word list to replace no longer exists."};
let personalLexicon=null,lexiconCatalog={active:null,lists:[]},lexiconError=null;
const lexiconKey='catalog-v2';
function lexiconDB(){return new Promise((resolve,reject)=>{const r=indexedDB.open("scrabble-en-personal-lexicon",1);r.onupgradeneeded=()=>r.result.createObjectStore('lists');r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);r.onblocked=()=>reject(new Error(lexText.invalid));});}
function applyLexiconCatalog(c){lexiconCatalog=c;const active=c.lists.find(x=>x.id===c.active);personalLexicon=active?new Set(active.text.split('\n')):null;}
async function loadLexicon(){
 const db=await lexiconDB();
 try{
  const c=await new Promise((resolve,reject)=>{
   const tx=db.transaction('lists','readwrite'),st=tx.objectStore('lists'),request=st.get(lexiconKey);let result;
   request.onsuccess=()=>{
    if(request.result!==undefined){result=request.result;return;}
    const legacy=st.get('current');
    legacy.onsuccess=()=>{
     const text=legacy.result;
     result={active:null,lists:[]};
     if(typeof text==='string'&&text.trim()){
      const words=[...new Set(text.split(/\r?\n/).filter(Boolean))];
      result={active:'legacy',lists:[{id:'legacy',name:lexText.legacy,text:words.join('\n'),count:words.length}]};
     }
     st.put(result,lexiconKey);st.delete('current');
    };
   };
   tx.oncomplete=()=>resolve(result);tx.onerror=tx.onabort=()=>reject(tx.error||new Error(lexText.invalid));
  });
  if(!c||!Array.isArray(c.lists)||!c.lists.every(x=>typeof x.id==='string'&&typeof x.name==='string'&&typeof x.text==='string'&&Number.isInteger(x.count))||(c.active!==null&&!c.lists.some(x=>x.id===c.active)))throw new Error(lexText.invalid);
  applyLexiconCatalog(c);
 }finally{db.close();}
}
const lexiconReady=loadLexicon().catch(e=>{lexiconError=e;});
async function storeLexiconCatalog(c){
 const db=await lexiconDB();
 try{await new Promise((resolve,reject)=>{const tx=db.transaction('lists','readwrite');tx.objectStore('lists').put(c,lexiconKey);tx.oncomplete=resolve;tx.onerror=tx.onabort=()=>reject(tx.error||new Error(lexText.invalid));});}
 finally{db.close();}
 applyLexiconCatalog(c);
}
function dictionary(){const d=dialog('<h2>Check a word</h2><p>Reference: Collins Scrabble Words (CSW24), international English.</p><label for="dict-word">Word to check</label><input id="dict-word" maxlength="15" autocapitalize="characters"><p id="dict-result" aria-live="polite"></p><button id="dict-open" class="primary full">Open Collins word checker</button><p class="muted">Internet required. The entered word is copied when opened: paste it into the Collins website.</p><h3>Personal offline word list (optional)</h3><p class="muted">Import an authorised text file, one word per line. The app cannot guarantee that it matches CSW24.</p><label for="dict-select">'+lexText.active+'</label><select id="dict-select" disabled></select><p id="dict-status" aria-live="polite">'+lexText.loading+'</p><input type="file" id="dict-file" accept=".txt,text/plain" disabled><div id="dict-import" hidden><p id="dict-preview"></p><label for="dict-name">'+lexText.name+'</label><input id="dict-name" maxlength="100"><label for="dict-target">'+lexText.target+'</label><select id="dict-target"></select><div class="actions"><button id="dict-save" class="primary">'+lexText.add+'</button><button id="dict-cancel-import">'+lexText.cancel+'</button></div></div><div id="dict-confirm-delete" hidden><p id="dict-delete-text"></p><div class="actions"><button id="dict-delete" class="danger">'+lexText.delete+'</button><button id="dict-cancel-delete">'+lexText.cancel+'</button></div></div><div class="actions"><button id="dict-remove" disabled>'+lexText.delete+'</button><button id="dict-close">'+lexText.close+'</button></div><p id="dict-feedback" aria-live="polite"></p>');
 const q=id=>d.querySelector('#'+id);let busy=true,pending=null;
 const active=()=>lexiconCatalog.lists.find(x=>x.id===lexiconCatalog.active);
 function check(){
  const w=normalizeWord(q('dict-word').value),a=active();
  q('dict-open').textContent=w?lexText.copy:lexText.open;
  const known=!!w&&!!personalLexicon&&!!a;const present=known&&personalLexicon.has(w);
  q('dict-word').classList.toggle('dict-valid',present);q('dict-word').classList.toggle('dict-invalid',known&&!present);
  if(known&&!present)q('dict-word').setAttribute('aria-invalid','true');else q('dict-word').removeAttribute('aria-invalid');
  q('dict-result').textContent=!w?'':personalLexicon&&a?(personalLexicon.has(w)?lexText.present:lexText.absent)+lexText.in+a.name+lexText.end:lexText.unavailable;
 }
 function controls(){
  for(const id of ['dict-select','dict-file','dict-name','dict-target','dict-save','dict-cancel-import','dict-delete','dict-cancel-delete'])q(id).disabled=busy||!!lexiconError;
  q('dict-remove').disabled=busy||!!lexiconError||!active();
  q('dict-close').disabled=busy;
 }
 function render(){
  const a=active(),lists=lexiconCatalog.lists;
  q('dict-select').innerHTML='<option value="">'+esc(lexText.none)+'</option>'+lists.map(x=>'<option value="'+esc(x.id)+'">'+esc(x.name)+' ('+x.count+')</option>').join('');
  q('dict-select').value=lexiconCatalog.active||'';
  q('dict-status').textContent=(a?a.count+lexText.words:lists.length?lexText.none:lexText.empty)+' · '+lists.length+lexText.stored;
  controls();check();
 }
 function clearImport(){pending=null;q('dict-import').hidden=true;q('dict-file').value='';}
 function clearDelete(){q('dict-confirm-delete').hidden=true;}
 async function operation(fn){
  if(busy||lexiconError)return;
  busy=true;controls();q('dict-feedback').textContent='';
  try{await fn();}catch(e){notifyUser(lexText.error+e.message);}
  finally{busy=false;if(d.open)render();}
 }
 q('dict-word').oninput=check;q('dict-open').onclick=()=>openDictionary(q('dict-word').value);q('dict-close').onclick=()=>{if(!busy)d.close();};
 d.addEventListener('cancel',e=>{if(busy)e.preventDefault();});
 q('dict-select').onchange=()=>{const id=q('dict-select').value||null;clearDelete();clearImport();operation(()=>storeLexiconCatalog({...lexiconCatalog,active:id}));};
 q('dict-file').onchange=()=>{const f=q('dict-file').files[0];if(!f)return;clearImport();clearDelete();operation(async()=>{
  if(f.size>8*1024*1024)throw new Error(lexText.large);
  const words=[...new Set((await f.text()).split(/\r?\n/).map(x=>x.trim()).filter(x=>/^[A-Za-z]{2,15}$/.test(x)).map(normalizeWord))];
  if(!words.length)throw new Error(lexText.badfile);
  pending={text:words.join('\n'),count:words.length};q('dict-preview').textContent=words.length+lexText.pending;
  q('dict-name').value=f.name.replace(/\.txt$/i,'').slice(0,100);
  q('dict-target').innerHTML='<option value="">'+esc(lexText.new)+'</option>'+lexiconCatalog.lists.map(x=>'<option value="'+esc(x.id)+'">'+esc(lexText.replace+x.name)+'</option>').join('');
  q('dict-save').textContent=lexText.add;q('dict-import').hidden=false;
 });};
 q('dict-target').onchange=()=>{q('dict-save').textContent=q('dict-target').value?lexText.saveReplace:lexText.add;};
 q('dict-cancel-import').onclick=clearImport;
 q('dict-save').onclick=()=>operation(async()=>{
  if(!pending)return;
  const name=q('dict-name').value.trim(),target=q('dict-target').value;
  if(!name)throw new Error(lexText.nameRequired);
  if(target&&!lexiconCatalog.lists.some(x=>x.id===target))throw new Error(lexText.missing);
  const id=target||('list-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2));
  const entry={id,name,...pending};
  const lists=target?lexiconCatalog.lists.map(x=>x.id===target?entry:x):[...lexiconCatalog.lists,entry];
  await storeLexiconCatalog({active:id,lists});clearImport();q('dict-feedback').textContent=lexText.done;
 });
 q('dict-remove').onclick=()=>{if(!active())return;clearImport();q('dict-delete-text').textContent=lexText.deleteConfirm+active().name;q('dict-confirm-delete').hidden=false;};
 q('dict-cancel-delete').onclick=clearDelete;
 q('dict-delete').onclick=()=>operation(async()=>{
  const lists=lexiconCatalog.lists.filter(x=>x.id!==lexiconCatalog.active);
  await storeLexiconCatalog({active:lists[0]?.id||null,lists});clearDelete();q('dict-feedback').textContent=lexText.removed;
 });
 lexiconReady.then(()=>{if(!d.open)return;busy=false;render();if(lexiconError)notifyUser(lexText.error+lexiconError.message);});
 check();
}
function validateRecord(turn){
 if(!game.verifyAll){record(turn);return;}
 const words=turn.words?.map(w=>w.text)||[];
 const local=personalLexicon&&words.length?words.map(w=>w+' : '+(personalLexicon.has(w)?'present':'absent')).join(' · '):'';
 if(local&&words.every(w=>personalLexicon.has(w))){record(turn);return;}
 const d=dialog('<h2>Family word check</h2><p>Check all words formed'+(words.length?' : <strong>'+words.map(esc).join(', ')+'</strong>':' (including crosswords)')+' against CSW24. Website results are not retrieved automatically.</p>'+(local?'<p>Personal word list: '+esc(local)+'</p>':'')+'<button id="family-dict" class="full">Open Collins word checker</button><div class="actions"><button id="family-back">Edit</button><button id="family-reject">Rejected play</button><button id="family-ok" class="primary">All valid</button></div>');
 $('family-dict').onclick=()=>openDictionary();$('family-back').onclick=()=>d.close();$('family-reject').onclick=()=>{d.close();record({points:0,tiles:[],label:'Rejected play'});};$('family-ok').onclick=()=>{d.close();try{record(turn);}catch(e){notifyUser(e.message);}};
}
function contestDialog(){
 const last=game.turns.at(-1);if(!last||last.contested||['Pass','Exchange','Rejected play'].includes(last.label))throw new Error('No last play to challenge.');
 const words=last.words?.map(w=>w.text)||(/^([A-Z]{2,15})( \/ [A-Z]{2,15})*$/.test(last.label)?last.label.split(' / '):[]);
 const d=dialog('<h2>Challenge last play</h2><p>'+esc(game.players[last.player])+' · '+last.points+' points. Challenge before drawing tiles or the next turn.</p><label for="challenger">Challenging player</label><select id="challenger">'+game.players.map((p,i)=>i===last.player?'':'<option value="'+i+'" '+(i===summarize(game).active?'selected':'')+'>'+esc(p)+'</option>').join('')+'</select><button id="challenge-dict" class="full">Open Collins word checker</button><div id="challenge-words"></div><label class="check"><input id="challenge-penalty" type="checkbox"> Award 5 points per challenged word to the challenged player if every challenged word is valid (optional)</label><div class="actions"><button id="challenge-cancel">Cancel</button><button id="challenge-save" class="primary">Apply</button></div>');
 $('challenge-words').innerHTML=words.length?words.map((w,i)=>'<label>'+esc(w)+(personalLexicon?' · personal word list: '+(personalLexicon.has(w)?'present':'absent'):'')+'</label><select data-verdict="'+i+'"><option value="">Not challenged</option><option value="yes">Valid</option><option value="no">Invalid</option></select>').join(''):'<label>Challenged words (space-separated)</label><input id="manual-challenge" placeholder="e.g. CATS GARDENS"><div id="manual-verdicts"></div>';
 let manualWords=[];if(!words.length)$('manual-challenge').oninput=()=>{manualWords=$('manual-challenge').value.trim().split(/\s+/).map(normalizeWord).filter(w=>w.length>=2);$('manual-verdicts').innerHTML=manualWords.map((w,i)=>'<label>'+esc(w)+(personalLexicon?' · personal word list: '+(personalLexicon.has(w)?'present':'absent'):'')+'</label><select data-verdict="'+i+'"><option value="">To check</option><option value="yes">Valid</option><option value="no">Invalid</option></select>').join('');};
 $('challenge-dict').onclick=()=>openDictionary();$('challenge-cancel').onclick=()=>d.close();$('challenge-save').onclick=()=>{try{const choices=[...d.querySelectorAll('[data-verdict]')];if(!words.length&&choices.some(x=>!x.value))throw new Error('Check every challenged word.');const decisions=choices.filter(x=>x.value).map(x=>({word:(words.length?words:manualWords)[Number(x.dataset.verdict)],valid:x.value==='yes'}));game=contestLast(game,decisions,Number($('challenger').value),$('challenge-penalty').checked);save();resetDraft();d.close();play();beginTimer();offerEnd();}catch(e){notifyUser(e.message);}};
}
function saveProfiles(){
 try{localStorage.setItem(storeKey,JSON.stringify(data));}
 catch(e){notifyUser('Could not save: '+e.message);}
}
function settings(){
 screen='settings';
 mount(title('Game log','Settings')+'<div class="panel stack"><h2>My profile</h2><label for="self-name">My name or nickname</label><input id="self-name" maxlength="40" placeholder="e.g. Alex" value="'+esc(data.selfName||'')+'"><p class="muted">Your name will be suggested for new games. Leave blank to disable.</p><button id="self-save" class="primary">Save my nickname</button></div>'+'<div class="panel stack"><h2>Saved players</h2><p class="muted">New players are saved automatically. Removing a player from this list does not delete their games.</p>'+data.profiles.map((p,i)=>'<div class="row spread"><strong>'+esc(p)+(data.selfName&&profileKey(p)===profileKey(data.selfName)?' <span class="pill">Me</span>':'')+'</strong>'+btn('Remove','profile-remove:'+i,'danger')+'</div>').join('')+'<label for="profile-name">Add player</label><input id="profile-name" maxlength="40" placeholder="Name"><button id="profile-add" class="primary">Save</button></div><div class="foot"><button data-act="donation" class="coffee-button">☕ Buy the developer a coffee</button><p class="muted">Optional donation · Revolut</p></div>');
 $('self-save').onclick=()=>{try{data=setPersonalName(data,$('self-name').value);saveProfiles();settings();notifyUser(data.selfName?'Nickname saved.':'Nickname disabled.');}catch(e){notifyUser(e.message);}};
 $('profile-add').onclick=()=>{
  const p=$('profile-name').value.trim();
  if(!p||data.profiles.some(x=>profileKey(x)===profileKey(p))){notifyUser('Empty or already saved name.');return;}
  data.profiles=registerProfiles(data.profiles,[p]);saveProfiles();settings();
 };
}
function removeProfile(index){
 const name=data.profiles[index];if(name==null)return;
 const d=dialog('<h2>Remove '+esc(name)+' ?</h2><p>This player will no longer be suggested for new games. Their history and statistics are retained.'+(data.selfName&&profileKey(data.selfName)===profileKey(name)?' Your personal nickname will also be disabled.':'')+'</p><div class="actions"><button id="profile-remove-cancel">Cancel</button><button id="profile-remove-confirm" class="danger">Remove player</button></div>');
 $('profile-remove-cancel').onclick=()=>d.close();
 $('profile-remove-confirm').onclick=()=>{data=forgetProfile(data,name);saveProfiles();d.close();settings();};
}
$('home').onclick=home;
document.addEventListener('input',e=>{const el=e.target;if(el.dataset.rackInput!=null){rackDrafts[Number(el.dataset.rackInput)]=el.value;confirmed=false;const c=$('confirm-racks');if(c)c.checked=false;updateManualRacks();return;}if(el.dataset.name!=null)setupNames[Number(el.dataset.name)]=el.value;if(el.id==='manual-tiles')manualTiles=el.value;if(el.id==='word'){const next=normalizeWord(el.value).slice(0,15);if(next!==word){connectionChoice=null;primary=primary.map(c=>c.autoOld||!c.fresh?letterCell(c.letter):c);}word=next;const pos=el.selectionStart;el.value=word;primary=[...word].map((l,i)=>primary[i]?.letter===l?primary[i]:letterCell(l));syncMain();secondary.forEach(w=>w.forEach(c=>{if(c.ref!=null&&(!primary[c.ref]?.fresh||primary[c.ref]?.letter!==c.letter)){c.ref=null;c.chosen=false;}}));syncCrosses();const holder=el.closest('.panel');const tmp=document.createElement('div');tmp.innerHTML=wordForm();holder.querySelector('#main-connection-area').replaceWith(tmp.querySelector('#main-connection-area'));const replacement=tmp.querySelector('.tilegrid');holder.querySelector('.tilegrid').replaceWith(replacement);const crossBlocks=[...holder.querySelectorAll('.panel')];const nextBlocks=[...tmp.querySelectorAll('.panel')];crossBlocks.forEach((block,j)=>block.replaceWith(nextBlocks[j]));updatePreview();try{el.setSelectionRange(pos,pos);}catch{}}if(el.dataset.cross!=null){const j=Number(el.dataset.cross),v=normalizeWord(el.value).slice(0,15),pos=el.selectionStart;secondary[j]=[...v].map(l=>({letter:l,ref:null,blank:false}));syncCrosses();el.value=v;const block=el.closest('.panel'),tmp=document.createElement('div');tmp.innerHTML=crossHtml(secondary[j],j);const newBlock=tmp.firstElementChild;while(el.nextSibling)el.nextSibling.remove();const newInput=newBlock.querySelector('input');while(newInput.nextSibling)block.append(newInput.nextSibling);updatePreview();el.setSelectionRange(pos,pos);}});
document.addEventListener('change',e=>{const el=e.target;if(el.id==='verify-all')setupVerify=el.checked;if(el.id==='main-connection'){connectionChoice=el.value||null;applyMainConnection(null);syncMain();play();}if(el.id==='timer')setupTimer=Number(el.value);if(el.id==='bonus-included'){manualBonusIncluded=el.checked;play();}if(el.id==='track'){track=el.checked;play();}if(el.id==='finisher'){finisher=el.value===''?null:Number(el.value);if(finisher!==null){racks[finisher]=[];rackDrafts[finisher]='';}confirmed=false;finishScreen();}if(el.id==='confirm-racks')confirmed=el.checked;if(el.dataset.ref){const [j,i]=el.dataset.ref.split(':').map(Number);const c=secondary[j][i];c.ref=['old','blank'].includes(el.value)?null:Number(el.value);c.blank=el.value==='blank';play();}});
document.addEventListener('click',e=>{const el=e.target.closest('[data-act]');if(!el||el.disabled)return;const [a,b,c,k]=el.dataset.act.split(':');try{switch(a){
case 'home':home();break;
case 'new':setupNames=suggestedPlayers(data);setupTimer=data.timer;setupVerify=data.verifyAll;setup();break;
case 'add-player':setupNames.push('');setup();break;
case 'pick-player':{const i=Number(b),d=dialog('<h2>Choose a player</h2><input id="player-search" placeholder="Search"><div class="stack" id="player-list"></div><button id="player-cancel">Cancel</button>');function render(){const q=$('player-search').value.toLowerCase();$('player-list').innerHTML=data.profiles.filter(p=>p.toLowerCase().includes(q)).map(p=>'<button data-player="'+esc(p)+'">'+esc(p)+(data.selfName&&profileKey(p)===profileKey(data.selfName)?' · Me':'')+'</button>').join('');}$('player-search').oninput=render;$('player-list').onclick=e=>{const p=e.target.closest('[data-player]');if(p){setupNames[i]=p.dataset.player;d.close();setup();}};$('player-cancel').onclick=()=>d.close();render();break;}
case 'remove':setupNames.splice(Number(b),1);setup();break;
case 'start':game=newGame(setupNames.map(n=>data.profiles.find(p=>profileKey(p)===profileKey(n))??n));game.timer=setupTimer;game.verifyAll=setupVerify;data.verifyAll=setupVerify;data.profiles=registerProfiles(data.profiles,game.players);data.names=[...game.players];data.timer=setupTimer;resetDraft();save();play();beginTimer();break;
case 'resume':game=data.games.find(g=>g.id===b);resetDraft();if(game.result)results();else{save();play();beginTimer();}break;
case 'settings':case 'profiles':settings();break;case 'donation':if(window.NativeShare?.donation)window.NativeShare.donation();else window.open('https://revolut.me/jasumino','_blank','noopener,noreferrer');break;case 'profile-remove':removeProfile(Number(b));break;case 'dictionary':dictionary();break;case 'contest':contestDialog();break;case 'history':history();break;case 'stats':stats();break;
case 'mode':mode=b;play();break;
case 'key':amount=b==='C'?'':b==='⌫'?amount.slice(0,-1):(amount+b).replace(/^0+(?=\d)/,'').slice(0,4);play();break;
case 'count':manualCount=Number(b);if(manualCount!==7)manualBonusIncluded=false;play();break;case 'submit-manual':{const points=Number(amount||0),tiles=track?parseTiles(manualTiles):null;if(!manualCount)throw new Error('Enter the number of tiles played.');if(track&&tiles.length!==manualCount)throw new Error('The entered letters must match the number of tiles played.');validateRecord({points:manualScore(points,manualCount,manualBonusIncluded),tiles,tileCount:manualCount,label:'Manual score'});break;}
case 'cell':cellDialog(Number(b));break;
case 'extend':extensionDialog();break;case 'cross-extend':extensionDialog(Number(b));break;case 'cross-history':{const j=Number(b),w=secondary[j];const m=crossExtensions(game,primary,w.map(c=>c.letter).join(''))[Number(c)];secondary[j]=applyCrossExtension(w,m);play();break;}
case 'cross-match':{const j=Number(b),i=Number(c),ref=Number(k);secondary[j]=secondary[j].map((cell,n)=>{return {...cell,ref:n===i?ref:null,chosen:n===i};});play();break;}
case 'cross-blank':{const cell=secondary[Number(b)][Number(c)];if(cell.ref==null)cell.blank=!cell.blank;play();break;}
case 'cross-add':secondary.push([]);play();document.querySelector('[data-cross="'+(secondary.length-1)+'"]').focus();break;
case 'cross-remove':secondary.splice(Number(b),1);play();break;
case 'submit-word':syncCrosses();validateRecord(calculateWords(primary,secondary,{opening:isOpeningMove(game)}));break;
case 'pass':record({points:0,tiles:[],label:'Pass'});break;
case 'exchange':{const s=summarize(game);if(s.countsKnown&&s.bag<7)throw new Error('At least seven tiles must remain in the bag to exchange.');record({points:0,tiles:[],label:'Exchange'});break;}
case 'undo':if(game.turns.length&&confirm('Undo last turn ?')){game={...game,turns:game.turns.slice(0,-1)};save();resetDraft();play();beginTimer();}break;
case 'edit':editTurn(Number(b));break;
case 'timer':beginTimer();break;
case 'finish':startFinish();break;
case 'rack-blank':{const i=Number(b),input=$('rack-input-'+i);rackDrafts[i]+='?';input.value=rackDrafts[i];input.dispatchEvent(new Event('input',{bubbles:true}));input.focus();break;}
case 'rack-add':racks[Number(b)].push(c);confirmed=false;finishScreen();break;
case 'rack-remove':racks[Number(b)].splice(Number(c),1);confirmed=false;finishScreen();break;
case 'auto-rack':{const i=1-finisher;const available=remaining([...summarize(game).placed,...racks.flat()]);const extra=Object.entries(available).flatMap(([t,n])=>Array(n).fill(t));if(racks[i].length+extra.length>7)throw new Error('More than seven tiles: check previous turns.');racks[i].push(...extra);finishScreen();break;}
case 'confirm-finish':if(!summarize(game).complete)racks=readManualRacks();if((!summarize(game).complete||finisher===null)&&!confirmed)throw new Error('Confirm the actual racks.');game=closeGame(game,racks,finisher);save();results();break;
case 'back-play':play();beginTimer();break;case 'share':share();break;
}}catch(e){notifyUser(e.message);}});
home();

