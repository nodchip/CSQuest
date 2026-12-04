import {readFileSync,writeFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
import {newEntrances} from '../src/new-entrances.js';
import {gatheringQuest,questDefinitions} from '../src/quest-registry.js';
import {matchesEntranceAnswer} from '../src/entrance-answers.js';
import {looksLikeHeading} from './question-design-checks.mjs';
import {reviewEveryExperiment} from './experiment-question-audit.mjs';
import {trialReviewReason} from '../src/quest-question-review.js';
import {legacyQuestionViews} from './learning-bundles.mjs';

const read=path=>readFileSync(path,'utf8');
const normalize=value=>value?.trim().replace(/\s+/gu,' ')??'';
const noEvidence=/(?:もう一度|見直しましょう|確かめましょう|一つ選んでから試しましょう)/u;
const manifest=JSON.parse(read('dist/lesson-modules.json'));
const rows=[];
const pending=[];
const experimentReviews=new Map(reviewEveryExperiment().map(({id,stage,reason})=>[`${id}/${stage}`,reason]));
const dedicatedViews=legacyQuestionViews(read('src/app.js'));

function attemptsFor(scenario){
 const {answer,choices,mode}=scenario;
 const wrongOptions=choices.flatMap((_,i)=>{
  if(answer.includes(i))return [];
  const group=scenario.choiceGroups?.find(({indices})=>indices.includes(i));
  const replacement=group?answer.findIndex(n=>group.indices.includes(n)):answer.length-1;
  if(replacement<0)return [];
  const selection=[...answer];
  selection[replacement]=i;
  return [{option:String(i+1),selection,choice:i}];
 });
 if(mode==='sequence')return [...wrongOptions,...answer.slice(1).map((_,i)=>{
  const selection=[...answer];
  [selection[i],selection[i+1]]=[selection[i+1],selection[i]];
  return {option:`順${i+1}/${i+2}`,selection,position:i};
 })];
 return wrongOptions;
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
  const heading=looksLikeHeading(shownPrompt);
  const metadataHeading=looksLikeHeading(scenario.prompt);
  const correct=result(trial,scenario.answer);
  const options=attemptsFor(scenario).filter(({selection})=>!matchesEntranceAnswer(scenario,selection));
  const outcomes=options.map(({option,selection,choice,position})=>{
   const authored=scenario.choiceFeedback?.[choice]??(selection.length===1?quest.choiceFeedback?.[stage]?.[choice]:undefined)??scenario.orderFeedback?.[position];
   return [option,authored?[normalize(authored)]:result(trial,selection)];
  });
  const repeated=outcomes.length>1&&new Set(outcomes.map(([,lines])=>JSON.stringify(lines))).size===1;
  const missing=experiment?[]:outcomes.filter(([,lines])=>!lines.length||repeated||lines.every(line=>line===hint||line===normalize(shownPrompt)||correct.includes(line)||line.length<23&&noEvidence.test(line))).map(([option])=>option);
  const evidence=[...(scenario.conditions??[]),...experimentConditions];
  const premise=heading||!evidence.length&&!/[0-9]|[「『]|(?:なら|場合|ため|ので|ただし)/u.test(shownPrompt);
  const explicitReason=normalize(scenario.reason);
  const explanation=explicitReason||correct.join(' ');
  const reasonReview=!explanation||[normalize(shownPrompt),...scenario.answer.map(i=>normalize(scenario.choices[i]))].includes(explanation);
  const visibleChoices=scenario.choices.map((label,i)=>quest.choiceLabels?.[stage]?.[i]??label);
  const displayedReason=explicitReason||normalize(experiment?
   experimentReviews.get(`${id}/${stage+1}`):trialReviewReason(scenario,correct,visibleChoices));
  const missingDisplayedReason=!displayedReason||[normalize(shownPrompt),...scenario.answer.map(i=>normalize(visibleChoices[i]))].includes(displayedReason);
  rows.push({id,stage:stage+1,kind:experiment?'実験':trial?'試行':'選択',echo,heading,metadataHeading,missing:missing.join(' '),premise,reasonReview,
   prompt:shownPrompt,conditions:evidence.join(' / '),hint,reason:explanation,displayedReason,missingDisplayedReason});
 }
}

for(const quest of [...questDefinitions.values(),gatheringQuest]){
 if(!Object.hasOwn(newEntrances,quest.id))pending.push({id:quest.id,region:quest.region,activity:quest.activity,view:quest.view,title:quest.title});
}
const summary={quests:Object.keys(newEntrances).length,stages:rows.length,otherActivities:pending.length,
 ...Object.fromEntries(['echo','heading','metadataHeading','missing','premise','reasonReview','missingDisplayedReason'].map(key=>[key,rows.filter(row=>row[key]).length])),
 authoredReasons:Object.values(newEntrances).flatMap(quest=>quest.scenarios).filter(scene=>scene.reason).length,
 questsWithAllReasons:Object.values(newEntrances).filter(quest=>quest.scenarios.every(scene=>scene.reason)).length,
 questsWithMissingFeedback:new Set(rows.filter(row=>row.missing).map(row=>row.id)).size,
 questsWithoutChoiceFeedback:Object.values(newEntrances).filter(quest=>!quest.choiceFeedback&&!quest.scenarios.some(scenario=>scenario.choiceFeedback)).length};
const dedicated=pending.map(quest=>{
 const view=dedicatedViews.get(quest.view);
 return {...quest,renderer:view?.renderer??'',rendererLine:view?.rendererLine??'',
  reviewLines:view?.reviewLines.join(' ')??'',autoDialogLines:view?.autoDialogLines.join(' ')??''};
});
const dedicatedSummary={
 dedicatedDirectDialogCandidates:dedicated.filter(quest=>quest.autoDialogLines).length,
 dedicatedInlineReviewRegistrations:dedicated.filter(quest=>quest.reviewLines).length,
 dedicatedSharedOrUnresolved:dedicated.filter(quest=>!quest.renderer).length,
};
console.log(JSON.stringify({...summary,...dedicatedSummary},null,2));

function csv(path,records){
 const fields=Object.keys(records[0]);
 const quote=value=>'"'+String(value??'').replaceAll('"','""')+'"';
 writeFileSync(path,[fields.join(','),...records.map(row=>fields.map(field=>quote(row[field])).join(',')),''].join('\n'));
}
if(process.argv.includes('--write')){
 csv('docs/quest-question-inventory.csv',rows);
 csv('docs/quest-question-dedicated-inventory.csv',pending);
}
if(process.argv.includes('--write-dedicated')){
 csv('docs/quest-question-dedicated-review.csv',dedicated);
}
