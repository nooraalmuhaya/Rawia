import {readFileSync,cpSync} from 'node:fs';
import {stripTypeScriptTypes} from 'node:module';
import {resolve} from 'node:path';

// The browser build and the double-clickable edition share the same game sources.
export default {
 root:'dist',publicDir:false,
 build:{outDir:'../web-build',emptyOutDir:true,chunkSizeWarningLimit:1700},
 plugins:[{
  name:'rawiya',enforce:'pre',
  transformIndexHtml:{order:'pre',handler(html){
    return html.replace(/<link[^>]+fonts.googleapis.com[^>]*>/,'').replace(/<script defer src="[^"]+"><\/script>/g,'')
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
    const scripts=[...['story','bank','progress','world'].map(n=>'dist/'+n+'.js'),
      ...['motion','feel','offline','district'].map(n=>'src/'+n+'.ts'),
      'dist/neighbourhood.js','dist/aljar.js','dist/ihsan.js','dist/dashboard.js','dist/game.js'];
    return 'export default function launch(Phaser){\n'+scripts.map(read).join('\n')+'\n}';
  },
  writeBundle(){cpSync('dist/art','web-build/art',{recursive:true})}
 }]
};
