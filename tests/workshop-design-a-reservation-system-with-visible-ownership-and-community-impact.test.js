import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {reservationServiceOwnershipAndImpact} from '../src/workshop-design-a-reservation-system-with-visible-ownership-and-community-impact.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=reservationServiceOwnershipAndImpact;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[2]),["同時に二件記録しない","誰が修正でき、変更の記録が残るか","同じ空き状況を誰が確認するか"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[2]),["通信のない場所では使いづらい","予約がいっぱいのときに他の小屋へ行く負担","記録の管理・エラー・不要になった古いデータへの対応"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-design-a-reservation-system-with-visible-ownership-and-community-impact';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-hci-sep')?.available.includes(id)??false;
 assert.equal(visible(["workshop-clarify-a-spoken-route-request-and-allow-a-text-fallback"]),false);
 assert.equal(visible(["workshop-integrate-traveler-feedback-and-testing-into-a-route-project"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(reservationServiceOwnershipAndImpact).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-design-a-reservation-system-with-visible-ownership-and-community-impact";
 const trials=[[[["run"],"通った予約 1"],[["lists:separate","request:two","run"],"同じ席を二人に渡してしまった"],[["lists:shared","run"],"席数を超えずに返事できた"]],[[["run"],"舟の控えに残った"],[["desk:keeper","run"],"舟の台帳と窓口の控えでそろった"],[["desk:help","run"],"何を直し、いつ見直すか分かる"]]];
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
