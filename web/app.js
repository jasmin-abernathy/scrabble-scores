'use strict';
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const btn=(label,action,cls='')=>'<button class="'+cls+'" data-act="'+action+'">'+label+'</button>';
const storeKey='compteur-lettres-v1';
let data={games:[],current:null,names:['',''],timer:0,profiles:[],selfName:'',verifyAll:false};
try{const saved=JSON.parse(localStorage.getItem(storeKey));if(saved&&Array.isArray(saved.games))data={...data,...saved,profiles:restoreProfiles(saved)};}catch{}
let manualCount=null,manualBonusIncluded=false,connectionChoice=null,setupVerify=false;
let game=data.games.find(g=>g.id===data.current)||null,screen='home',mode='manual',amount='',manualTiles='',track=false,primary=[],secondary=[],word='',racks=[],rackDrafts=[],finisher=null,confirmed=false,noticeId,deadline=0,timerId;
function save(){try{if(game){const i=data.games.findIndex(g=>g.id===game.id);if(i<0)data.games.push(game);else data.games[i]=game;data.current=game.result?null:game.id;}localStorage.setItem(storeKey,JSON.stringify(data));}catch(e){notifyUser('Impossible de sauvegarder : '+e.message);}}
function notifyUser(s){const d=document.querySelector('dialog[open]');if(d){let n=d.querySelector('.dialog-error');if(!n){n=document.createElement('p');n.className='dialog-error';n.setAttribute('role','alert');d.prepend(n);}n.textContent=s;return;}$('notice').textContent=s;clearTimeout(noticeId);noticeId=setTimeout(()=>$('notice').textContent='',6000);}
function mount(html){$('app').innerHTML=html;}
function title(k,t,d=''){return '<div class="kicker">'+k+'</div><h1>'+t+'</h1>'+(d?'<p class="muted">'+d+'</p>':'');}
function home(){screen='home';clearInterval(timerId);const active=data.games.filter(g=>!g.result);const finished=data.games.filter(g=>g.result).length;mount(title('Carnet de jeu','À vous de jouer','Le comptage du Scrabble francophone, avec comptage hors ligne.')+'<div class="panel stack">'+btn('Nouvelle partie','new','primary')+active.map(g=>btn('Reprendre · '+esc(g.players.join(' / ')),'resume:'+g.id)).join('')+'</div><div class="grid"><div class="panel"><div class="score">'+finished+'</div><small>Parties terminées</small></div><div class="panel"><div class="score">'+active.length+'</div><small>En cours</small></div></div><div class="panel stack">'+btn('Historique des parties','history')+btn('Statistiques','stats')+btn('Paramètres','settings')+btn('Vérifier un mot','dictionary')+'</div><div class="panel"><h2>Dictionnaire de référence</h2><p><strong>L’Officiel du Scrabble (ODS 9)</strong>, Larousse, édition en vigueur du 1er janvier 2024 au 31 décembre 2027. Référence de la Fédération internationale de Scrabble francophone.</p><p class="muted">Le lexique officiel n’est pas fourni. Le vérificateur de la FFSc s’ouvre dans le navigateur (connexion requise).</p>'+btn('Vérificateur officiel FFSc','dictionary')+'</div><div class="foot">Aucun compte · Aucune publicité · Application indépendante · Création : Jasmin Lévêque (Le Potager du Web) · MIT</div>');}
let setupNames=[],setupTimer=0;
function setup(){screen='setup';mount(title('Nouvelle partie','Les joueurs','De 2 à 4 joueurs, dans l’ordre de passage.')+'<div class="panel">'+setupNames.map((n,i)=>'<label for="name'+i+'">Joueur '+(i+1)+'</label><div class="row"><input style="flex:1" id="name'+i+'" data-name="'+i+'" maxlength="40" list="saved-players" placeholder="Prénom" value="'+esc(n)+'">'+(data.profiles.length?btn('Choisir','pick-player:'+i):'')+(setupNames.length>2?btn('Retirer','remove:'+i):'')+'</div>').join('')+(setupNames.length<4?'<br>'+btn('+ Ajouter un joueur','add-player','full'):'')+'<datalist id="saved-players">'+data.profiles.map(p=>'<option value="'+esc(p)+'"></option>').join('')+'</datalist><p class="muted">Saisissez un prénom ou sélectionnez un joueur enregistré. Tout nouveau joueur sera enregistré automatiquement au démarrage de la partie.</p><label class="check"><input id="verify-all" type="checkbox" '+(setupVerify?'checked':'')+'> Vérifier tous les mots avant de valider (mode familial)</label><label for="timer">Chronomètre par tour</label><select id="timer">'+[0,30,45,60,90,120,180,240,300].map(n=>'<option value="'+n+'" '+(n===setupTimer?'selected':'')+'>'+(n?n+' secondes':'Désactivé')+'</option>').join('')+'</select><br><br>'+btn('Commencer la partie','start','primary full')+'</div>');}
function resetDraft(){amount='';manualTiles='';manualCount=null;manualBonusIncluded=false;connectionChoice=null;word='';primary=[];secondary=[];}
function beginTimer(){clearInterval(timerId);deadline=game.timer?Date.now()+game.timer*1000:0;if(deadline){tick();timerId=setInterval(tick,250);}}
function tick(){const el=$('clock');if(!el)return;const s=Math.max(0,Math.ceil((deadline-Date.now())/1000));el.textContent=Math.floor(s/60)+':'+String(s%60).padStart(2,'0');if(!s)clearInterval(timerId);}
const playerColors=['#39846b','#bd693b','#477eac','#9258a3'];
function cards(summary){return '<div class="grid">'+game.players.map((p,i)=>'<div class="player '+(summary.active===i?'active':'')+'" style="--player-color:'+playerColors[i]+'"><div class="row spread"><strong>'+esc(p)+'</strong>'+(summary.active===i?'<span class="pill">À jouer</span>':'')+'</div><div class="score">'+summary.scores[i]+'</div><small>'+summary.placedCounts[i]+' posé(s)'+(summary.countsKnown?' · '+summary.rackCounts[i]+' au chevalet':'')+'</small></div>').join('')+'</div>';}
function manualForm(){return '<div class="number">'+(amount||'0')+'</div><div class="keypad">'+['1','2','3','4','5','6','7','8','9','C','0','⌫'].map(x=>btn(x,'key:'+x)).join('')+'</div><label>Nombre de jetons posés (obligatoire)</label><div class="count-buttons">'+Array.from({length:summarize(game).rackCounts?.[summarize(game).active]??7},(_,i)=>btn(i+1,'count:'+(i+1),manualCount===i+1?'primary':'')).join('')+'</div>'+(manualCount===7?'<div class="panel"><strong>Scrabble ! +50 points</strong><label class="check"><input id="bonus-included" type="checkbox" '+(manualBonusIncluded?'checked':'')+'> Bonus déjà inclus dans le score saisi</label><strong>Total : '+(Number(amount||0)+(manualBonusIncluded?0:50))+' points</strong></div>':'')+'<label class="check"><input type="checkbox" id="track" '+(track?'checked':'')+'> Préciser les lettres posées (facultatif)</label>'+(track?'<label for="manual-tiles">Nouveaux jetons uniquement (? = joker)</label><input id="manual-tiles" value="'+esc(manualTiles)+'" maxlength="20" placeholder="Ex. ABE?">':'')+'<p class="muted note">Ne comptez pas les lettres déjà sur le plateau. Pour un tour sans pose, utilisez Passer ou Échanger.</p>'+btn('Valider le score','submit-manual','primary full');}
function letterCell(letter){return {letter,tile:letter,fresh:true,letterMultiplier:1,wordMultiplier:1};}
function tileLabel(c){return !c.fresh?(c.tile==='?'?'Joker posé':'Déjà posée'):[c.tile==='?'?'Joker':'',c.letterMultiplier>1?'L×'+c.letterMultiplier:'',c.wordMultiplier>1?'M×'+c.wordMultiplier:''].filter(Boolean).join(' · ')||'Normale';}
function tileHtml(c,i){return '<div class="tilegroup"><button class="tile '+(!c.fresh?'existing':c.wordMultiplier>1?'word':c.letterMultiplier>1?'special':'')+'" data-act="cell:'+i+'" aria-label="Configurer '+c.letter+' '+(i+1)+'">'+c.letter+'<sub>'+TILES[c.tile][1]+'</sub></button><span class="note">'+tileLabel(c)+'</span></div>';}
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
 if(!matches.length)return '<p class="muted">Aucun raccord connu. Si des tours ont été saisis manuellement, indiquez les anciennes lettres en les touchant, ou ajoutez un mot formé en plus.</p>';
 const chosen=matches.find(m=>connectionChoice===m.id+':'+m.i+':'+m.j);
 return '<div class="connection"><label for="main-connection">Raccord avec le plateau</label><select id="main-connection"><option value="">'+(matches.length===1?'Raccord unique détecté':'Choisir la lettre réellement commune')+'</option>'+matches.map(m=>{const v=m.id+':'+m.i+':'+m.j;return '<option value="'+v+'" '+((chosen===m||matches.length===1&&connectionChoice!=='manual')?'selected':'')+'>'+m.letter+' · '+esc(word)+' ('+(m.i+1)+') avec '+esc(m.text)+' ('+(m.j+1)+')</option>';}).join('')+'<option value="manual" '+(connectionChoice==='manual'?'selected':'')+'>Raccord manuel / mot déjà complété</option></select><p class="muted note">Les mots identiques peuvent être posés à plusieurs endroits. Confirmez le raccord réel ; touchez les autres lettres déjà présentes si nécessaire.</p></div>';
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
 const historyOptions=extensions.length?'<div class="stack"><small>Prolongements repérés dans l’historique</small>'+extensions.map((m,i)=>btn(esc(m.entry.text)+' → '+esc(w.map(c=>c.letter).join(''))+' · '+m.letter,'cross-history:'+j+':'+i,w[0]?.replaces===m.entry.id?'primary':'')).join('')+'</div>':'';
 const selected=w.findIndex(c=>c.ref!=null);
 const chosen=selected>=0?w[selected]:null;
 const options=matches.length>1?'<div class="stack"><p class="muted">Plusieurs raccords possibles : choisissez la lettre réellement commune sur le plateau.</p>'+matches.map(({i,k,letter})=>btn((w[i].ref===k?'✓ ':'')+letter+' · '+esc(word)+' ('+(k+1)+') ↔ '+esc(w.map(c=>c.letter).join(''))+' ('+(i+1)+')','cross-match:'+j+':'+i+':'+k,w[i].ref===k?'primary':'')).join('')+'</div>':'';
 const status=w.length<2?'Écrivez le mot entier, y compris les lettres déjà sur le plateau.':!matches.length?'Aucune nouvelle lettre commune. Vérifiez le mot complet ou le statut des lettres du mot principal.':chosen?'Raccord : '+chosen.letter+' (même jeton que dans '+esc(word)+'). Les autres lettres étaient déjà posées.':'Choisissez le raccord réel ci-dessous.';
 const tiles=w.map((c,i)=>{const linked=c.ref!=null;const p=linked?primary[c.ref]:null;return '<div class="tilegroup"><button type="button" class="tile '+(linked?'special':'existing')+'" '+(linked?'disabled':'data-act="cross-joker:'+j+':'+i+'"')+' aria-label="'+(linked?'Lettre commune ':'Joker déjà posé : ')+c.letter+'">'+c.letter+'<sub>'+(linked?TILES[p.tile][1]:c.blank?0:TILES[c.letter][1])+'</sub></button><span class="note">'+(linked?'Commune':c.blank?'Joker posé':'Déjà posée')+'</span></div>';}).join('');
 return '<div class="panel"><div class="row spread"><h3>Mot formé en plus '+(j+1)+'</h3>'+btn('Retirer','cross-remove:'+j)+'</div><input aria-label="Mot secondaire '+(j+1)+'" data-cross="'+j+'" value="'+esc(w.map(c=>c.letter).join(''))+'" placeholder="Ex. CHATS" maxlength="15" autocapitalize="characters"><p class="muted note" style="max-width:none">'+status+'</p>'+btn('Compléter un mot du plateau','cross-extend:'+j,'full')+'<div class="tilegrid">'+tiles+'</div>'+historyOptions+options+(w.length?'<p class="muted note" style="max-width:none">Touchez une lettre déjà posée seulement si elle est un joker.</p>':'')+'</div>';
}
function extensionDialog(crossIndex=null){
 const entries=knownWords(game);
 const d=dialog('<h2>Prolonger un mot déjà posé</h2><p>Choisissez un mot connu ou saisissez un mot d’un tour manuel.</p><label for="word-search">Rechercher sur le plateau</label><input id="word-search" placeholder="Rechercher un mot" autocomplete="off"><label for="old-select">Mots déjà posés</label><select id="old-select"></select><label for="old-word">Mot déjà posé</label><input id="old-word" placeholder="Ex. CHAT" maxlength="15" autocapitalize="characters"><label for="extended-word">Mot obtenu</label><input id="extended-word" value="'+esc(crossIndex===null?word:secondary[crossIndex].map(c=>c.letter).join(''))+'" placeholder="Ex. CHATS" maxlength="15" autocapitalize="characters"><div id="extension-choices"></div><div class="actions"><button id="cancel-extension">Annuler</button><button class="primary" id="apply-extension" disabled>Appliquer</button></div>');
 let offsets=[],old='',next='',entry=null;
 function filter(){const q=normalizeWord($('word-search').value);$('old-select').innerHTML='<option value="">Saisie libre</option>'+entries.filter(w=>w.text.includes(q)).map(w=>'<option value="'+w.id+'">'+esc(w.text)+'</option>').join('');if(entry)$('old-select').value=entry.id;}
 function refresh(){old=normalizeWord($('old-word').value);next=normalizeWord($('extended-word').value);offsets=extensionOffsets(old,next);if(crossIndex!==null)offsets=offsets.filter(()=>next.length-old.length===1);$('extension-choices').innerHTML=offsets.length?'<label for="extension-offset">Lettres déjà posées</label><select id="extension-offset">'+offsets.map(i=>'<option value="'+i+'">'+esc(next.slice(0,i))+' ['+esc(old)+'] '+esc(next.slice(i+old.length))+'</option>').join('')+'</select><p class="muted">Seules les lettres hors des crochets sont nouvelles.</p>':'<p class="muted">Le mot obtenu doit prolonger le mot déjà posé'+(crossIndex!==null?' avec une seule nouvelle lettre commune':' au début ou à la fin')+'.</p>';$('apply-extension').disabled=!offsets.length;}
 $('word-search').oninput=filter;$('old-select').onchange=()=>{entry=entries.find(w=>w.id===$('old-select').value)||null;if(entry){$('old-word').value=entry.text;if(!$('extended-word').value)$('extended-word').value=entry.text;}refresh();};
 $('old-word').oninput=()=>{if(entry&&normalizeWord($('old-word').value)!==entry.text){entry=null;$('old-select').value='';}refresh();};$('extended-word').oninput=refresh;$('cancel-extension').onclick=()=>d.close();
 $('apply-extension').onclick=()=>{const i=Number($('extension-offset').value),source=entry||(entries.filter(w=>w.text===old).length===1?entries.find(w=>w.text===old):{text:old});if(crossIndex===null){word=next;primary=extensionCells(source,next,i);connectionChoice='extension';}else{const cells=extensionCells(source,next,i),newIndex=cells.findIndex(c=>c.fresh),matches=primary.flatMap((c,k)=>c.fresh&&c.letter===cells[newIndex].letter?[k]:[]);if(!matches.length){notifyUser('Le nouveau jeton doit aussi être posé dans le mot principal.');return;}secondary[crossIndex]=cells.map((c,k)=>({letter:c.letter,blank:!c.fresh&&c.tile==='?',ref:k===newIndex&&matches.length===1?matches[0]:null,chosen:k===newIndex&&matches.length===1,...(k===0?{explicitHistory:true,replaces:source.id,allowedIndex:newIndex}:{})}));}syncCrosses();d.close();play();};
 filter();refresh();
}
function preview(){try{syncCrosses();if(!isOpeningMove(game)&&connectionChoice!=='extension'&&connectionChoice!=='manual'&&!primary.some(c=>!c.fresh)&&mainMatches().length>1)throw new Error('Choisissez le raccord avec un mot du plateau.');if(!isOpeningMove(game)&&knownWords(game).length&&connectionChoice!=='manual'&&connectionChoice!=='extension'&&!primary.some(c=>!c.fresh)&&!secondary.length)throw new Error('Indiquez le raccord au plateau ou ajoutez un mot formé en plus.');if(secondary.some(w=>w.length>=2&&crossCandidates(primary,w).length>1&&!w.some(c=>c.ref!=null)))throw new Error('Choisissez la lettre commune du mot formé en plus.');const turn=calculateWords(primary,secondary,{opening:isOpeningMove(game)});remaining([...summarize(game).placed,...turn.tiles]);if(turn.tiles.length>(summarize(game).rackCounts?.[summarize(game).active]??7))throw new Error('Trop de jetons pour le chevalet.');return {text:turn.points+' points',valid:true};}catch(e){return{text:primary.length?e.message:'Saisissez un mot',valid:false};}}
function updatePreview(){const p=preview();$('preview').textContent=p.text;document.querySelector('[data-act="submit-word"]').disabled=!p.valid;}
function wordForm(){let p=preview();return (isOpeningMove(game)?'<p class="pill">Premier mot : case centrale ×2 automatique</p>':'')+(isOpeningMove(game)?'':btn('Prolonger un mot déjà posé','extend','full'))+'<label for="word">Mot principal</label><input id="word" value="'+esc(word)+'" maxlength="15" placeholder="Ex. JARDIN" autocomplete="off" autocapitalize="characters"><div id="main-connection-area">'+mainConnectionHtml()+'</div><div class="tilegrid">'+primary.map(tileHtml).join('')+'</div><p class="muted">Touchez une lettre pour modifier son bonus, son statut ou indiquer un joker.</p>'+secondary.map(crossHtml).join('')+(isOpeningMove(game)?'':btn('+ Ajouter un mot formé en plus','cross-add','full'))+'<div class="row spread" style="margin:14px 0"><strong>Total</strong><span class="total" id="preview">'+esc(p.text)+'</span></div><button class="primary full" data-act="submit-word" '+(p.valid?'':'disabled')+'>Valider le tour</button>';}
function turnsHtml(g,editable=false){return g.turns.length?'<ul class="history">'+g.turns.map((t,i)=>'<li><span><strong>'+esc(g.players[t.player])+'</strong><br><small>'+esc(t.label||'Tour '+(i+1))+'</small></span><span><b>'+t.points+' pts</b> '+(t.penalties?.length?'<small> · '+t.penalties.map(p=>esc(g.players[p.player])+' −'+p.points).join(', ')+'</small>':'')+' '+(editable?btn('Corriger','edit:'+i):'')+'</span></li>').reverse().join('')+'</ul>':'<p class="muted">Aucun tour enregistré.</p>';}
function play(){syncCrosses();screen='play';const s=summarize(game);mount(title('Partie en cours','À '+esc(game.players[s.active])+' de jouer')+(game.timer?'<div class="row spread"><span>Chronomètre</span><strong id="clock">—</strong>'+btn('Relancer','timer')+'</div>':'')+cards(s)+'<div class="bag-info"><strong>Sac : '+(s.countsKnown?s.bag+' jeton(s)':'nombre inconnu (anciens tours)')+'</strong></div>'+'<div class="row spread" style="margin-top:12px"><small>Tour '+(game.turns.length+1)+' · v0.1.7</small>'+btn('Terminer la partie','finish','danger')+'</div><div class="turn-quick-actions">'+btn('Passer','pass','turn-pass')+btn('Échanger','exchange','turn-exchange')+'</div><div class="panel"><div class="tabs">'+btn('Score manuel','mode:manual',mode==='manual'?'selected':'')+btn('Calcul par mots','mode:word',mode==='word'?'selected':'')+'</div>'+(mode==='manual'?manualForm():wordForm())+'</div><div class="turn-detail-actions">'+btn('Annuler le dernier tour','undo','turn-undo')+btn('Contester le dernier coup','contest','turn-contest')+btn('Vérifier un mot','dictionary','turn-dictionary')+'</div><div class="panel"><h2>Historique des tours</h2>'+turnsHtml(game,true)+'</div>');tick();}
function record(t){game=addTurn(game,t);save();resetDraft();play();beginTimer();offerEnd();}
function offerEnd(){const s=summarize(game);if(s.finisher===null&&!s.blocked)return;const d=dialog('<h2>'+(s.finisher!==null?'Chevalet vidé, sac vide':'Partie bloquée')+'</h2><p>Vous pouvez encore contester le dernier coup. Confirmez ensuite les chevalets pour calculer les scores définitifs.</p><div class="actions"><button id="end-later">Plus tard</button><button class="primary" id="end-now">Terminer</button></div>');$('end-later').onclick=()=>d.close();$('end-now').onclick=()=>{d.close();startFinish();};}
function startFinish(){const s=summarize(game);racks=game.players.map(()=>[]);rackDrafts=game.players.map(()=>'');finisher=s.finisher;confirmed=false;finishScreen();}

function dialog(html){const d=document.createElement('dialog');d.className='dialog';d.innerHTML=html;document.body.append(d);d.addEventListener('close',()=>d.remove());d.showModal();return d;}
function cellDialog(i){const c=primary[i];const d=dialog('<h2>Lettre '+c.letter+'</h2><label class="check"><input id="existing" type="checkbox" '+(!c.fresh?'checked':'')+'> Déjà présente sur le plateau</label><label class="check"><input id="blank" type="checkbox" '+(c.tile==='?'?'checked':'')+'> Joker (0 point)</label><label>Bonus lettre</label><select id="lm"><option value="1">Normal</option><option value="2">Lettre double</option><option value="3">Lettre triple</option></select><label>Bonus mot</label><select id="wm"><option value="1">Normal</option><option value="2">Mot double</option><option value="3">Mot triple</option></select><br><br><div class="actions"><button id="cancel-cell">Annuler</button><button id="save-cell" class="primary">Appliquer</button></div>');$('lm').value=c.letterMultiplier;$('wm').value=c.wordMultiplier;$('cancel-cell').onclick=()=>d.close();$('save-cell').onclick=()=>{if(c.fresh===$('existing').checked){connectionChoice='manual';delete c.autoOld;delete primary[0].replaces;}c.fresh=!$('existing').checked;c.tile=$('blank').checked?'?':c.letter;c.letterMultiplier=c.fresh?Number($('lm').value):1;c.wordMultiplier=c.fresh?Number($('wm').value):1;if(!c.fresh)secondary.forEach(w=>w.forEach(x=>{if(x.ref===i)x.ref=null;}));d.close();play();};}
function editTurn(i){const t=game.turns[i];const d=dialog('<h2>Corriger le tour</h2><p>'+esc(game.players[t.player])+'</p><label>Points</label><input id="edit-points" type="number" min="0" max="9999" value="'+t.points+'"><label class="check"><input id="edit-track" type="checkbox" '+(t.tiles!==null?'checked':'')+'> Jetons connus</label><label>Nombre de jetons posés (si lettres inconnues)</label><input id="edit-count" type="number" min="0" max="7" value="'+(t.tiles?.length??t.tileCount??'')+'"><label>Jetons nouvellement posés</label><input id="edit-tiles" value="'+esc(t.tiles?.join('')||'')+'"><br><br><div class="actions"><button id="edit-cancel">Annuler</button><button id="edit-save" class="primary">Enregistrer</button></div>');$('edit-cancel').onclick=()=>d.close();$('edit-save').onclick=()=>{try{const points=Number($('edit-points').value);if(!Number.isSafeInteger(points)||points<0||points>9999)throw new Error('Score invalide');if(t.words?.length&&($('edit-track').checked!==true||$('edit-tiles').value!==t.tiles.join('')))throw new Error('Pour modifier les lettres d’un mot, annulez les tours concernés puis ressaisissez-les.');const tileCount=$('edit-count').value===''?undefined:Number($('edit-count').value);if(tileCount!==undefined&&(!Number.isInteger(tileCount)||tileCount<0||tileCount>7))throw new Error('Nombre de jetons invalide.');const tiles=$('edit-track').checked?parseTiles($('edit-tiles').value):null;const next={...game,turns:game.turns.map((x,j)=>j===i?{...x,points,tiles,tileCount:tiles?.length??tileCount}:x)};summarize(next);game=next;save();d.close();play();}catch(e){notifyUser(e.message);}};}
function finishPreview(s,costs){
 return game.players.map((p,i)=>{const adj=i===finisher?costs.reduce((a,b)=>a+b,0):-costs[i];return '<div class="row spread"><span>'+esc(p)+' <small>('+s.scores[i]+', '+(adj>=0?'+':'')+adj+')</small></span><strong>'+(s.scores[i]+adj)+'</strong></div>';}).join('');
}
function readManualRacks(){
 const s=summarize(game);
 const next=rackDrafts.map((raw,i)=>i===finisher?[]:parseTiles(raw));
 for(const [i,r] of next.entries()){
  if(s.rackCounts&&r.length>s.rackCounts[i])throw new Error(game.players[i]+' : trop de jetons pour le chevalet.');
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
   if(count)count.textContent=r.length+' / '+(s.rackCounts?.[i]??7)+' jeton(s)';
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
 const options=game.players.map((p,i)=>s.countsKnown&&(s.bag!==0||s.rackCounts[i]!==0)?'':'<option value="'+i+'" '+(finisher===i?'selected':'')+'>'+esc(p)+' a vidé son chevalet, sac vide</option>').join('');
 const auto=s.complete&&finisher!==null&&game.players.length===2&&count+racks[1-finisher].length<=7?btn('Attribuer automatiquement les jetons restants','auto-rack','full'):'';
 const costs=racks.map(r=>r.reduce((a,t)=>a+TILES[t][1],0));
 const panels=game.players.map((p,i)=>{
   const heading='<div class="row spread"><h2>'+esc(p)+'</h2><strong id="rack-cost-'+i+'">'+costs[i]+' pts</strong></div>';
   const selected=racks[i].map((t,j)=>btn((t==='?'?'Joker':t)+' ×','rack-remove:'+i+':'+j)).join('');
   const tiles=Object.entries(available).filter(([t,n])=>n>0).map(([t,n])=>'<button class="tile" data-act="rack-add:'+i+':'+t+'" '+(racks[i].length>=(s.rackCounts?.[i]??7)?'disabled':'')+' aria-label="Ajouter '+(t==='?'?'joker':t)+'">'+(t==='?'?'☆':t)+'<sub>'+n+'</sub></button>').join('');
   const body=i===finisher?'<p class="muted">Chevalet vide</p>':!s.complete?'<label for="rack-input-'+i+'">Lettres restantes</label><input id="rack-input-'+i+'" data-rack-input="'+i+'" value="'+esc(rackDrafts[i]||'')+'" maxlength="20" placeholder="Ex. A E Z ?" autocapitalize="characters" autocomplete="off" spellcheck="false"><div class="row spread"><small id="rack-count-'+i+'">'+racks[i].length+' / '+(s.rackCounts?.[i]??7)+' jeton(s)</small>'+btn('+ Joker','rack-joker:'+i)+'</div>':'<div class="rack">'+selected+'</div><h3>Ajouter des jetons ('+racks[i].length+'/'+(s.rackCounts?.[i]??7)+')</h3><div class="tilegrid">'+tiles+'</div>';
   return '<div class="panel">'+heading+body+'</div>';
 }).join('');
 const countInfo=s.countsKnown?'<p class="muted">Sac : '+s.bag+' jeton(s). Chevalets attendus : '+s.rackCounts.join(' / ')+'</p>':'';
 const confirmation='<label class="check"><input id="confirm-racks" type="checkbox" '+(confirmed?'checked':'')+'> Je confirme que tous les chevalets sont renseignés'+(finisher!==null?' et le sac est vide.':'.')+'</label>';
 const note=s.complete?'<p class="muted">'+count+' jeton(s) encore non attribué(s)'+(finisher===null?' : considérés dans le sac.':'. Le sac doit être vide.')+'</p>'+ (finisher===null?confirmation:''):confirmation;
 const result=finishPreview(s,costs);
 mount(title('Fin de partie','Les derniers jetons',s.complete?'Répartissez les jetons non posés entre les chevalets.':'Au moins un tour contient des lettres inconnues. Saisissez les lettres réellement restantes sur chaque chevalet (? = joker). Laissez le champ vide si le chevalet est vide.')+'<div class="panel"><label for="finisher">Comment la partie se termine-t-elle ?</label><select id="finisher"><option value="">Partie bloquée / aucun chevalet vidé</option>'+options+'</select>'+auto+countInfo+'</div>'+panels+(!s.complete?'<p id="rack-input-error" class="dialog-error" role="alert"></p>':'')+note+'<div class="panel"><h2>Scores définitifs (aperçu)</h2><div id="rack-result-preview">'+result+'</div></div><div class="stack">'+btn('Confirmer le résultat','confirm-finish','primary')+btn('Revenir à la partie','back-play')+'</div>');
 if(!s.complete)updateManualRacks();
}
function results(){screen='result';clearInterval(timerId);const a=game.result.adjustments;const order=game.players.map((_,i)=>i).sort((i,j)=>a[j].total-a[i].total);const best=a[order[0]].total;const winners=order.filter(i=>a[i].total===best).map(i=>game.players[i]);mount(title('Partie terminée',winners.length>1?'Égalité !':'Bravo '+esc(winners[0])+' !',esc(winners.join(' et '))+' · '+best+' points')+'<div class="panel">'+order.map((i,j)=>'<div class="row spread" style="padding:10px 0;border-bottom:1px solid var(--line)"><span><strong>'+ (order.findIndex(k=>a[k].total===a[i].total)+1)+'. '+esc(game.players[i])+'</strong><br><small>'+a[i].score+' '+(a[i].adjustment>=0?'+':'−')+' '+Math.abs(a[i].adjustment)+' points</small></span><span class="rank">'+a[i].total+'</span></div>').join('')+'</div><div class="panel"><h2>Historique</h2>'+turnsHtml(game)+'</div><div class="stack">'+btn('Partager les résultats','share','primary')+btn('Revenir à l’accueil','home')+'</div>');}
function history(){screen='history';mount(title('Carnet de jeu','Historique')+'<div class="panel stack">'+(data.games.length?[...data.games].reverse().map(g=>btn(esc(g.players.join(' / '))+' · '+new Date(g.date).toLocaleDateString('fr-FR')+' · '+(g.result?'Terminée':'En cours'),'resume:'+g.id)).join(''):'<p>Aucune partie enregistrée.</p>')+'</div>');}
function stats(){screen='stats';const map=new Map();for(const g of data.games.filter(g=>g.result)){const best=Math.max(...g.result.adjustments.map(a=>a.total));g.players.forEach((p,i)=>{const v=map.get(p)||{games:0,wins:0,points:0,best:0};v.games++;const total=g.result.adjustments[i].total;v.points+=total;if(total===best)v.wins++;v.best=Math.max(v.best,...g.turns.filter(t=>t.player===i).map(t=>t.points));map.set(p,v);});}mount(title('Carnet de jeu','Statistiques')+(map.size?[...map].map(([p,v])=>'<div class="panel"><h2>'+esc(p)+'</h2><div class="row spread"><span>Parties : '+v.games+'</span><span>Victoires : '+v.wins+'</span></div><div class="row spread"><span>Moyenne : '+Math.round(v.points/v.games)+'</span><span>Meilleur tour : '+v.best+'</span></div></div>').join(''):'<p>Terminez une partie pour voir les statistiques.</p>'));}
function share(){const text='Scrabble – résultats\n'+game.players.map((p,i)=>p+' : '+game.result.adjustments[i].total+' points').join('\n');if(window.NativeShare?.share){window.NativeShare.share(text);}else if(navigator.share){navigator.share({text}).catch(()=>{});}else{const d=dialog('<h2>Résultats à copier</h2><textarea style="width:100%;min-height:120px">'+esc(text)+'</textarea><br><button id="close-share">Fermer</button>');$('close-share').onclick=()=>d.close();}}
const DICTIONARY_URL='https://www.ffscrabble.fr/verificateur-de-mots/';
function copyDictionaryWord(word){
 const focused=document.activeElement;
 const field=document.createElement('textarea');field.value=word;field.readOnly=true;
 field.style.cssText='position:fixed;left:0;top:0;width:1px;height:1px;opacity:0;pointer-events:none';
 (document.querySelector('dialog[open]')||document.body).appendChild(field);
 let copied=false;
 try{field.focus();field.select();field.setSelectionRange(0,word.length);copied=!!document.execCommand('copy');}catch{}finally{field.remove();focused?.focus();}
 if(!copied){
  try{if(navigator.clipboard?.writeText){navigator.clipboard.writeText(word).catch(()=>notifyUser('Copie impossible : copiez manuellement le mot avant de le coller sur le site officiel.'));return;}}catch{}
  notifyUser('Copie impossible : copiez manuellement le mot avant de le coller sur le site officiel.');
 }
}
function openDictionary(value=''){
 const word=typeof value==='string'?normalizeWord(value).slice(0,15):'';
 if(window.NativeShare?.dictionary){window.NativeShare.dictionary(word);return;}
 if(word)copyDictionaryWord(word);
 window.open(DICTIONARY_URL,'_blank','noopener');
}
const lexText={"legacy":"Lexique personnel importé","active":"Dictionnaire actif","none":"Aucun dictionnaire actif","empty":"Aucun lexique personnel","new":"Ajouter un dictionnaire (conserver les anciens)","replace":"Remplacer : ","name":"Nom du dictionnaire","target":"Que faire du nouveau fichier ?","add":"Enregistrer le nouveau dictionnaire","saveReplace":"Confirmer le remplacement","delete":"Supprimer le dictionnaire actif","deleteConfirm":"Confirmer la suppression de : ","cancel":"Annuler","close":"Fermer","loading":"Chargement des dictionnaires…","error":"Impossible de gérer les dictionnaires : ","badfile":"Le fichier ne contient aucun mot reconnu.","large":"Fichier trop volumineux (8 Mo maximum).","nameRequired":"Indiquez un nom de dictionnaire.","words":" mots chargés","stored":" dictionnaire(s) enregistré(s) sur cet appareil","present":"Présent","absent":"Absent","in":" dans le dictionnaire « ","end":" ».","unavailable":"Aucun lexique local actif : consultez le vérificateur officiel.","copy":"Copier le mot et ouvrir le vérificateur FFSc","open":"Ouvrir le vérificateur officiel FFSc","pending":" mots reconnus, prêts à être importés.","done":"Dictionnaire enregistré.","removed":"Dictionnaire supprimé.","invalid":"Données de dictionnaire non reconnues.","missing":"Le dictionnaire à remplacer n’existe plus."};
let personalLexicon=null,lexiconCatalog={active:null,lists:[]},lexiconError=null;
const lexiconKey='catalog-v2';
function lexiconDB(){return new Promise((resolve,reject)=>{const r=indexedDB.open("scrabble-personal-lexicon",1);r.onupgradeneeded=()=>r.result.createObjectStore('lists');r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);r.onblocked=()=>reject(new Error(lexText.invalid));});}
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
function dictionary(){const d=dialog('<h2>Vérifier un mot</h2><p>Référence : L’Officiel du Scrabble (ODS 9), Larousse.</p><label for="dict-word">Mot à vérifier</label><input id="dict-word" maxlength="15" autocapitalize="characters"><p id="dict-result" aria-live="polite"></p><button id="dict-open" class="primary full">Ouvrir le vérificateur officiel FFSc</button><p class="muted">Connexion nécessaire. Le mot saisi est copié à l’ouverture : collez-le dans le site officiel.</p><h3>Lexique personnel hors ligne (facultatif)</h3><p class="muted">Importez un fichier texte autorisé, un mot par ligne. Sa conformité à l’ODS n’est pas garantie par l’application.</p><label for="dict-select">'+lexText.active+'</label><select id="dict-select" disabled></select><p id="dict-status" aria-live="polite">'+lexText.loading+'</p><input type="file" id="dict-file" accept=".txt,text/plain" disabled><div id="dict-import" hidden><p id="dict-preview"></p><label for="dict-name">'+lexText.name+'</label><input id="dict-name" maxlength="100"><label for="dict-target">'+lexText.target+'</label><select id="dict-target"></select><div class="actions"><button id="dict-save" class="primary">'+lexText.add+'</button><button id="dict-cancel-import">'+lexText.cancel+'</button></div></div><div id="dict-confirm-delete" hidden><p id="dict-delete-text"></p><div class="actions"><button id="dict-delete" class="danger">'+lexText.delete+'</button><button id="dict-cancel-delete">'+lexText.cancel+'</button></div></div><div class="actions"><button id="dict-remove" disabled>'+lexText.delete+'</button><button id="dict-close">'+lexText.close+'</button></div><p id="dict-feedback" aria-live="polite"></p>');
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
  const words=[...new Set((await f.text()).split(/\r?\n/).map(x=>x.trim()).filter(x=>/^[A-Za-zÀ-ÖØ-öø-ÿŒœ]{2,15}$/.test(x)).map(normalizeWord))];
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
 const local=personalLexicon&&words.length?words.map(w=>w+' : '+(personalLexicon.has(w)?'présent':'absent')).join(' · '):'';
 if(local&&words.every(w=>personalLexicon.has(w))){record(turn);return;}
 const d=dialog('<h2>Vérification familiale</h2><p>Vérifiez tous les mots formés'+(words.length?' : <strong>'+words.map(esc).join(', ')+'</strong>':' (y compris les mots secondaires)')+' dans l’ODS. Aucun résultat du site n’est récupéré automatiquement.</p>'+(local?'<p>Lexique personnel : '+esc(local)+'</p>':'')+'<button id="family-dict" class="full">Ouvrir le vérificateur officiel</button><div class="actions"><button id="family-back">Corriger</button><button id="family-reject">Coup non admis</button><button id="family-ok" class="primary">Tous admis</button></div>');
 $('family-dict').onclick=()=>openDictionary();$('family-back').onclick=()=>d.close();$('family-reject').onclick=()=>{d.close();record({points:0,tiles:[],label:'Coup refusé'});};$('family-ok').onclick=()=>{d.close();try{record(turn);}catch(e){notifyUser(e.message);}};
}
function contestDialog(){
 const last=game.turns.at(-1);if(!last||last.contested||['Passe','Échange','Coup refusé'].includes(last.label))throw new Error('Aucun dernier coup à contester.');
 const words=last.words?.map(w=>w.text)||(/^([A-Z]{2,15})( \/ [A-Z]{2,15})*$/.test(last.label)?last.label.split(' / '):[]);
 const d=dialog('<h2>Contester le dernier coup</h2><p>'+esc(game.players[last.player])+' · '+last.points+' points. Contestez avant la pioche ou le prochain coup.</p><label for="challenger">Joueur qui conteste</label><select id="challenger">'+game.players.map((p,i)=>i===last.player?'':'<option value="'+i+'" '+(i===summarize(game).active?'selected':'')+'>'+esc(p)+'</option>').join('')+'</select><button id="challenge-dict" class="full">Ouvrir le vérificateur officiel</button><div id="challenge-words"></div><label class="check"><input id="challenge-penalty" type="checkbox" checked> Appliquer la pénalité officielle de 5 points par mot contesté à tort</label><div class="actions"><button id="challenge-cancel">Annuler</button><button id="challenge-save" class="primary">Appliquer</button></div>');
 $('challenge-words').innerHTML=words.length?words.map((w,i)=>'<label>'+esc(w)+(personalLexicon?' · lexique personnel : '+(personalLexicon.has(w)?'présent':'absent'):'')+'</label><select data-verdict="'+i+'"><option value="">Non contesté</option><option value="yes">Admis</option><option value="no">Non admis</option></select>').join(''):'<label>Mots contestés (séparés par des espaces)</label><input id="manual-challenge" placeholder="Ex. CHATS BRIQUETS"><div id="manual-verdicts"></div>';
 let manualWords=[];if(!words.length)$('manual-challenge').oninput=()=>{manualWords=$('manual-challenge').value.trim().split(/\s+/).map(normalizeWord).filter(w=>w.length>=2);$('manual-verdicts').innerHTML=manualWords.map((w,i)=>'<label>'+esc(w)+(personalLexicon?' · lexique personnel : '+(personalLexicon.has(w)?'présent':'absent'):'')+'</label><select data-verdict="'+i+'"><option value="">À vérifier</option><option value="yes">Admis</option><option value="no">Non admis</option></select>').join('');};
 $('challenge-dict').onclick=()=>openDictionary();$('challenge-cancel').onclick=()=>d.close();$('challenge-save').onclick=()=>{try{const choices=[...d.querySelectorAll('[data-verdict]')];if(!words.length&&choices.some(x=>!x.value))throw new Error('Vérifiez chaque mot contesté.');const decisions=choices.filter(x=>x.value).map(x=>({word:(words.length?words:manualWords)[Number(x.dataset.verdict)],valid:x.value==='yes'}));game=contestLast(game,decisions,Number($('challenger').value),$('challenge-penalty').checked);save();resetDraft();d.close();play();beginTimer();offerEnd();}catch(e){notifyUser(e.message);}};
}
function saveProfiles(){
 try{localStorage.setItem(storeKey,JSON.stringify(data));}
 catch(e){notifyUser('Impossible de sauvegarder : '+e.message);}
}
function settings(){
 screen='settings';
 mount(title('Carnet de jeu','Paramètres')+'<div class="panel stack"><h2>Mon profil</h2><label for="self-name">Mon prénom ou pseudonyme</label><input id="self-name" maxlength="40" placeholder="Ex. Jasmin" value="'+esc(data.selfName||'')+'"><p class="muted">Il sera proposé automatiquement lors des nouvelles parties. Laissez vide pour désactiver.</p><button id="self-save" class="primary">Enregistrer mon pseudonyme</button></div>'+'<div class="panel stack"><h2>Joueurs enregistrés</h2><p class="muted">Les nouveaux joueurs sont enregistrés automatiquement. Retirer un joueur de cette liste ne supprime pas ses parties.</p>'+data.profiles.map((p,i)=>'<div class="row spread"><strong>'+esc(p)+(data.selfName&&profileKey(p)===profileKey(data.selfName)?' <span class="pill">Moi</span>':'')+'</strong>'+btn('Supprimer','profile-remove:'+i,'danger')+'</div>').join('')+'<label for="profile-name">Ajouter un joueur</label><input id="profile-name" maxlength="40" placeholder="Prénom"><button id="profile-add" class="primary">Enregistrer</button></div><div class="foot"><button data-act="donation" class="coffee-button">☕ Payer un café au développeur</button><p class="muted">Soutien libre et facultatif · Revolut</p></div>');
 $('self-save').onclick=()=>{try{data=setPersonalName(data,$('self-name').value);saveProfiles();settings();notifyUser(data.selfName?'Pseudonyme enregistré.':'Pseudonyme désactivé.');}catch(e){notifyUser(e.message);}};
 $('profile-add').onclick=()=>{
  const p=$('profile-name').value.trim();
  if(!p||data.profiles.some(x=>profileKey(x)===profileKey(p))){notifyUser('Prénom vide ou déjà enregistré.');return;}
  data.profiles=registerProfiles(data.profiles,[p]);saveProfiles();settings();
 };
}
function removeProfile(index){
 const name=data.profiles[index];if(name==null)return;
 const d=dialog('<h2>Supprimer '+esc(name)+' ?</h2><p>Le joueur ne sera plus proposé dans les nouvelles parties. Son historique et ses statistiques sont conservés.'+(data.selfName&&profileKey(data.selfName)===profileKey(name)?' Votre pseudonyme personnel sera également désactivé.':'')+'</p><div class="actions"><button id="profile-remove-cancel">Annuler</button><button id="profile-remove-confirm" class="danger">Supprimer le joueur</button></div>');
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
case 'pick-player':{const i=Number(b),d=dialog('<h2>Choisir un joueur</h2><input id="player-search" placeholder="Rechercher"><div class="stack" id="player-list"></div><button id="player-cancel">Annuler</button>');function render(){const q=$('player-search').value.toLowerCase();$('player-list').innerHTML=data.profiles.filter(p=>p.toLowerCase().includes(q)).map(p=>'<button data-player="'+esc(p)+'">'+esc(p)+(data.selfName&&profileKey(p)===profileKey(data.selfName)?' · Moi':'')+'</button>').join('');}$('player-search').oninput=render;$('player-list').onclick=e=>{const p=e.target.closest('[data-player]');if(p){setupNames[i]=p.dataset.player;d.close();setup();}};$('player-cancel').onclick=()=>d.close();render();break;}
case 'remove':setupNames.splice(Number(b),1);setup();break;
case 'start':game=newGame(setupNames.map(n=>data.profiles.find(p=>profileKey(p)===profileKey(n))??n));game.timer=setupTimer;game.verifyAll=setupVerify;data.verifyAll=setupVerify;data.profiles=registerProfiles(data.profiles,game.players);data.names=[...game.players];data.timer=setupTimer;resetDraft();save();play();beginTimer();break;
case 'resume':game=data.games.find(g=>g.id===b);resetDraft();if(game.result)results();else{save();play();beginTimer();}break;
case 'settings':case 'profiles':settings();break;case 'donation':if(window.NativeShare?.donation)window.NativeShare.donation();else window.open('https://revolut.me/jasumino','_blank','noopener,noreferrer');break;case 'profile-remove':removeProfile(Number(b));break;case 'dictionary':dictionary();break;case 'contest':contestDialog();break;case 'history':history();break;case 'stats':stats();break;
case 'mode':mode=b;play();break;
case 'key':amount=b==='C'?'':b==='⌫'?amount.slice(0,-1):(amount+b).replace(/^0+(?=\d)/,'').slice(0,4);play();break;
case 'count':manualCount=Number(b);if(manualCount!==7)manualBonusIncluded=false;play();break;case 'submit-manual':{const points=Number(amount||0),tiles=track?parseTiles(manualTiles):null;if(!manualCount)throw new Error('Indiquez le nombre de jetons posés.');if(track&&tiles.length!==manualCount)throw new Error('Le nombre de lettres saisies doit correspondre au nombre de jetons posés.');validateRecord({points:manualScore(points,manualCount,manualBonusIncluded),tiles,tileCount:manualCount,label:'Score manuel'});break;}
case 'cell':cellDialog(Number(b));break;
case 'extend':extensionDialog();break;case 'cross-extend':extensionDialog(Number(b));break;case 'cross-history':{const j=Number(b),w=secondary[j];const m=crossExtensions(game,primary,w.map(c=>c.letter).join(''))[Number(c)];secondary[j]=applyCrossExtension(w,m);play();break;}
case 'cross-match':{const j=Number(b),i=Number(c),ref=Number(k);secondary[j]=secondary[j].map((cell,n)=>{return {...cell,ref:n===i?ref:null,chosen:n===i};});play();break;}
case 'cross-joker':{const cell=secondary[Number(b)][Number(c)];if(cell.ref==null)cell.blank=!cell.blank;play();break;}
case 'cross-add':secondary.push([]);play();document.querySelector('[data-cross="'+(secondary.length-1)+'"]').focus();break;
case 'cross-remove':secondary.splice(Number(b),1);play();break;
case 'submit-word':syncCrosses();validateRecord(calculateWords(primary,secondary,{opening:isOpeningMove(game)}));break;
case 'pass':record({points:0,tiles:[],label:'Passe'});break;
case 'exchange':{const s=summarize(game);if(s.countsKnown&&s.bag<7)throw new Error('Il faut au moins sept jetons dans le sac pour échanger.');record({points:0,tiles:[],label:'Échange'});break;}
case 'undo':if(game.turns.length&&confirm('Annuler le dernier tour ?')){game={...game,turns:game.turns.slice(0,-1)};save();resetDraft();play();beginTimer();}break;
case 'edit':editTurn(Number(b));break;
case 'timer':beginTimer();break;
case 'finish':startFinish();break;
case 'rack-joker':{const i=Number(b),input=$('rack-input-'+i);rackDrafts[i]+='?';input.value=rackDrafts[i];input.dispatchEvent(new Event('input',{bubbles:true}));input.focus();break;}
case 'rack-add':racks[Number(b)].push(c);confirmed=false;finishScreen();break;
case 'rack-remove':racks[Number(b)].splice(Number(c),1);confirmed=false;finishScreen();break;
case 'auto-rack':{const i=1-finisher;const available=remaining([...summarize(game).placed,...racks.flat()]);const extra=Object.entries(available).flatMap(([t,n])=>Array(n).fill(t));if(racks[i].length+extra.length>7)throw new Error('Plus de sept jetons : vérifiez les tours.');racks[i].push(...extra);finishScreen();break;}
case 'confirm-finish':if(!summarize(game).complete)racks=readManualRacks();if((!summarize(game).complete||finisher===null)&&!confirmed)throw new Error('Confirmez les chevalets réels.');game=closeGame(game,racks,finisher);save();results();break;
case 'back-play':play();beginTimer();break;case 'share':share();break;
}}catch(e){notifyUser(e.message);}});
home();

