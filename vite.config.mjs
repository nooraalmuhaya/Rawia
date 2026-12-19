import {readFileSync,cpSync,existsSync} from 'node:fs';
import {stripTypeScriptTypes} from 'node:module';
import {dirname,resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {scripts as names} from './sources.mjs';

const root=dirname(fileURLToPath(import.meta.url));

// The browser build and the double-clickable edition share the same game sources.
export default {
 root:'dist',publicDir:false,envDir:root,
 build:{outDir:'../web-build',emptyOutDir:true,chunkSizeWarningLimit:1700},
 plugins:[{
  name:'rawiya',enforce:'pre',
  transformIndexHtml:{order:'pre',handler(html){
    return html.replace(/<script defer src="[^"]+"><\/script>/g,'')
      .replace('</head>','<script type="module" src="/boot.js"></script></head>');
  }},
  resolveId(id){if(id==='virtual:al-jar')return '\0al-jar'},
  load(id){
    if(id!=='\0al-jar')return;
    const read=file=>{
      this.addWatchFile(resolve(file));
      const text=readFileSync(file,'utf8');
      return file.endsWith('.ts')?stripTypeScriptTypes(text):text;
    };
    // engine.js is generated from the four TypeScript files, so the bundle reads those.
    const scripts=names.flatMap(n=>n==='engine'?['motion','feel','offline','district'].map(x=>'src/'+x+'.ts'):'dist/'+n+'.js');
    return 'export default function launch(Phaser){\n'+scripts.map(read).join('\n')+'\n}';
  },
  writeBundle(){cpSync('dist/art',(process.env.RAWIYA_OUT||'web-build')+'/art',{recursive:true});if(existsSync('dist/voice'))cpSync('dist/voice',(process.env.RAWIYA_OUT||'web-build')+'/voice',{recursive:true})}
 }]
};
