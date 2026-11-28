import test from 'node:test';
import assert from 'node:assert/strict';
import {MosaicDenoisingModels} from '../src/workshop-compare-generated-repairs-with-the-details-that-survived.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=MosaicDenoisingModels;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2,1]);
 assert.deepEqual(trials.learn.run([trials.learn.answer].flat()).plot.rows.map(r=>r[2]),["加えた乱れ、または戻し方を推定する","乱れの大きさに応じた推定","小さな推定を繰り返して像を作る"]);
 assert.deepEqual(trials.ambiguous.run([trials.ambiguous.answer].flat()).plot.rows.map(r=>r[2]),["(9, 4)","(9, 4)"]);
 assert.deepEqual(trials.mark.run([trials.mark.answer].flat()).plot.rows.map(r=>r[2]),["残っていた縁","補った部分と参照した資料"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-compare-generated-repairs-with-the-details-that-survived';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-ai-vision')?.available.includes(id)??false;
 assert.equal(visible(["workshop-join-segments-into-a-shape-and-tell-a-ring-from-a-tile"]),false);
 assert.equal(visible(["workshop-track-a-cart-in-two-frames-and-remove-background-motion"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(MosaicDenoisingModels).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
