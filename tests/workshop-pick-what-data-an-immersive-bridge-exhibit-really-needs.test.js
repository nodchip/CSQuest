import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {immersiveBridgeDataChoices} from '../src/workshop-pick-what-data-an-immersive-bridge-exhibit-really-needs.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=immersiveBridgeDataChoices;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[2]),["向きや動きの記録。周囲を見られないときの安全","図面や周囲の映像が必要になる場合","部屋の形や手の位置が必要になる場合"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["使う人以外が写るかを調べる","橋の図と文をカメラなしで見られるようにする","残す目的と期限、停止したら取り込まないことを確認"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-pick-what-data-an-immersive-bridge-exhibit-really-needs';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-hci-sep')?.available.includes(id)??false;
 assert.equal(visible(["workshop-co-design-an-accessible-detour-with-people-using-different-tools"]),false);
 assert.equal(visible(["workshop-track-who-bears-the-material-social-and-privacy-costs-of-route-information"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(immersiveBridgeDataChoices).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-pick-what-data-an-immersive-bridge-exhibit-really-needs";
 const trials=[[[["run"],"必要な動きを受け取れなかった"],[["supply:enough","run"],"頭と手の動き"],[["view:overlay","run"],"机の目印の位置"],[["view:move","run"],"机の目印の位置、手の動き"],[["supply:all","run"],"周りにいる人の姿や声"]],[[["run"],"新しく記録した場面 2"],[["plan:stop","run"],"前の控えを片付けた"],[["plan:paper","run"],"紙に橋の場所が書いてある"]]];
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
