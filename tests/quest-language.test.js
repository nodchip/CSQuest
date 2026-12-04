import assert from 'node:assert/strict';
import test from 'node:test';
import {newEntrances} from '../src/new-entrances.js';
import {fourQuests} from '../src/four-regions.js';
import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import {runArchiveStyleTrial} from '../src/archive-style-trial.js';
import {runGateLedgerPolicy} from '../src/gate-ledger-policy.js';
import {runDataKinds,runNestedSchema} from '../src/valley-document-model.js';
import {runHarborBoardTrial,runHarborFormatTrial} from '../src/harbor-board-trial.js';
import {runWorkshopBuildTrial,runWorkshopDebuggerTrial} from '../src/workshop-build-trial.js';
import {runWorkshopContractTrial} from '../src/workshop-contract-trial.js';
import {workshopFunctionCards} from '../src/workshop-function-trial.js';
import {runWorkshopBoundaryTests,runWorkshopStateTests} from '../src/workshop-gate-tests.js';

const discouragedLogText=/。期待は|期待値[:：]|確認結果[:：].*不一致|\bNaN\b|JSON Schema\s+[\[{]/u;

test('quest headings and introductions follow the game’s Japanese notation',()=>{
 const fields=['title','goal','intro','briefing','resultTitle','resultThanks'];
 for(const [id,quest] of Object.entries(newEntrances)){
  for(const field of fields){
   assert.doesNotMatch(quest[field]??'',/[０-９Ａ-Ｚａ-ｚ]|。{2,}|揃え|片付け/u,`${id}.${field}`);
  }
 }
});

test('the oil-counting instructions use the same names as the two entry fields',()=>{
 const quest=newEntrances['workshop-functions'];
 assert.match(quest.scenarios[0].prompt,/「必要な本数」.*「今ある本数」/);
 assert.match(quest.scenarios[1].hint,/必要な本数から、今ある本数を引きます/);
 assert.match(workshopFunctionCards[1],/必要な本数から、今ある本数を引く/);
 assert.match(workshopFunctionCards[2],/足りない本数として知らせる/);
 assert.doesNotMatch(workshopFunctionCards.join('\n'),/必要数|在庫数|差に入れる/);
});

test('grouped questions assign each option and state how many answers belong in each group',()=>{
 for(const [id,quest] of Object.entries({...fourQuests,...newEntrances})){
  for(const [scene,scenario] of quest.scenarios.entries()){
   if(!scenario.choiceGroups)continue;
   const context=`${id}, scene ${scene+1}`;
   const indices=scenario.choiceGroups.flatMap(group=>group.indices).sort((a,b)=>a-b);
   assert.deepEqual(indices,[...scenario.choices.keys()],context);
   const labels=scenario.choiceGroups.map(group=>group.label);
   assert.equal(new Set(labels).size,labels.length,context);
   for(const group of scenario.choiceGroups){
    const count=group.count??1;
    assert.ok(group.label.trim(),context);
    assert.ok(Number.isInteger(count)&&count>0&&count<group.indices.length,context);
    assert.equal(group.indices.filter(index=>scenario.answer.includes(index)).length,count,context);
   }
  }
 }
});

test('experiment summaries end in a single punctuation mark',()=>{
 const result=replayWorkshopExperiment('workshop-program-tools',0,['tool:copy','run']);
 assert.match(result.observations.at(-1),/数を一つ返す。$/u);
 assert.doesNotMatch(result.observations.at(-1),/。{2,}/u);
});

test('revised trials describe what happened without raw test output',()=>{
 const revisedTrials=[
  runArchiveStyleTrial([3,4,5]),runGateLedgerPolicy([1,3,5,7]),
  runHarborBoardTrial([1,3]),runHarborFormatTrial([1,3,4]),
  runWorkshopBuildTrial('build',[0,1,2,3]),runWorkshopDebuggerTrial([1,2,3,4]),
  runWorkshopContractTrial([0,2,4,7]),runDataKinds([0]),runNestedSchema([0,1,2,3]),
  runWorkshopBoundaryTests([0,1,3,4,6,7]),runWorkshopStateTests([0,1]),
 ];
 for(const {lines} of revisedTrials){
  assert.ok(lines.length>1);
  for(const line of lines){
   assert.doesNotMatch(line,discouragedLogText);
   assert.doesNotMatch(line,/[０-９Ａ-Ｚａ-ｚ]|。{2,}/u);
  }
 }
});
