import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {joinLightPairs} from '../src/workshop-join-the-light-pairs-between-three-towers.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=joinLightPairs;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,1]);
 assert.deepEqual(trials.pair.run([trials.pair.answer].flat()).plot.rows.map(r=>r[2]),["受取報告を待つ","二つをまとめてベル測定","古典の報告に合わせて状態を確かめる"]);
 assert.deepEqual(trials.tell.run([trials.tell.answer].flat()).plot.rows.map(r=>r[2]),["なし","X","Z","X、次にZ"]);
 assert.deepEqual(trials.loss.run([trials.loss.answer].flat()).plot.rows.map(r=>r[2]),["成功の通知を待つ","対の片方が使える時間","測定が成功した時だけ古典の通知","この例では同じ条件で独立に試行"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-join-the-light-pairs-between-three-towers';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='follow-the-workshops-quantum-experiments')?.available.includes(id)??false;
 assert.equal(visible(["workshop-read-the-two-checks-before-correcting-the-light"]),false);
 assert.equal(visible(["workshop-choose-the-new-seal-for-each-message"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(joinLightPairs).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-join-the-light-pairs-between-three-towers";
 const trials=[[[["run"],"中央にそろった光 2"],[["link:west","run"],"もう片方を待つ"],[["link:east","run"],"中央にそろった光 1"]],[[["run"],"二つの塔の光 そろった"],[["symbol:s1","run"],"まっすぐに見ると同じ印 0%"],[["gate:x","run"],"二つの塔の光 そろった"],[["symbol:s2","gate:z","run"],"二つの塔の光 そろった"],[["symbol:s3","gate:both","run"],"二つの塔の光 そろった"]],[[["run"],"一回で両端がそろう割合 30%"],[["attempt:3","run"],"一度はそろう割合 65.7%"],[["hold:short","run"],"一度はそろう割合 0%"]]];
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
