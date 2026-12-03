import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopDifferentLocksForDifferentDoorsTrials} from '../src/workshop-different-locks-for-different-doors.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopDifferentLocksForDifferentDoorsTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,2,0,1]);
 assert.deepEqual(trials.access.run([trials.access.answer].flat()).plot.rows.map(r=>r[1]),["許可","拒否","拒否","拒否"]);
 assert.deepEqual(trials.access.run([trials.access.answer].flat()).plot.rows.map(r=>r[2]),["許可","許可","拒否","拒否"]);
 assert.deepEqual(trials.access.run([trials.access.answer].flat()).plot.rows.map(r=>r[3]),["許可","許可","許可","拒否"]);
 assert.deepEqual(trials.layers.run([trials.layers.answer].flat()).plot.rows.map(r=>r[1]),["この道は残る","この道は残る","防ぐ"]);
 assert.deepEqual(trials.layers.run([trials.layers.answer].flat()).plot.rows.map(r=>r[2]),["防ぐ","防ぐ","防ぐ"]);
 assert.deepEqual(trials.boundary.run([trials.boundary.answer].flat()).plot.rows.map(r=>r[2]),["許可して読取りを記録","拒否して拒否の記録を残す","拒否して確認を求める","明示した許可がないので拒否"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-different-locks-for-different-doors';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='protect-the-workshop-records')?.available.includes(id)??false;
 assert.equal(visible(["workshop-three-ways-a-service-can-fail"]),false);
 assert.equal(visible(["workshop-seal-the-message-and-check-its-source"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopDifferentLocksForDifferentDoorsTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-different-locks-for-different-doors";
 const trials=[[[["run"],"その頼みを受け付けるか 受け付ける"],[["ask:ledger","run"],"その役では受け付けない"],[["who:clerk","ask:change","run"],"受け付けるか 受け付ける"],[["ask:write","run"],"その役では受け付けない"],[["who:keeper","run"],"受け付けるか 受け付ける"]],[[["run"],"今の守りで止めた"],[["case:boot","run"],"受付の確認とは別の守りが必要"],[["case:disk","run"],"受付の確認とは別の守りが必要"],[["case:boot","defense:all","run"],"今の守りで止めた"],[["case:disk","run"],"今の守りで止めた"]],[[["run"],"どの役が来たか"],[["entries:action","run"],"どの役が何を頼んだか"],[["entries:decision","run"],"どの役の頼みを断ったかまで分かる"]],[[["run"],"その場で通った"],[["rule:pause","run"],"許可が分かるまで止まった"]]];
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
