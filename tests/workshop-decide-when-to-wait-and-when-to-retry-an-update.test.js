import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {optimisticConflictAndProgress} from '../src/workshop-decide-when-to-wait-and-when-to-retry-an-update.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=optimisticConflictAndProgress;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2]);
 assert.deepEqual(trials.few.run([trials.few.answer].flat()).plot.rows.map(r=>r[2]),["鍵を一つずつ譲る","鍵が空くまで他は待つ"]);
 assert.deepEqual(trials.many.run([trials.many.answer].flat()).plot.rows.map(r=>r[2]),["3","2","1","0"]);
 assert.deepEqual(trials.progress.run([trials.progress.answer].flat()).plot.rows.map(r=>r[3]),["不一致","不一致","不一致"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-decide-when-to-wait-and-when-to-retry-an-update';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='communicate-between-workshops-and-devices')?.available.includes(id)??false;
 assert.equal(visible(["workshop-choose-what-to-tell-each-village-when-the-bridge-is-cut"]),false);
 assert.equal(visible(["workshop-compare-confirmations-when-replies-may-disagree"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(optimisticConflictAndProgress).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-decide-when-to-wait-and-when-to-retry-an-update";
 const trials=[[[["versions","advance","run"],"四人とも済み、書き直しは0回"],[["lock","advance","run"],"済んだのは一人。鍵待ちは3人"]],[[["versions","advance","advance","advance","advance","run"],"四人とも済み、書き直しは6回"],[["lock","advance","advance","advance","advance","run"],"四人とも済み。鍵を待った延べ回数は6回"]],[[["read","b","apply","run"],"甲の控えは古くなり、書き直す"],[["read","b","apply","read","b","apply","run"],"甲は3回書き直した"],[["read","apply","run"],"甲が札の書き替えを終えた"]]];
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
