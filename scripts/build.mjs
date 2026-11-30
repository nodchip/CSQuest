import {build} from 'esbuild';
import {createHash} from 'node:crypto';
import {cp, mkdir, readFile, readdir, rm, writeFile} from 'node:fs/promises';

const out='dist';
await mkdir(out,{recursive:true});
for(const path of ['workshop.js','workshop-preview.html','src/workshop-preview.js','src/workshop-preview.css']){
  await rm(`${out}/${path}`,{force:true});
}
// The in-game sources and audit documents also refer to individual modules.
for(const path of ['src','docs','data','style.css','CSQUEST_GOAL.md','favicon.png']){
  await cp(path,`${out}/${path}`,{recursive:true});
}
const sourceArt=new Set(await readdir('data/art'));
for(const file of await readdir(`${out}/data/art`,{withFileTypes:true})){
  if(file.isFile()&&!sourceArt.has(file.name))await rm(`${out}/data/art/${file.name}`,{force:true});
}

const result=await build({
  entryPoints:['src/app.js'],
  bundle:true,
  format:'esm',
  platform:'browser',
  write:false,
  charset:'utf8',
  minify:true,
  keepNames:true,
  logLevel:'warning',
});
const bundle=result.outputFiles[0].contents;
const version=content=>createHash('sha256').update(content).digest('hex').slice(0,16);
const scriptUrl=`./app.js?v=${version(bundle)}`;
await writeFile(`${out}/app.js`,bundle);

const cssUrl=`style.css?v=${version(await readFile('style.css'))}`;
const adventureCssUrl=`./src/adventure.css?v=${version(await readFile('src/adventure.css'))}`;
for(const name of ['index.html','sources.html','debug-gathering.html']){
  const html=(await readFile(name,'utf8'))
    .replace('src="./src/app.js"',`src="${scriptUrl}"`)
    .replace('href="style.css"',`href="${cssUrl}"`)
    .replace('href="./src/adventure.css"',`href="${adventureCssUrl}"`);
  await writeFile(`${out}/${name}`,html);
}
console.log(`Built ${scriptUrl} (${bundle.byteLength} bytes) and stylesheets`);
