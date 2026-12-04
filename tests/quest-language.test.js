import assert from 'node:assert/strict';
import test from 'node:test';
import {newEntrances} from '../src/new-entrances.js';
import {runArchiveStyleTrial} from '../src/archive-style-trial.js';
import {runGateLedgerPolicy} from '../src/gate-ledger-policy.js';
import {runHarborBoardTrial,runHarborFormatTrial} from '../src/harbor-board-trial.js';
import {runWorkshopBuildTrial,runWorkshopDebuggerTrial} from '../src/workshop-build-trial.js';
import {runWorkshopContractTrial} from '../src/workshop-contract-trial.js';

const discouragedLogText=/。期待は|期待値[:：]|確認結果[:：].*不一致|\bNaN\b/u;

test('every grouped single-choice question assigns all options and one answer per group',()=>{
 for(const [id,quest] of Object.entries(newEntrances)){
  for(const [scene,scenario] of quest.scenarios.entries()){
   if(!scenario.choiceGroups)continue;
   const context=`${id}, scene ${scene+1}`;
   const indices=scenario.choiceGroups.flatMap(group=>group.indices).sort((a,b)=>a-b);
   assert.deepEqual(indices,[...scenario.choices.keys()],context);
   const labels=scenario.choiceGroups.map(group=>group.label);
   assert.equal(new Set(labels).size,labels.length,context);
   for(const group of scenario.choiceGroups){
    assert.ok(group.label.trim(),context);
    assert.ok(group.indices.length>=2,context);
    assert.equal(group.indices.filter(index=>scenario.answer.includes(index)).length,1,context);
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
 ];
 for(const {lines} of revisedTrials){
  assert.ok(lines.length>1);
  for(const line of lines){
   assert.doesNotMatch(line,discouragedLogText);
   assert.doesNotMatch(line,/[０-９Ａ-Ｚａ-ｚ]|。{2,}/u);
  }
 }
});
