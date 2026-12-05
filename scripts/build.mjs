import {build} from 'esbuild';
import {createHash} from 'node:crypto';
import {cp, mkdir, readFile, readdir, rm, writeFile} from 'node:fs/promises';
import {relative, resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {newEntrances} from '../src/new-entrances.js';
import {getWorkshopExperiment} from '../src/workshop-experiments.js';
import {readQuestAreas} from '../src/quest-board.js';
import {lessonBundles} from './lesson-bundles.mjs';
import {legacyLearningNotes} from './learning-bundles.mjs';
import {questDefinitions} from '../src/quest-registry.js';

const out='dist';
await mkdir(out,{recursive:true});
for(const path of ['app.js','workshop.js','workshop-preview.html','src/workshop-preview.js','src/workshop-preview.css']){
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

const appSource=await readFile('src/app.js','utf8');
const {entries,plugin}=await lessonBundles(
  appSource,await readFile('src/new-entrances.js','utf8'),newEntrances,
  await readFile('src/workshop-experiments.js','utf8'));
const {metafile}=await build({
  entryPoints:[{in:'src/startup.js',out:'app'},...entries],
  outdir:out,
  bundle:true,
  format:'esm',
  splitting:true,
  entryNames:'[dir]/[name]-[hash]',
  chunkNames:'chunks/[name]-[hash]',
  platform:'browser',
  metafile:true,
  plugins:[plugin],
  charset:'utf8',
  minify:true,
  keepNames:true,
  logLevel:'warning',
});
const outputs=Object.entries(metafile.outputs);
const appEntry=outputs.find(([,meta])=>meta.entryPoint==='src/startup.js')?.[0];
const outputName=file=>relative(out,file).replaceAll('\\','/');
const lessonFiles=Object.fromEntries(outputs.filter(([,meta])=>meta.entryPoint?.startsWith('lesson:')||meta.entryPoint?.startsWith('view:'))
  .map(([file,meta])=>[meta.entryPoint.replace(/^lesson:/,''),outputName(file)]));
if(!appEntry||Object.keys(lessonFiles).length!==entries.length)throw new Error('Incomplete lesson build');
// Evaluate the emitted lessons to catch missing imports after separating them
// from the main bundle. View modules use the browser and are checked there.
for(const [id,file] of Object.entries(lessonFiles)){
  if(id.startsWith('view:'))continue;
  try{
    const {quest,operationTrials,experiment}=await import(pathToFileURL(resolve(out,file)).href);
    const expectedExperiment=getWorkshopExperiment(id);
    if(JSON.stringify(experiment?.prompts)!==JSON.stringify(expectedExperiment?.prompts)){
      throw new Error(`Experiment package does not match the quest: ${id}`);
    }
    for(const {operationTrial} of quest.scenarios){
      if(operationTrial&&typeof operationTrials[operationTrial]?.run!=='function'){
        throw new Error(`Missing operation trial: ${operationTrial}`);
      }
    }
  }catch(error){
    throw new Error(`Unable to load lesson ${id}`,{cause:error});
  }
}
await writeFile(`${out}/lesson-modules.json`,JSON.stringify(lessonFiles));
const questAreas=readQuestAreas(await readFile('docs/curriculum-verification.csv','utf8'));
await writeFile(`${out}/quest-area-index.json`,JSON.stringify(Object.fromEntries(
  [...questAreas].map(([id,areas])=>[id,[...areas]]))));
await writeFile(`${out}/quest-ids.json`,JSON.stringify([...questDefinitions.keys()]));
const legacyNotes=legacyLearningNotes(appSource);
await writeFile(`${out}/learning-legacy-index.json`,JSON.stringify(legacyNotes));
await writeFile(`${out}/learning-note-search.json`,JSON.stringify({
  ...legacyNotes,...Object.fromEntries(Object.entries(newEntrances).map(([id,quest])=>[id,quest.lesson])),
}));

const currentOutputs=new Set(outputs.map(([file])=>outputName(file)));
for(const dir of ['','chunks/','lessons/','views/']){
  for(const file of await readdir(`${out}/${dir}`,{withFileTypes:true})){
    if(file.isFile()&&(dir?file.name.endsWith('.js'):/^app-[A-Z0-9]+\.js$/.test(file.name))&&!currentOutputs.has(dir+file.name)){
      await rm(`${out}/${dir}${file.name}`,{force:true});
    }
  }
}

const initial=new Set();
function includeStatic(file){
  if(initial.has(file))return;
  initial.add(file);
  for(const link of metafile.outputs[file].imports)if(!link.external&&link.kind==='import-statement')includeStatic(link.path);
}
includeStatic(appEntry);
const initialBytes=[...initial].reduce((sum,file)=>sum+metafile.outputs[file].bytes,0);
const version=content=>createHash('sha256').update(content).digest('hex').slice(0,16);
const scriptUrl=`./${outputName(appEntry)}`;

const cssUrl=`style.css?v=${version(await readFile('style.css'))}`;
const adventureCssUrl=`./src/adventure.css?v=${version(await readFile('src/adventure.css'))}`;
for(const name of ['index.html','sources.html','debug-gathering.html']){
  const html=(await readFile(name,'utf8'))
    .replace('src="./src/startup.js"',`src="${scriptUrl}"`)
    .replace('href="style.css"',`href="${cssUrl}"`)
    .replace('href="./src/adventure.css"',`href="${adventureCssUrl}"`);
  await writeFile(`${out}/${name}`,html);
}
const views=Object.keys(lessonFiles).filter(key=>key.startsWith('view:')).length;
console.log(`Built ${scriptUrl}; ${initialBytes} initial JS bytes across ${initial.size} files, ${entries.length-views} on-demand lessons and ${views} on-demand views`);
