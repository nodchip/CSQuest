import {readFileSync,readdirSync,writeFileSync} from 'node:fs';
import {parse} from 'acorn';
import {gatheringQuest,questDefinitions} from '../src/quest-registry.js';
import {newEntrances} from '../src/new-entrances.js';
import {getWorkshopExperiment,replayWorkshopExperiment} from '../src/workshop-experiments.js';
import {journeyQuests} from '../src/workshop-journey-data.js';
import {fourQuests,fourResults} from '../src/four-regions.js';
import {midQuests} from '../src/midgame.js';
import {mountainQuests} from '../src/mountain.js';
import {expansionQuests} from '../src/adventure-expansion.js';
import {towerGateQuests} from '../src/tower-gate.js';
import {forgeStationQuests} from '../src/forge-station.js';

const root=new URL('../',import.meta.url);
const read=path=>readFileSync(new URL(path,root),'utf8');
const syntax=source=>parse(source,{ecmaVersion:'latest',sourceType:'module',locations:true});
const key=node=>node?.name??node?.value;
const japanese=/[ぁ-んァ-ヶ一-龯]/u;
const patterns={
 encrypted:/小さな仕事.{0,20}積む作業机|数を整える道具|札の形.{0,14}装置用の札|鐘の札が替わ|名前を守って.{0,10}巻物|目印の光.{0,10}(向き|潰)|同じ道具に二度渡|値を取り出すたびに札|(?:札|巻物|机|箱|封印)(?:の中身)?(?:を|に|から).{0,12}(?:呼び出す|呼び分け|答えを返|渡す先を変|前に使った値)|同じ(?:名前|数|答え).{0,18}(?:写しを開|封印が覚|内側の机)|手順を覚えた(?:箱|札|封印)/u,
 logs:/期待(?:は[「『…]|(?:値|する値|する結果)[ ：:]|どおりか[ ：:])|実際の(?:値|結果)[ ：:]|一致[・／/]不一致|\bNaN\b/u,
 flat:/(?:各項目|それぞれ|種類ごと|(?:・|と|、).{0,22})\s*(?:を|から|で)?\s*(?:[1１一]つ|[1１一]枚)ずつ.{0,9}(?:選|決め|設定)/u,
};
const pairs=[
 ['量った','測った'],['量る','測る'],['そろえる','揃える'],['片づける','片付ける'],
 ['端数','小数部'],['道具に渡すもの','渡す値'],['できる','出来る'],['確かめる','たしかめる'],
];
const inRunningText=text=>text.replace(/<[^>]+>/gu,'');

function* walk(node){
 if(!node||typeof node!=='object')return;
 if(node.type)yield node;
 for(const member of Object.values(node)){
  if(Array.isArray(member))for(const item of member)yield* walk(item);
  else yield* walk(member);
 }
}
function textNodes(node){
 const result=[];
 for(const item of walk(node)){
  const text=item.type==='Literal'?item.value:item.type==='TemplateLiteral'?item.quasis.map(part=>part.value.cooked??part.value.raw).join('…'):undefined;
  if(typeof text==='string'&&(japanese.test(text)||patterns.logs.test(text)))result.push({text,line:item.loc.start.line});
 }
 return result;
}
const property=(node,name)=>node?.properties?.find(item=>key(item.key)===name)?.value;
const declared=statement=>statement.type==='ExportNamedDeclaration'?statement.declaration:statement;
function declarations(ast){
 const map=new Map();
 for(const item of ast.body){
  const node=declared(item);
  if(node?.type==='FunctionDeclaration')map.set(node.id.name,node);
  if(node?.type==='VariableDeclaration')for(const entry of node.declarations)if(entry.id.type==='Identifier')map.set(entry.id.name,entry.init);
 }
 return map;
}
function imports(ast){
 return new Map(ast.body.filter(node=>node.type==='ImportDeclaration').flatMap(node=>
  node.specifiers.map(specifier=>[specifier.local.name,{file:node.source.value.split('?')[0],name:key(specifier.imported)??'default'}])));
}

const appSource='src/app.js';
const app=syntax(read(appSource));
const appDeclarations=declarations(app);
const appImports=imports(app);
const views=new Map();
for(const dispatch of ['renderRegisteredQuest','renderDedicatedQuest']){
 for(const node of walk(appDeclarations.get(dispatch))){
  if(node.type!=='SwitchStatement')continue;
  let renderer;
  for(const entry of node.cases.toReversed()){
   if(entry.consequent.length)renderer=[...walk(entry.consequent)].find(call=>call.type==='CallExpression'&&appDeclarations.has(call.callee.name))?.callee.name;
   if(entry.test?.type==='Literal'&&renderer)views.set(entry.test.value,renderer);
  }
 }
}
const files=new Map();
function importedMemo(file){
 if(!files.has(file))files.set(file,declarations(syntax(read(file))));
 return files.get(file);
}
function scopedRefs(node,importsOfModule=appImports){
 const bindings=new Map();
 for(const item of walk(node)){
  if(item.type==='MemberExpression'&&item.object.type==='Identifier'&&importsOfModule.has(item.object.name)){
   bindings.set(item.object.name,key(item.property));
  }else if(item.type==='Identifier'&&importsOfModule.has(item.name)&&!bindings.has(item.name))bindings.set(item.name,null);
 }
 return [...bindings].flatMap(([local,member])=>{
  const {file,name}=importsOfModule.get(local);
  if(!file.startsWith('./'))return [];
  const filePath='src/'+file.slice(2);
  const origin=importedMemo(filePath).get(name);
  return textNodes(property(origin,member)??origin).map(item=>({...item,file:filePath}));
 });
}
const operationTexts=new Map();
for(const item of appDeclarations.get('operationTrials').properties){
 const operationId=key(item.key),run=property(item.value,'run');
 operationTexts.set(operationId,[
  ...textNodes(item.value).map(row=>({...row,file:appSource})),
  ...scopedRefs(run),
 ]);
}
const oldData={...midQuests,...mountainQuests,...expansionQuests,...towerGateQuests,...forgeStationQuests,...fourQuests,...journeyQuests};

const hits=text=>Object.fromEntries(Object.entries(patterns).map(([field,pattern])=>[field,text.match(pattern)?.[0]??'']));
function dense(text){
 return text.split(/<\/?(?:p|li|h[1-6]|div|fieldset|section|ul|ol|table|tr|th|td|br)\b[^>]*>/giu).some(part=>{
  const block=inRunningText(part);
  const quantities=block.match(/[0-9０-９]+(?:[.:：][0-9０-９]+)?/gu)??[];
  return [...block].length>=100&&quantities.length>=3||[...block].length>=140&&(block.match(/[、。]/gu)??[]).length>=4;
 });
}

function ungroupedControls(text){
 return [...text.matchAll(/<div\b[^>]*class="[^"]*\bactions\b[^"]*"[^>]*>([\s\S]*?)<\/div>/gu)].some(([,buttons])=>{
  const groups=new Map();
  for(const [,control] of buttons.matchAll(/<button\b[^>]*data-[\w-]+="([\w-]+):[\w-]+"[^>]*aria-pressed=/gu)){
   groups.set(control,(groups.get(control)??0)+1);
  }
  const independent=[...groups.values()].filter(size=>size>1);
  return independent.length>=2&&independent.reduce((sum,size)=>sum+size,0)>=6;
 });
}
function experimentOptions(controls){
 const axes=new Map();
 for(const [action,label] of Object.entries(controls)){
  const axis=action.match(/^([^:]+):[^:]+$/u)?.[1];
  const topic=label.match(/^([^：]+)：/u)?.[1];
  if(!axis||!topic)continue;
  const options=axes.get(axis)??[];
  options.push(topic);
  axes.set(axis,options);
 }
 return [...axes.values()].filter(options=>options.length>1&&options.every(topic=>topic===options[0]));
}
const wide=/[０-９Ａ-Ｚａ-ｚ]/u;
const ascii=/[0-9]|\b[A-Z]\b/u;
const evidence=(kind,rows)=>[...new Set(rows.filter(row=>kind(row.text)).map(({file,line,field,text})=>
 [file&&file+(line?':'+line:''),field,text.replace(/\s+/gu,' ').slice(0,124)].filter(Boolean).join(' ')))].join(' ｜ ');

function audit(definition){
 const {id,region,title,activity,view}=definition;
 const quest=newEntrances[id]??oldData[id];
 const adventure=[{field:'タイトル',text:title}],results=[],lessons=[];
 const push=(rows,field,value)=>{
  for(const text of Array.isArray(value)?value:[value])if(typeof text==='string'&&text)rows.push({field,text});
 };
 for(const field of ['intro','goal','briefing','endingAlt','resultTitle','resultThanks','success','hint'])push(adventure,field,quest?.[field]);
 push(lessons,'解説',quest?.lesson??fourResults[id]?.lesson);
 const scenes=quest?.scenarios??[];
 const replacement=[];
 const grouped=[];
 const experiment=getWorkshopExperiment(id);
 for(const [index,scene] of scenes.entries()){
  const field=`場面${index+1}`;
  const prompt=experiment?.prompts?.[index]??scene.prompt;
  push(adventure,field+' 問題',prompt);
  push(adventure,field+' 条件',scene.conditions);
  push(adventure,field+' ヒント',scene.hint);
  push(adventure,field+' 操作',experiment?.prompts?.[index]?Object.values(experiment.controls(index)):
   scene.choices?.map((choice,i)=>quest.choiceLabels?.[index]?.[i]??choice));
  push(results,field+' 説明',Object.values(quest.choiceFeedback?.[index]??{}));
  if(experiment?.prompts?.[index]){
   const initial=replayWorkshopExperiment(id,index,[]);
   push(results,field+' 初期表示',initial.readings.flat());
   const flatOptions=initial.groups?[]:experimentOptions(initial.controls);
   if(flatOptions.length>1)grouped.push(field+'（実験条件） '+flatOptions.map(options=>options[0]).join('・'));
  }
  if(scene.operationTrial)results.push(...(operationTexts.get(scene.operationTrial)??[]));
  if(quest.choiceLabels?.[index]&&scene.choices?.some((choice,i)=>quest.choiceLabels[index][i]!==undefined&&quest.choiceLabels[index][i]!==choice)){
   replacement.push(field);
  }
  if(!experiment?.prompts?.[index]&&!scene.choiceGroups&&scene.mode!=='sequence'&&scene.choices?.length>=4&&scene.answer?.length>=2&&
     (patterns.flat.test(prompt)||scene.choices.length>=6&&scene.operationTrial)){
   grouped.push(field+'（'+scene.choices.length+'枚） '+prompt);
  }
 }
 const renderer=views.get(view);
 if(renderer&&activity!=='scenarios'){
  const code=appDeclarations.get(renderer);
  const sourceText=textNodes(code).map(row=>({...row,file:appSource,field:renderer}));
  adventure.push(...sourceText);
  const sharedChoices=evidence(ungroupedControls,sourceText);
  if(sharedChoices)grouped.push(sharedChoices);
  results.push(...scopedRefs(code));
 }
 const shown=[...adventure,...results];
 const all=[...shown,...lessons];
 const combined=all.map(row=>row.text).join('\n');
 const swaps=pairs.filter(pair=>pair.every(term=>combined.includes(term))).map(pair=>pair.join('／'));
 const widths=wide.test(combined)&&ascii.test(combined)
  ? evidence(text=>wide.test(text),all) : '';
 return {
  id,region,activity,title,
  encrypted:evidence(text=>Boolean(hits(text).encrypted),shown),
  vocab:[...swaps,...replacement.map(stage=>stage+' 選択肢の上書き')].join(' ｜ '),
  logs:evidence(text=>Boolean(hits(text).logs),shown),
  flat:grouped.join(' ｜ '),
  dense:evidence(dense,adventure.filter(row=>!row.field?.endsWith('操作'))),
  notation:[widths,...swaps].filter(Boolean).join(' ｜ '),
 };
}
const rows=[...questDefinitions.values(),gatheringQuest].map(audit);

// Keep unmatched source evidence visible as well. A module can be shared by several quests.
const sourceRows=[];
for(const fileName of readdirSync(new URL('src/',root)).filter(file=>file.endsWith('.js'))){
 const file='src/'+fileName;
 const raw=read(file);
 for(const {text,line} of textNodes(syntax(raw))){
  const types=Object.entries(hits(text)).filter(([,value])=>value).map(([type])=>type);
  if(dense(text))types.push('dense');
  if(!types.includes('flat')&&ungroupedControls(text))types.push('flat');
  if(pairs.some(pair=>pair.every(term=>text.includes(term))))types.push('vocab');
  if(wide.test(text)||text.includes('。。')||pairs.some(pair=>text.includes(pair[1])))types.push('notation');
  if(types.length)sourceRows.push({file,line,types:types.join(';'),text:text.replace(/\s+/gu,' ').slice(0,180)});
 }
}
const columns=['encrypted','vocab','logs','flat','dense','notation'];
const counts=Object.fromEntries(columns.map(key=>[key,rows.filter(row=>row[key]).length]));
function writeCsv(file,records){
 const fields=Object.keys(records[0]);
 const field=value=>'"'+String(value).replaceAll('"','""')+'"';
 const csv=fields.join(',')+'\n'+records.map(row=>fields.map(key=>field(row[key])).join(',')).join('\n')+'\n';
 writeFileSync(new URL(file,root),csv);
}
if(process.argv.includes('--write')){
 writeCsv('docs/quest-language-inventory.csv',rows);
 writeCsv('docs/quest-language-source-hits.csv',sourceRows);
}
console.log(JSON.stringify({registered:rows.length,counts,sourceEvidenceRows:sourceRows.length},null,2));
