import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {traceReservationRequirementChange} from '../src/workshop-trace-a-new-boat-reservation-cap-through-tests-and-saved-records.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=traceReservationRequirementChange;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[2]),["一席まで表示し、その理由を伝える","新規の二席を拒否する条件を確認","新規の条件で正当な過去の予約を壊さない"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["一席を適用する新規の受付と、切替日","読み直し、変更や取り消しの扱いの確認","新規の一席／二席、既存の二席、戻した時の挙動"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-trace-a-new-boat-reservation-cap-through-tests-and-saved-records';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-se-requirements')?.available.includes(id)??false;
 assert.equal(visible(["workshop-assemble-a-reservation-specification-from-checkable-state-transitions"]),false);
 assert.equal(visible(["workshop-assemble-and-use-a-ferry-reservation-mockup-to-confirm-a-requirement"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(traceReservationRequirementChange).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-trace-a-new-boat-reservation-cap-through-tests-and-saved-records";
 const trials=[[[["run"],"新しく2席受け付けた"],[["rule:ledger","run"],"2席の新しい申し込みを断った"],[["ticket:one","run"],"新しく1席受け付けた"],[["ticket:old","run"],"古い控えはそのまま読める"]],[[["run"],"札には2席とあるが申し込みを断られた"],[["plan:both","run"],"2席の札を受け取った"]]];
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
