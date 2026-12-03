import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {formalizeReservationTransitions} from '../src/workshop-assemble-a-reservation-specification-from-checkable-state-transitions.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=formalizeReservationTransitions;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[2]),["受付を確認し、残りを1減らす","断り、残りを変えない","同じ確認を返し、もう一度差し引かない"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["一件の受付、同じ受付、残りの意味","識別子、状態の表、正しい動作と禁止、検査","取り消しと払い戻し、誰がいつ決めるか"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-assemble-a-reservation-specification-from-checkable-state-transitions';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-se-requirements')?.available.includes(id)??false;
 assert.equal(visible(["workshop-distinguish-a-ferry-reservation-feature-from-its-quality-targets"]),false);
 assert.equal(visible(["workshop-schedule-early-tests-for-the-riskiest-route-requirements"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(formalizeReservationTransitions).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-assemble-a-reservation-specification-from-checkable-state-transitions";
 const trials=[[[["send","run"],"受け付けた控えが一件"],[["again","run"],"同じ予約の返事を届け直した"],[["other","run"],"満員なので次の便を案内した"]],[[["run"],"同じ人が送り直したか分からない"],[["plan:process","run"],"札の印で、受け付け済みか確かめられる"]]];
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
