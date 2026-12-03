import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {stagedMigrationOfAReservationDefault} from '../src/workshop-migrate-an-api-default-in-small-steps-while-old-and-new-entry-points-coexist.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=stagedMigrationOfAReservationDefault;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[2]),["用意し、人数を明記する使い方を試す","一人分、明示ならその数を選べる","互換が必要な場合は継続や期限を見直す"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["旧・新の両方で同じ意味","旧では二人、新では一人と説明・試験","古い記録、期限、残る利用を調べる"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-migrate-an-api-default-in-small-steps-while-old-and-new-entry-points-coexist';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-se-refactoring')?.available.includes(id)??false;
 assert.equal(visible(["workshop-decide-when-repeated-change-costs-justify-a-small-refactor"]),false);
 assert.equal(visible(["workshop-choose-semantic-versions-and-integrate-small-changes-on-the-trunk"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(stagedMigrationOfAReservationDefault).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-migrate-an-api-default-in-small-steps-while-old-and-new-entry-points-coexist";
 const trials=[[[["run"],"札へ押した印の人数 2人"],[["desk:next","run"],"札へ押した印の人数 1人"],[["request:three","run"],"札へ押した印の人数 3人"],[["desk:old","run"],"札へ押した印の人数 3人"]],[[["run"],"空欄なら二人"],[["phase:both","run"],"空欄の人数の違い"],[["phase:finish","run"],"閉めた後に困った時の戻し方"]]];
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
