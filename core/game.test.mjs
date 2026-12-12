import test from 'node:test';
import assert from 'node:assert/strict';
import {TILES} from './scoring.mjs';
import {newGame,addTurn,summarize,calculateWords,closeGame,parseTiles,isOpeningMove,crossCandidates,resolveCross,extensionOffsets} from './game.mjs';
test('tour manuel incomplet puis suivi exact',()=>{let g=newGame(['A','B']);g=addTurn(g,{points:12,tiles:null});g=addTurn(g,{points:10,tiles:['Z']});assert.deepEqual(summarize(g).scores,[12,10]);assert.equal(summarize(g).complete,false);assert.equal(summarize(g).stock.Z,0);});
test('mot croisé partageant une case premium',()=>{const p=[{letter:'A',tile:'A',fresh:true,wordMultiplier:2},{letter:'B',tile:'B',fresh:false}];const r=calculateWords(p,[[{letter:'A',ref:0},{letter:'S'}]]);assert.equal(r.points,12);assert.deepEqual(r.tiles,['A']);});
test('joker existant et nouvelle lettre',()=>{const r=calculateWords([{letter:'Z',tile:'?',fresh:false},{letter:'A',tile:'A',fresh:true}]);assert.equal(r.points,1);});
test('fin manuelle avec inventaire inconnu',()=>{let g=newGame(['A','B']);g=addTurn(g,{points:5,tiles:null});assert.deepEqual(closeGame(g,[[],['Z']],0).result.adjustments.map(r=>r.total),[15,-10]);});
test('fin exacte refuse un sac non vide',()=>{assert.throws(()=>closeGame(newGame(['A','B']),[[],['Z']],0));});
test('saisie de jetons',()=>{assert.deepEqual(parseTiles('é a ?'),['E','A','?']);assert.throws(()=>parseTiles('ABCDEFGH'));});
test('inventaire rétabli après annulation',()=>{let g=addTurn(newGame(['A','B']),{points:10,tiles:['Z']});g.turns.pop();assert.equal(summarize(g).stock.Z,1);});

test('prolonger CHAT en CHATS : seul le S neuf active la prime',()=>{
 const base=[...'CHAT'].map(letter=>({letter,tile:letter,fresh:false,letterMultiplier:3,wordMultiplier:3}));
 for(const [letterMultiplier,wordMultiplier,expected] of [[1,1,10],[2,1,11],[3,1,12],[1,2,20],[1,3,30]]){
  const result=calculateWords([...base,{letter:'S',tile:'S',fresh:true,letterMultiplier,wordMultiplier}]);
  assert.equal(result.points,expected);
  assert.deepEqual(result.tiles,['S']);
 }
});
test('prolongement par le S formant aussi un mot perpendiculaire',()=>{
 const base=[...'CHAT'].map(letter=>({letter,tile:letter,fresh:false}));
 const result=calculateWords([...base,{letter:'S',tile:'S',fresh:true,wordMultiplier:3}],[[{letter:'A'},{letter:'S',ref:4}]]);
 assert.equal(result.points,36); // CHATS x3 = 30, AS x3 = 6.
 assert.deepEqual(result.tiles,['S']);
});
test('prolongement par le S sur lettre triple formant un mot perpendiculaire',()=>{
 const base=[...'CHAT'].map(letter=>({letter,tile:letter,fresh:false}));
 const result=calculateWords([...base,{letter:'S',tile:'S',fresh:true,letterMultiplier:3}],[[{letter:'A'},{letter:'S',ref:4}]]);
 assert.equal(result.points,16); // CHATS = 12, AS = 4.
 assert.deepEqual(result.tiles,['S']);
});
test('prolongement avec un joker déjà posé et une nouvelle prime de mot',()=>{
 const base=[...'CHAT'].map(letter=>({letter,tile:letter==='H'?'?':letter,fresh:false}));
 const result=calculateWords([...base,{letter:'S',tile:'S',fresh:true,wordMultiplier:3}]);
 assert.equal(result.points,18);
 assert.deepEqual(result.tiles,['S']);
});
test('prolongement avec deux primes de mot : multiplication cumulée',()=>{
 const base=[...'CHAT'].map(letter=>({letter,tile:letter,fresh:false}));
 const result=calculateWords([{letter:'A',tile:'A',fresh:true,wordMultiplier:2},...base,{letter:'S',tile:'S',fresh:true,wordMultiplier:3}]);
 assert.equal(result.points,66); // ACHATS = 11, deux primes x6.
 assert.deepEqual(result.tiles,['A','S']);
});


test('premier mot : doublement automatique ou case centrale déjà sélectionnée',()=>{
 const cells=[...'CHAT'].map(letter=>({letter,tile:letter,fresh:true}));
 assert.equal(calculateWords(cells,[],{opening:true}).points,18);
 assert.equal(calculateWords([{...cells[0],wordMultiplier:2},...cells.slice(1)],[],{opening:true}).points,18);
 assert.equal(calculateWords([{...cells[0],letterMultiplier:2},...cells.slice(1)],[],{opening:true}).points,24);
 assert.equal(calculateWords(cells).points,9);
});
test('premier scrabble : 50 points après le doublement',()=>{
 const cells=[...'JARDINS'].map(letter=>({letter,tile:letter,fresh:true}));
 assert.equal(calculateWords(cells,[],{opening:true}).points,80);
});
test('ouverture après passe ou échange mais pas après un mot manuel sans suivi',()=>{
 let g=newGame(['A','B']);
 assert.equal(isOpeningMove(g),true);
 g=addTurn(g,{points:0,tiles:[],label:'Pass'});
 g=addTurn(g,{points:0,tiles:[],label:'Exchange'});
 assert.equal(isOpeningMove(g),true);
 g=addTurn(g,{points:0,tiles:null,label:'Manual score'});
 assert.equal(isOpeningMove(g),false);
});
test('premier mot refuse les primes de mot impossibles et les raccords',()=>{
 const cells=[...'CHAT'].map(letter=>({letter,tile:letter,fresh:true}));
 assert.throws(()=>calculateWords([{...cells[0],wordMultiplier:3},...cells.slice(1)],[],{opening:true}));
 assert.throws(()=>calculateWords([{...cells[0],fresh:false},...cells.slice(1)],[],{opening:true}));
 assert.throws(()=>calculateWords(cells,[[{letter:'C',ref:0},{letter:'A'}]],{opening:true}));
});

test('raccord unique déduit automatiquement : seules les lettres nouvelles comptent',()=>{
 const p=[{letter:'A',tile:'A',fresh:false},{letter:'S',tile:'S',fresh:true,wordMultiplier:2}];
 const cross=[...'CHATS'].map(letter=>({letter,ref:null}));
 const resolved=resolveCross(p,cross);
 assert.deepEqual(resolved.map(c=>c.ref),[null,null,null,null,1]);
 const r=calculateWords(p,[resolved]);
 assert.equal(r.points,24);assert.deepEqual(r.tiles,['S']);
});
test('plusieurs raccords possibles : pas de choix arbitraire, sélection conservée',()=>{
 const p=[...'SAS'].map(letter=>({letter,tile:letter,fresh:true}));
 const w=[...'AS'].map(letter=>({letter,ref:null}));
 assert.equal(crossCandidates(p,w).length,3);
 assert.deepEqual(resolveCross(p,w).map(c=>c.ref),[null,null]);
 const selected=resolveCross(p,[w[0],{...w[1],ref:2,chosen:true}]);
 assert.deepEqual(selected.map(c=>c.ref),[null,2]);
 assert.deepEqual(resolveCross(p.map((c,i)=>({...c,fresh:i!==2})),selected).map(c=>c.ref),[null,null]);
});
test('prolongement en préfixe, suffixe ou des deux côtés',()=>{
 assert.deepEqual(extensionOffsets('CHAT','CHATS'),[0]);
 assert.deepEqual(extensionOffsets('CHAT','ACHAT'),[1]);
 assert.deepEqual(extensionOffsets('CHAT','ACHATS'),[1]);
 assert.deepEqual(extensionOffsets('AS','SASAS'),[1,3]);
 assert.deepEqual(extensionOffsets('CHAT','CHIEN'),[]);
 assert.deepEqual(extensionOffsets('CHAT','CHAT'),[]);
});

import {knownWords,boardConnections,extensionCells,crossExtensions,contestLast} from './game.mjs';
test('sac, chevalets, compteurs manuels et échanges',()=>{
 let g=newGame(['A','B','C']);
 assert.equal(summarize(g).bag,79);
 g=addTurn(g,{points:10,tiles:null,tileCount:4,label:'Manual score'});
 g=addTurn(g,{points:6,tiles:['A','B'],label:'AB'});
 g=addTurn(g,{points:0,tiles:[],label:'Exchange'});
 const s=summarize(g);
 assert.equal(s.bag,73);assert.deepEqual(s.rackCounts,[7,7,7]);assert.deepEqual(s.placedCounts,[4,2,0]);assert.equal(s.complete,false);
});
test('détection du chevalet vidé après épuisement du sac',()=>{
 let g=newGame(['A','B']);
 for(let i=0;i<13;i++)g=addTurn(g,{points:12,tiles:null,tileCount:7,label:'Manual score'});
 const s=summarize(g);assert.equal(s.bag,0);assert.deepEqual(s.rackCounts,[2,7]);assert.equal(s.finisher,null);
 g=addTurn(g,{points:9,tiles:null,tileCount:7,label:'Manual score'});
 assert.equal(summarize(g).finisher,1);
 assert.deepEqual(summarize(g).rackCounts,[2,0]);
 assert.throws(()=>closeGame(g,[['A'],[]],1));
 assert.deepEqual(closeGame(g,[['A','B'],[]],1).result.adjustments.map(x=>x.adjustment),[-4,4]);
});
test('historique, raccords, joker et prolongement principal ou secondaire',()=>{
 let g=newGame(['A','B']);
 const c=l=>({letter:l,tile:l,fresh:true});
 g=addTurn(g,calculateWords([...'CHAT'].map(l=>({...c(l),tile:l==='H'?'?':l})),[],{opening:true}));
 g=addTurn(g,calculateWords([...'BRIQUET'].map(c)));
 const entries=knownWords(g);assert.deepEqual(entries.map(e=>e.text),['CHAT','BRIQUET']);
 const connections=boardConnections(g,'TABLE');assert.ok(connections.some(m=>m.letter==='T'&&m.text==='CHAT'));assert.ok(connections.some(m=>m.letter==='A'&&m.text==='CHAT'));
 const main=extensionCells(entries[0],'CHATS',0);
 assert.deepEqual(main.map(c=>c.fresh),[false,false,false,false,true]);assert.equal(main[1].tile,'?');
 const options=crossExtensions(g,main,'BRIQUETS');assert.equal(options.length,1);assert.equal(options[0].letter,'S');
 const cross=[...'BRIQUETS'].map((letter,i)=>({letter,ref:i===7?4:null,...(i===0?{replaces:entries[1].id}:{} )}));
 g=addTurn(g,calculateWords(main,[cross]));
 assert.deepEqual(knownWords(g).map(e=>e.text),['CHATS','BRIQUETS']);
 assert.equal(summarize(g).placedCounts[0],5);
});
test('Mixed challenge rejects the entire turn without penalty',()=>{
 let g=newGame(['A','B']);
 const t=calculateWords([...'CHAT'].map(letter=>({letter,tile:letter,fresh:true})),[],{opening:true});
 g=addTurn(g,t);assert.equal(summarize(g).bag,82);
 g=contestLast(g,[{word:'CHAT',valid:true},{word:'EXEMPLE',valid:false}]);
 const s=summarize(g);assert.deepEqual(s.scores,[0,0]);assert.equal(s.bag,86);assert.deepEqual(s.placedCounts,[0,0]);assert.deepEqual(knownWords(g),[]);assert.equal(s.active,1);assert.equal(isOpeningMove(g),true);
 assert.throws(()=>contestLast(g,[{word:'CHAT',valid:false}]));
});
test('contestation non justifiée conserve le coup et sa consommation',()=>{
 let g=addTurn(newGame(['A','B']),{points:12,tiles:null,tileCount:3,label:'Manual score'});
 g=contestLast(g,[{word:'CHAT',valid:true}]);assert.deepEqual(summarize(g).scores,[17,0]);assert.equal(summarize(g).bag,83);assert.equal(summarize(g).active,1);
});
test('Six consecutive scoreless turns end game',()=>{
 let g=newGame(['A','B','C']);
 for(let i=0;i<6;i++)g=addTurn(g,{points:0,tiles:[],label:'Pass'});
 assert.equal(summarize(g).blocked,true);assert.equal(summarize(g).bag,79);
});

import {manualScore} from './game.mjs';
test('score manuel : bonus de scrabble automatique sans double comptage',()=>{
 assert.equal(manualScore(24,7),74);
 assert.equal(manualScore(74,7,true),74);
 assert.equal(manualScore(24,6),24);
 assert.throws(()=>manualScore(24,7,true));
});

import {registerProfiles,restoreProfiles,forgetProfile} from './game.mjs';
test('joueurs : inscription automatique, pas de doublons de casse',()=>{
 assert.deepEqual(registerProfiles(['Jasmin'],[' jasmin ','Papa']),['Jasmin','Papa']);
});
test('joueurs : suppression persistante même si le joueur a un historique',()=>{
 const old={profiles:['Jasmin','Papa'],names:['Jasmin','Papa'],games:[{players:['Jasmin','Papa']}]};
 const next=forgetProfile(old,'Papa');
 assert.deepEqual(next.profiles,['Jasmin']);assert.deepEqual(next.names,['Jasmin','']);
 assert.deepEqual(next.games,old.games);assert.deepEqual(restoreProfiles(JSON.parse(JSON.stringify(next))),['Jasmin']);
 assert.deepEqual(registerProfiles(next.profiles,['Papa']),['Jasmin','Papa']);
});
test('joueurs : reprise des anciens historiques sans réinscrire une liste volontairement vide',()=>{
 const games=[{players:['A','B']}];
 assert.deepEqual(restoreProfiles({games}),['A','B']);
 assert.deepEqual(restoreProfiles({games,profiles:[]}),[]);
});

test('fin mixte : lettres réelles saisies, inventaire partiel et jokers',()=>{
 let g=newGame(['A','B']);
 g=addTurn(g,calculateWords([...'CHAT'].map(letter=>({letter,tile:letter,fresh:true})),[],{opening:true}));
 g=addTurn(g,{points:10,tiles:null,tileCount:3,label:'Manual score'});
 assert.equal(summarize(g).complete,false);
 assert.deepEqual(summarize(g).rackCounts,[7,7]);
 const racks=[parseTiles('Z ? A E I O U'),parseTiles('EEEEEEE')];
 const result=closeGame(g,racks).result;
 assert.deepEqual(result.adjustments.map(x=>x.adjustment),[-15,-7]);
 assert.deepEqual(result.adjustments.map(x=>x.total),[3,3]);
 assert.throws(()=>closeGame(g,[parseTiles('ZZAEIOU'),racks[1]]));
});

import {setPersonalName,suggestedPlayers} from './game.mjs';
test('profil personnel : enregistré, identifié et proposé sans toucher aux parties',()=>{
 const old={profiles:['Papa'],names:['','Papa'],games:[{players:['Papa','Autre']}]};
 const next=setPersonalName(old,' Jasmin ');
 assert.equal(next.selfName,'Jasmin');
 assert.deepEqual(next.profiles,['Papa','Jasmin']);
 assert.deepEqual(suggestedPlayers(next),['Jasmin','Papa']);
 assert.deepEqual(next.games,old.games);
 assert.deepEqual(suggestedPlayers({...next,names:['Papa','Jasmin']}),['Papa','Jasmin']);
 assert.deepEqual(suggestedPlayers({...next,names:['Papa','Autre']}),['Jasmin','Autre']);
 assert.equal(forgetProfile(next,'Jasmin').selfName,'');
 assert.equal(setPersonalName(next,'').selfName,'');
 assert.deepEqual(setPersonalName(next,'').profiles,next.profiles);
});

test('English bag and changed tile values',()=>{
 assert.deepEqual(['K','M','Q','W','X','Y'].map(t=>TILES[t][1]),[5,3,10,4,8,4]);
 assert.deepEqual(['E','D','G','I','L','O','S','U','W','Y'].map(t=>TILES[t][0]),[12,4,3,9,4,8,4,4,2,2]);
 assert.equal(summarize(newGame(['A','B','C','D'])).bag,72);
 const cells=[...'QUIZ'].map(letter=>({letter,tile:letter,fresh:true}));
 assert.equal(calculateWords(cells,[],{opening:true}).points,44);
});
test('No challenge bonus by choice; failed challenge awards to challenged player only',()=>{
 const base=addTurn(newGame(['A','B','C']),{points:12,tiles:null,tileCount:3,label:'Manual score'});
 assert.deepEqual(summarize(contestLast(base,[{word:'QUIZ',valid:true}],2,false)).scores,[12,0,0]);
 assert.deepEqual(summarize(contestLast(base,[{word:'QUIZ',valid:true},{word:'CAT',valid:true}],2,true)).scores,[22,0,0]);
});
test('Scoreless passes and exchanges count together',()=>{
 let g=newGame(['A','B','C','D']);
 for(let i=0;i<6;i++)g=addTurn(g,{points:0,tiles:[],label:i%2?'Pass':'Exchange'});
 assert.equal(summarize(g).blocked,true);
});
