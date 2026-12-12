import fs from 'node:fs';
const files=['core/scoring.mjs','core/game.mjs','web/app.js'];
const code=files.map(f=>fs.readFileSync(f,'utf8').replace(/^import .*;\s*$/gm,'').replace(/^export /gm,'')).join('\n');
fs.writeFileSync('web/bundle.js',code);
fs.copyFileSync('LICENSE','web/LICENSE');
if(process.argv.includes('--android')){
 const dest='android/app/src/main/assets';
 fs.mkdirSync(dest,{recursive:true});
 for(const f of ['index.html','style.css','bundle.js','LICENSE'])fs.copyFileSync('web/'+f,dest+'/'+f);
}
