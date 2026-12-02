import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {searchTreeBranchesAndDeletion} from '../src/workshop-choose-the-branch-and-replace-a-tree-root.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=searchTreeBranchesAndDeletion;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2]);
 assert.deepEqual(trials.binary.run([trials.binary.answer].flat()).plot.rows.map(r=>r[2]),["30より大きい","その部分木で40より大きい","40では左"]);
 assert.deepEqual(trials.delete.run([trials.delete.answer].flat()).plot.rows.map(r=>r[1]),["40の左。右の部分木の最小","右の部分木の根","40の右"]);
 assert.deepEqual(trials.multi.run([trials.multi.answer].flat()).plot.rows.map(r=>r[1]),["最初","真ん中","最後"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-choose-the-branch-and-replace-a-tree-root';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='represent-and-work-with-the-workshops-records')?.available.includes(id)??false;
 assert.equal(visible(["workshop-keep-finding-keys-after-two-records-choose-the-same-slot"]),false);
 assert.equal(visible(["workshop-read-the-same-routes-from-a-list-and-a-grid"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(searchTreeBranchesAndDeletion).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-choose-the-branch-and-replace-a-tree-root";
 const trials=[[[["left","inspect","run"],"今の枝 35はここにない"],[["reset","right","left","inspect","run"],"今の枝 35を見つけた"]],[[["large","run"],"札の並び 小さい札が右に残った"],[["small","run"],"左から読んだ札 10、35、40、50"]],[[["last","run"],"その枝 33を見つけられない"],[["middle","run"],"その枝 33を見つけた"]]];
 for(const [stage,comparisons] of trials.entries()){
  const actions=[];
  assert.equal(replayWorkshopExperiment(id,stage,actions).done,false);
  for(const [i,[trial,expected]] of comparisons.entries()){
   actions.push(...trial);
   const view=replayWorkshopExperiment(id,stage,actions);
   assert.ok(view.observations.at(-1).includes(expected),view.observations.at(-1));
   assert.equal(view.done,i===comparisons.length-1);
  }
 }
});
