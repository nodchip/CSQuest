import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {workAndStakeConsensus} from '../src/workshop-compare-two-ways-the-council-accepts-a-ledger.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workAndStakeConsensus;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2]);
 assert.deepEqual(trials.work.run([trials.work.answer].flat()).plot.rows.map(r=>r[2]),["13","14"]);
 assert.deepEqual(trials.stake.run([trials.stake.answer].flat()).plot.rows.map(r=>r[1]),["12","9","全体の3分の2以上"]);
 assert.deepEqual(trials.compare.run([trials.compare.answer].flat()).plot.rows.map(r=>r[1]),["仕事量、分岐と再編成、参加者が使う計算","承認の条件、預けた資源、参加と違反の扱い","記録の正しさと、何を確定したとみなすか"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-compare-two-ways-the-council-accepts-a-ledger';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='represent-and-work-with-the-workshops-records')?.available.includes(id)??false;
 assert.equal(visible(["workshop-review-seven-specialized-ways-to-solve-archive-tasks"]),false);
 assert.equal(visible(["workshop-follow-the-archive-mark-through-a-hash-block"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(workAndStakeConsensus).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-compare-two-ways-the-council-accepts-a-ledger";
 const trials=[[[["left","run"],"左の帳面 仕事13"],[["right","rejected","select","run"],"選ばれた帳面 右"]],[[["east","stale","run"],"今回の承認 5 / 12"],[["west","run"],"今回の承認 9 / 12"]],[[["work","measure","run"],"仕事の跡 14"],[["stake","measure","run"],"今回の承認 9 / 12"]]];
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
