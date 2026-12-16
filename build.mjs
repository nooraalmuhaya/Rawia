import {stripTypeScriptTypes} from 'node:module';
import {readFileSync,writeFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
process.chdir(fileURLToPath(new URL('.',import.meta.url)));
const engine=['motion','feel','offline','district'].map(n=>stripTypeScriptTypes(readFileSync('src/'+n+'.ts','utf8'))).join('\n');
writeFileSync('dist/engine.js',engine);
