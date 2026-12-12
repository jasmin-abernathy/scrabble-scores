import test from 'node:test';
import assert from 'node:assert/strict';
import {TILES,remaining,finish,scoreMove} from './scoring.mjs';
const all=Object.entries(TILES).flatMap(([t,[n]])=>Array(n).fill(t));
function without(tiles){const a=[...all];for(const t of tiles)a.splice(a.indexOf(t),1);return a;}
test('102 jetons et deux jokers',()=>{assert.equal(all.length,102);assert.equal(remaining([])['?'],2);});
test('inventaire et excédent',()=>{assert.equal(remaining(['Z']).Z,0);assert.throws(()=>remaining(['Z','Z']));});
test('fin avec chevalet vidé',()=>{assert.deepEqual(finish({scores:[250,220,240],placed:without(['A','Z','J']),racks:[[],['A','Z'],['J']],finisher:0}).map(x=>x.total),[269,209,232]);});
test('fin bloquée avec sac',()=>{assert.deepEqual(finish({scores:[20,30],placed:without(['A','Z','E']),racks:[['A'],['Z']],bag:['E']}).map(x=>x.total),[19,20]);});
test('répartition incomplète refusée',()=>assert.throws(()=>finish({scores:[0,0],placed:[],racks:[[],[]]})));
test('joker et ancienne case premium',()=>assert.equal(scoreMove([[{tile:'Z',fresh:false,letterMultiplier:3},{tile:'?',fresh:true,id:'a',wordMultiplier:2}]]),20));
test('bonus sept jetons',()=>assert.equal(scoreMove([Array.from({length:7},(_,i)=>({tile:'A',fresh:true,id:String(i)}))]),57));
test('lettre nouvelle partagée entre deux mots',()=>assert.equal(scoreMove([[{tile:'A',fresh:true,id:'a',letterMultiplier:2},{tile:'B'}],[{tile:'A',fresh:true,id:'a',letterMultiplier:2},{tile:'C'}]]),10));

