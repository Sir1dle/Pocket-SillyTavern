import { build } from 'esbuild';
import { mkdir, stat } from 'node:fs/promises';
import path from 'node:path';
const root=path.resolve(import.meta.dirname,'..');
const backend=await build({entryPoints:[path.join(root,'src/backend.ts')],bundle:true,write:false,platform:'browser',format:'iife',target:'es2022',logLevel:'warning'});
const lifecycle=`
const pocketTimeouts=new Set(),pocketIntervals=new Set();
function setTimeout(callback,delay,...args){const id=globalThis.setTimeout(()=>{pocketTimeouts.delete(id);callback(...args)},delay);pocketTimeouts.add(id);return id}
function clearTimeout(id){pocketTimeouts.delete(id);globalThis.clearTimeout(id)}
function setInterval(callback,delay,...args){const id=globalThis.setInterval(callback,delay,...args);pocketIntervals.add(id);return id}
function clearInterval(id){pocketIntervals.delete(id);globalThis.clearInterval(id)}
`;
const source='export function registerPocketBackend(spindle) {\n'+lifecycle+backend.outputFiles[0].text+'\nreturn ()=>{for(const id of pocketTimeouts)globalThis.clearTimeout(id);for(const id of pocketIntervals)globalThis.clearInterval(id);pocketTimeouts.clear();pocketIntervals.clear()};\n}\n';
await mkdir(path.join(root,'dist'),{recursive:true});
await build({entryPoints:[path.join(root,'src/sillytavern/index.ts')],bundle:true,platform:'browser',format:'esm',target:'es2022',outfile:path.join(root,'dist/sillytavern.js'),logLevel:'warning',plugins:[{
    name:'pocket-native-backend',setup(build){
        build.onResolve({filter:/^pocket:sillytavern-backend$/},()=>({path:'backend',namespace:'pocket-native'}));
        build.onLoad({filter:/.*/,namespace:'pocket-native'},()=>({contents:source,loader:'js',resolveDir:root}));
    },
}]});
const artifact=path.join(root,'dist/sillytavern.js');
console.log(JSON.stringify({artifact,bytes:(await stat(artifact)).size,format:'browser ESM',backend:'original Pocket backend bundled in a host-scoped factory'}));
