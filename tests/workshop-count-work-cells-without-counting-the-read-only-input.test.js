import test from 'node:test';
import assert from 'node:assert/strict';
import {workTapeSpaceCases} from '../src/workshop-count-work-cells-without-counting-the-read-only-input.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workTapeSpaceCases;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1,0]);
 assert.deepEqual(trials.shared.run([trials.shared.answer].flat()).plot.rows.map(r=>r[3]),[6,5,8]);
 assert.deepEqual(trials.branches.run([trials.branches.answer].flat()).plot.rows.map(r=>r[2]),[3,2]);
 assert.deepEqual(trials.records.run([trials.records.answer].flat()).plot.rows.map(r=>r[1]),["固定の機械では有限の定数","入力長 n による","使える s 個による","各マスの記号の候補数を s 回掛ける"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-count-work-cells-without-counting-the-read-only-input';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='compare-the-cost-of-solving-the-problem')?.available.includes(id)??false;
 assert.equal(visible(["workshop-count-transitions-per-path-before-counting-all-paths"]),false);
 assert.equal(visible(["workshop-encode-an-accepting-machine-record-as-conditions"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(workTapeSpaceCases).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
