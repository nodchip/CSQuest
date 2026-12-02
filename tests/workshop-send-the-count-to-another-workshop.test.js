import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {remoteTally} from '../src/workshop-send-the-count-to-another-workshop.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=remoteTally;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1,2]);
 assert.deepEqual(trials.message.run([trials.message.answer].flat()).plot.rows.map(r=>r[2]),["依頼を送る","依頼を読んで集計し、結果を返す"]);
 assert.deepEqual(trials.lost.run([trials.lost.answer].flat()).plot.rows.map(r=>r[2]),["返信なし","返信なし"]);
 assert.deepEqual(trials.retry.run([trials.retry.answer].flat()).plot.rows.map(r=>r[2]),["A・7","A・7"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-send-the-count-to-another-workshop';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='split-and-coordinate-work-in-the-workshop')?.available.includes(id)??false;
 assert.equal(visible(["workshop-find-which-worker-and-address-to-use"]),false);
 assert.equal(visible(["workshop-share-four-jobs-between-two-benches"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(remoteTally).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-send-the-count-to-another-workshop";
 const trials=[[[["name","send","run"],"名だけでは数が分からない"],[["value","send","run"],"荷の数7を記した"]],[[["outbound","send","run"],"帳面への記入は0回"],[["inbound","send","run"],"帳面への記入は1回"]],[[["reissue","run"],"帳面への記入は2回"],[["same","run"],"帳面への記入は1回"]]];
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
