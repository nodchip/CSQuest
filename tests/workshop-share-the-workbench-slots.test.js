import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopShareTheWorkbenchSlotsTrials} from '../src/workshop-share-the-workbench-slots.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopShareTheWorkbenchSlotsTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2,1]);
 assert.deepEqual(trials.tools.run([trials.tools.answer].flat()).plot.rows.map(r=>r[1]),["ミューテックス","数を持つセマフォ","条件変数とミューテックス"]);
 assert.deepEqual(trials.slots.run([trials.slots.answer].flat()).plot.rows.map(r=>r[2]),["1","0","0","1","0"]);
 assert.deepEqual(trials.predicate.run([trials.predicate.answer].flat()).plot.rows.map(r=>r[1]),["ない","ない","ある"]);
 assert.deepEqual(trials.build.run([trials.build.answer].flat()).plot.rows.map(r=>r[0]),["枠を借りる","残りがある","枠を返す"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-share-the-workbench-slots';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='work-together-without-losing-count')?.available.includes(id)??false;
 assert.equal(visible(["workshop-wait-for-the-apprentice-to-finish"]),false);
 assert.equal(visible(["workshop-lend-the-tools-in-a-safe-order"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopShareTheWorkbenchSlotsTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-share-the-workbench-slots";
 const trials=[[[["lockA","lockB","run"],"台帳の鍵 東の係"],[["writeA","lockB","writeB","run"],"記した貸出し 2件"]],[[["A","B","C","run"],"西の係 順番待ち"],[["returnA","C","run"],"西の係 使用中"]],[[["waitA","waitB","put","wakeA","takeA","wakeB","checkB","run"],"西の係 また棚を待つ"],[["put","wakeB","checkB","takeB","run"],"受け取った人 2人"]],[[["checkA","checkB","claimA","claimB","run"],"同じ台を借りた人数 2人"],[["guarded","checkA","checkB","claimA","checkB","run"],"西の係 空きを待つ"],[["releaseA","checkB","claimB","run"],"同じ台を借りた人数 1人"]]];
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
