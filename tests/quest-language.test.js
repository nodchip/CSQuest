import assert from 'node:assert/strict';
import test from 'node:test';
import {newEntrances} from '../src/new-entrances.js';
import {fourQuests} from '../src/four-regions.js';
import {runArchiveStyleTrial} from '../src/archive-style-trial.js';
import {runGateLedgerPolicy} from '../src/gate-ledger-policy.js';
import {runHarborBoardTrial,runHarborFormatTrial} from '../src/harbor-board-trial.js';
import {runWorkshopBuildTrial,runWorkshopDebuggerTrial} from '../src/workshop-build-trial.js';
import {runWorkshopContractTrial} from '../src/workshop-contract-trial.js';
import {runWorkshopBoundaryTests,runWorkshopStateTests} from '../src/workshop-gate-tests.js';

const discouragedLogText=/。期待は|期待値[:：]|確認結果[:：].*不一致|\bNaN\b/u;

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

test('revised trials describe what happened without raw test output',()=>{
 const revisedTrials=[
  runArchiveStyleTrial([3,4,5]),runGateLedgerPolicy([1,3,5,7]),
  runHarborBoardTrial([1,3]),runHarborFormatTrial([1,3,4]),
  runWorkshopBuildTrial('build',[0,1,2,3]),runWorkshopDebuggerTrial([1,2,3,4]),
  runWorkshopContractTrial([0,2,4,7]),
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
