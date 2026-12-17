// Run node tools/build.cjs to create a self-contained, offline game.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const base=path.resolve(__dirname,'..');
const get=(p,encoding='utf8')=>fs.readFileSync(path.join(base,p),encoding);
const assets={};
for(const name of ['vale','maple','moon','forts','icons','units']){
 assets[name]='data:image/png;base64,'+get('art/'+name+'.png','base64');
}
const js=['audio','world','paint','scene','hud','panels','main'].map(n=>get('src/'+n+'.js')).join('\n;\n');
new vm.Script(js);
const code="'use strict';\nconst ASSETS="+JSON.stringify(assets)+';\n'+js;
const out=get('src/template.html').replace('/* BUNDLE */',()=>code);
const dest=path.join(base,'橡果卫队.html');
fs.writeFileSync(dest,out);console.log(dest,fs.statSync(dest).size);

