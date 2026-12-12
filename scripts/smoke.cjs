// Run after: npm install --no-save playwright && npx playwright install chromium
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {pathToFileURL}=require('node:url');
(async()=>{
 const b=await chromium.launch({headless:true});
 try{
  const p=await b.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
  const errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.goto(pathToFileURL(process.cwd()+'/web/index.html').href);
  await p.getByRole('button',{name:'Nouvelle partie',exact:true}).click();
  await p.locator('#name0').fill('Jasmin');await p.locator('#name1').fill('Papa');
  await p.getByRole('button',{name:'Commencer la partie'}).click();
  await p.getByRole('button',{name:'Calcul par mots'}).click();
  await p.locator('#word').fill('JARDIN');
  await p.getByRole('button',{name:'Configurer J 1'}).click();
  await p.locator('#lm').selectOption('2');
  await p.getByRole('button',{name:'Appliquer',exact:true}).click();
  assert.equal(await p.locator('#preview').innerText(),'44 points');
  await p.getByRole('button',{name:'Valider le tour'}).click();
  await p.locator('#word').fill('JE');
  await p.getByRole('button',{name:'Configurer J 1'}).click();
  await p.locator('#existing').check();
  await p.getByRole('button',{name:'Appliquer',exact:true}).click();
  await p.getByRole('button',{name:'Configurer E 2'}).click();
  await p.locator('#wm').selectOption('2');
  await p.getByRole('button',{name:'Appliquer',exact:true}).click();
  await p.getByRole('button',{name:'Ajouter un mot croisé'}).click();
  await p.locator('[data-cross="0"]').fill('EA');
  await p.locator('[data-ref="0:0"]').selectOption('1');
  assert.equal(await p.locator('#preview').innerText(),'22 points');
  await p.getByRole('button',{name:'Valider le tour'}).click();
  await p.getByRole('button',{name:'Score manuel',exact:true}).click();
  await p.locator('[data-act="key:1"]').click();
  await p.locator('[data-act="key:0"]').click();
  await p.getByRole('button',{name:'Valider le score'}).click();
  await p.getByRole('button',{name:'Terminer la partie'}).click();
  await p.locator('#finisher').selectOption('0');
  await p.locator('[data-act="rack-add:1:Z"]').click();
  await p.locator('[data-act="rack-add:1:A"]').click();
  await p.locator('#confirm-racks').check();
  await p.getByRole('button',{name:'Confirmer le résultat'}).click();
  assert.match(await p.locator('main').innerText(),/Bravo Jasmin/);
  assert.match(await p.locator('main').innerText(),/65 points/);
  await p.reload();
  await p.getByRole('button',{name:'Historique des parties'}).click();
  await p.getByRole('button',{name:/Jasmin \/ Papa/}).click();
  assert.match(await p.locator('main').innerText(),/65 points/);
  assert.deepEqual(errors,[]);
  console.log('Parcours mobile : calcul principal, mot croisé, décompte, sauvegarde OK');
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exit(1);});

