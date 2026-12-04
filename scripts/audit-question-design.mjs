import {readFileSync,writeFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
import {newEntrances} from '../src/new-entrances.js';
import {gatheringQuest,questDefinitions} from '../src/quest-registry.js';
import {matchesEntranceAnswer} from '../src/entrance-answers.js';

const read=path=>readFileSync(path,'utf8');
const normalize=value=>value?.trim().replace(/\s+/gu,' ')??'';
const imperative=/(?:[？?]|選びましょう|選んでください|確かめましょう|調べましょう|比べましょう|試しましょう|決めましょう|選ぼう|調べよう|比べよう|決めよう|確かめよう|してください)[。!！\s]*$/u;
const noEvidence=/(?:もう一度|見直しましょう|確かめましょう|一つ選んでから試しましょう)/u;
const manifest=JSON.parse(read('dist/lesson-modules.json'));
const rows=[];
const pending=[];

function attemptsFor(scenario){
 const {answer,choices,mode}=scenario;
 if(mode==='sequence')return answer.slice(1).map((_,i)=>{
  const trial=[...answer];
  [trial[i],trial[i+1]]=[trial[i+1],trial[i]];
  return {option:`順${i+1}/${i+2}`,selection:trial};
 });
 return choices.flatMap((_,i)=>answer.includes(i)?[]:[{
  option:String(i+1),selection:answer.length===1?[i]:[...answer.slice(0,-1),i],
 }]);
}

function result(trial,selection){
 if(!trial)return [];
 try{return trial.run(selection).lines?.map(normalize).filter(Boolean)??[];}
 catch{return [];}
}

for(const [id,quest] of Object.entries(newEntrances)){
 const file=manifest[id];
 if(!file)throw new Error(`Build does not contain ${id}`);
 const bundle=await import(pathToFileURL(resolve('dist',file)).href);
 if(JSON.stringify(bundle.quest)!==JSON.stringify(quest))throw new Error(`Run npm run build before auditing: ${id}`);
 for(const [stage,scenario] of quest.scenarios.entries()){
  const trial=bundle.operationTrials[scenario.operationTrial];
  const experiment=bundle.experiment?.prompts[stage];
  const [shownPrompt,...experimentConditions]=[experiment??scenario.prompt].flat();
  const hint=normalize(scenario.hint);
  const echo=hint!==''&&normalize(scenario.prompt)===hint;
  const heading=!imperative.test(normalize(shownPrompt));
  const correct=result(trial,scenario.answer);
  const options=attemptsFor(scenario).filter(({selection})=>!matchesEntranceAnswer(scenario,selection));
  const outcomes=options.map(({option,selection})=>{
   const authored=scenario.choiceFeedback?.[selection.at(-1)]??(selection.length===1?quest.choiceFeedback?.[stage]?.[selection[0]]:undefined);
   return [option,authored?[normalize(authored)]:result(trial,selection)];
  });
  const repeated=outcomes.length>1&&new Set(outcomes.map(([,lines])=>JSON.stringify(lines))).size===1;
  const missing=experiment?[]:outcomes.filter(([,lines])=>!lines.length||repeated||lines.every(line=>line===hint||line===normalize(shownPrompt)||correct.includes(line)||line.length<23&&noEvidence.test(line))).map(([option])=>option);
  const evidence=[...(scenario.conditions??[]),...experimentConditions];
  const premise=heading||!evidence.length&&!/[0-9]|[「『]|(?:なら|場合|ため|ので|ただし)/u.test(shownPrompt);
  const explicitReason=normalize(scenario.reason);
  const explanation=explicitReason||correct.join(' ');
  const reasonReview=!explanation||[normalize(shownPrompt),...scenario.answer.map(i=>normalize(scenario.choices[i]))].includes(explanation);
  rows.push({id,stage:stage+1,kind:experiment?'実験':trial?'試行':'選択',echo,heading,missing:missing.join(' '),premise,reasonReview,
   prompt:shownPrompt,conditions:evidence.join(' / '),hint,reason:explanation});
 }
}

for(const quest of [...questDefinitions.values(),gatheringQuest]){
 if(!Object.hasOwn(newEntrances,quest.id))pending.push({id:quest.id,region:quest.region,activity:quest.activity,view:quest.view,title:quest.title});
}
const summary={quests:Object.keys(newEntrances).length,stages:rows.length,otherActivities:pending.length,
 ...Object.fromEntries(['echo','heading','missing','premise','reasonReview'].map(key=>[key,rows.filter(row=>row[key]).length])),
 questsWithMissingFeedback:new Set(rows.filter(row=>row.missing).map(row=>row.id)).size,
 questsWithoutChoiceFeedback:Object.values(newEntrances).filter(quest=>!quest.choiceFeedback&&!quest.scenarios.some(scenario=>scenario.choiceFeedback)).length};
console.log(JSON.stringify(summary,null,2));

if(process.argv.includes('--write')){
 const csv=(path,records)=>{
  const fields=Object.keys(records[0]);
  const quote=value=>'"'+String(value??'').replaceAll('"','""')+'"';
  writeFileSync(path,[fields.join(','),...records.map(row=>fields.map(field=>quote(row[field])).join(',')),''].join('\n'));
 };
 csv('docs/quest-question-inventory.csv',rows);
 csv('docs/quest-question-dedicated-inventory.csv',pending);
}
