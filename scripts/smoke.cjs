const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {pathToFileURL}=require('node:url');
(async()=>{
 const b=await chromium.launch({headless:true});
 try{
 const p=await b.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
 const errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.goto(pathToFileURL(process.cwd()+'/web/index.html').href);
  await p.getByRole('button',{name:'Check a word',exact:true}).click();
  await p.evaluate(()=>{window.dictionaryTrace=[];window.NativeShare={dictionary:word=>window.dictionaryTrace.push(word)};});
  await p.locator('#dict-word').fill('wu');
  assert.match(await p.locator('#dict-open').innerText(),/Copy/);
  await p.locator('#dict-open').click();
  await p.locator('#dict-word').fill('');
  await p.locator('#dict-open').click();
  assert.deepEqual(await p.evaluate(()=>window.dictionaryTrace),['WU','']);
  await p.evaluate(()=>{
   delete window.NativeShare;window.dictionaryTrace=[];
   document.execCommand=cmd=>{assertCopyCommand(cmd);return true;};
   function assertCopyCommand(cmd){if(cmd!=='copy')throw new Error('Unexpected command');const f=document.activeElement;window.dictionaryTrace.push(f.value.slice(f.selectionStart,f.selectionEnd));}
   window.open=(url,target,features)=>{window.dictionaryTrace.push([url,target,features]);};
  });
  await p.locator('#dict-word').fill('wu');
  await p.locator('#dict-open').click();
  await p.locator('#dict-word').fill('');
  await p.locator('#dict-open').click();
  assert.deepEqual(await p.evaluate(()=>window.dictionaryTrace),['WU',['https://scrabblechecker.collinsdictionary.com/check/','_blank','noopener'],['https://scrabblechecker.collinsdictionary.com/check/','_blank','noopener']]);
  await p.locator('#dict-close').click();

 assert.match(await p.locator('main').innerText(),/CSW24/);
 await p.getByRole('button',{name:'Settings',exact:true}).click();
 await p.locator('#self-name').fill('Alex');await p.locator('#self-save').click();
 await p.locator('#home').click();await p.getByRole('button',{name:'New game',exact:true}).click();
 assert.equal(await p.locator('#name0').inputValue(),'Alex');await p.locator('#name1').fill('Sam');
 await p.getByRole('button',{name:'Start game'}).click();
 assert.match(await p.locator('.bag-info').innerText(),/86 tile/);
 await p.getByRole('button',{name:'Word scoring'}).click();
 await p.locator('#word').fill('QUIZ');assert.equal(await p.locator('#preview').innerText(),'44 points');
 await p.getByRole('button',{name:'Save turn'}).click();
 assert.match(await p.locator('.bag-info').innerText(),/82 tile/);
 await p.getByRole('button',{name:'Extend an existing word'}).click();
 await p.locator('#old-select').selectOption({label:'QUIZ'});
 await p.locator('#extended-word').fill('QUIZES'); // intentional invalid play to challenge
 await p.locator('#apply-extension').click();
 assert.equal(await p.locator('.tile.existing').count(),4);
 await p.getByRole('button',{name:'Save turn'}).click();
 await p.getByRole('button',{name:'Challenge last play'}).click();
 await p.evaluate(()=>{window.NativeShare={dictionary:()=>{window.checkerOpened=true;}};});
 await p.locator('#challenge-dict').click();assert.equal(await p.evaluate(()=>window.checkerOpened),true);
 await p.locator('[data-verdict="0"]').selectOption('no');
 await p.locator('#challenge-save').click();assert.match(await p.locator('.bag-info').innerText(),/82 tile/);
 await p.getByRole('button',{name:'Manual score',exact:true}).click();
 await p.locator('[data-act="key:1"]').click();await p.locator('[data-act="key:0"]').click();
 await p.locator('[data-act="count:3"]').click();await p.getByRole('button',{name:'Save score'}).click();
 assert.match(await p.locator('.bag-info').innerText(),/79 tile/);
 await p.getByRole('button',{name:'Finish game'}).click();
 await p.locator('#rack-input-0').fill('K W Y X A E ?');
 await p.locator('#rack-input-1').fill('A B C D E F G');
 assert.equal(await p.locator('#rack-cost-0').innerText(),'23 pts');
 assert.equal(await p.locator('#rack-cost-1').innerText(),'16 pts');
 await p.locator('#confirm-racks').check();await p.getByRole('button',{name:'Confirm result'}).click();
 assert.match(await p.locator('main').innerText(),/Congratulations Alex/);
 assert.deepEqual(errors,[]);console.log('English mobile flow passed');
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exit(1);});
