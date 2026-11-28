import test from 'node:test';
import assert from 'node:assert/strict';
import {machineTimeLanguageCases} from '../src/workshop-count-transitions-per-path-before-counting-all-paths.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=machineTimeLanguageCases;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0,2]);
 assert.deepEqual(trials.parity.run([trials.parity.answer].flat()).plot.rows.map(r=>r[2]),["受理","拒否"]);
 assert.deepEqual(trials.branches.run([trials.branches.answer].flat()).plot.rows.map(r=>r[1]),["000… から全候補の検査を通して数える","枝ごとに選んだビット数と候補検査を数える","受理する枝が一つでもあれば受理"]);
 assert.deepEqual(trials.timeFamilies.run([trials.timeFamilies.answer].flat()).plot.rows.map(r=>r[1]),["決定性で多項式時間","非決定性で各枝が多項式時間","NPに属し、すべてのNP問題が多項式時間で帰着できる","決定性で 2 の多項式乗で抑えられる時間"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-count-transitions-per-path-before-counting-all-paths';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='compare-the-cost-of-solving-the-problem')?.available.includes(id)??false;
 assert.equal(visible(["workshop-count-work-at-each-level-of-the-packing-tree"]),false);
 assert.equal(visible(["workshop-save-effort-for-the-next-larger-packing-crate"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(machineTimeLanguageCases).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
