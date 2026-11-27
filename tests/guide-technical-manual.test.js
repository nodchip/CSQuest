import test from 'node:test';
import assert from 'node:assert/strict';
import {guideManualExamples,guideManualTrials} from '../src/guide-technical-manual.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {lateRegionQuestGroups} from '../src/late-region-quest-groups.js';

test('版の表と操作例を灯具の実際の結果と照合する',()=>{
 assert.deepEqual(guideManualTrials.compare.run([1]).plot.rows,[['版 1','火を入れる','光量を設定','1〜3'],['版 2','灯を起こす','明るさを設定','1〜5']]);
 const examples=guideManualExamples();
 assert.deepEqual(examples.map(([name,state])=>[name,state.on,state.brightness]),[['5 を設定',true,5],['6 を設定',true,3],['起動前に 3 を設定',false,0]]);
 assert.match(examples[1][1].last,/最大値は 5/);
 assert.equal(guideManualTrials.compare.run([0]).ok,false);
 assert.equal(guideManualTrials.invalid.run([1]).ok,false);
});

test('引き継ぎの次に開き、六場面の資料の選び方と判定を照合する',()=>{
 const id='guide-technical-manual';
 const visible=done=>lateRegionQuestGroups('guide',done,false).find(group=>group.id==='local-18').available.includes(id);
 assert.equal(visible([]),false);
 assert.equal(visible(['guide-relay-team']),true);
 assert.equal(newEntrances[id].scenarios.length,6);
 Object.values(guideManualTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],[0,1,2,3],[0,3,2,1],[3,5,4,2,0],[3,5,1,2,0]])assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice));
 });
});
