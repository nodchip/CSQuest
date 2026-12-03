import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopKeepASpareLedgerTrials} from '../src/workshop-keep-a-spare-ledger.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopKeepASpareLedgerTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2,1]);
 assert.deepEqual(trials.mirroring.run([trials.mirroring.answer].flat()).plot.rows.map(r=>r[1]),["読めない","0"]);
 assert.deepEqual(trials.mirroring.run([trials.mirroring.answer].flat()).plot.rows.map(r=>r[2]),["4","0"]);
 assert.deepEqual(trials.mirroring.run([trials.mirroring.answer].flat()).plot.rows.map(r=>r[4]),["4","4"]);
 assert.deepEqual(trials.version.run([trials.version.answer].flat()).plot.rows.map(r=>r[1]),["4","8","0","4"]);
 assert.deepEqual(trials.pending.run([trials.pending.answer].flat()).plot.rows.map(r=>r[2]),["4","4","4","3"]);
 assert.deepEqual(trials.domains.run([trials.domains.answer].flat()).plot.rows.map(r=>r[2]),["99%","90%"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-keep-a-spare-ledger';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='keep-the-workshop-running')?.available.includes(id)??false;
 assert.equal(visible(["workshop-send-the-same-request-once-more"]),false);
 assert.equal(visible(["workshop-repair-the-altered-mark"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopKeepASpareLedgerTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-keep-a-spare-ledger";
 const trials=[[[["event","inspect","promote","run"],"本倉庫 4"],[["mistake","event","inspect","restore","run"],"封じた控え 4"]],[[["backup","run"],"本倉庫 4"],[["record","record","run"],"本倉庫 8"]],[[["write","readReplica","run"],"分館 4"],[["heal","deliver","readReplica","promote","seal","promote","run"],"分館が新しい本館になった"]],[[["run"],"どちらかを使える見込み 90%"],[["source:separate","run"],"どちらかを使える見込み 99%"]]];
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
