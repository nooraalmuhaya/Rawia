import './build.mjs';
import {readFileSync,writeFileSync,readdirSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import {scripts,styles} from './sources.mjs';
process.chdir(fileURLToPath(new URL('./dist/',import.meta.url)));
const read=f=>readFileSync(f,'utf8');
const js=scripts.map(f=>read(f+'.js')).join('\n');
const css=styles.map(f=>read(f+'.css')).join('\n')
 .replace(/url\((fonts\/[^)]+)\)/g,(_,file)=>'url(data:font/woff2;base64,'+readFileSync(file).toString('base64')+')');
let page=read('index.html').replace('<link rel="stylesheet" href="style.css">',()=>'<style>'+css+'</style>').replace(/<link rel="stylesheet" href="(fonts|impact|journal).css">\s*/g,'').replace(/<script defer src="(.*?)"><\/script>/g,'');
page=page.replace('</body>',()=>'<script>\n'+js.replace(/<\/script/gi,'<\\/script')+'\n</script></body>');
for(const name of readdirSync('art')){
 const mime=name.endsWith('.png')?'image/png':'image/svg+xml';
 const url='data:'+mime+';base64,'+readFileSync('art/'+name).toString('base64');
 page=page.replaceAll('art/'+name,()=>url);
}
assert(!/art\/[-a-z_]+\.(png|svg)/.test(page));
new vm.Script(js);
assert.equal(css.split('{').length,css.split('}').length);
writeFileSync('../../Rawiya-Phaser.html',page);
console.log('Built Rawiya-Phaser.html');

