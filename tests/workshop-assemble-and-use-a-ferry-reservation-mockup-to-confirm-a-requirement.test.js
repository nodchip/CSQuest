import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {prototypeFerrySeatsForRequirements} from '../src/workshop-assemble-and-use-a-ferry-reservation-mockup-to-confirm-a-requirement.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=prototypeFerrySeatsForRequirements;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[2]),["空きがあれば受付が確定","残りを変えず代わりの便が分かる","相談してから戻れる"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["予約すると確認が出た","そのあと行く場所が分からない","別の便も満員なら、終える・後で調べることができる"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-assemble-and-use-a-ferry-reservation-mockup-to-confirm-a-requirement';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-se-requirements')?.available.includes(id)??false;
 assert.equal(visible(["workshop-schedule-early-tests-for-the-riskiest-route-requirements"]),false);
 assert.equal(visible(["workshop-assemble-a-reservation-specification-from-checkable-state-transitions"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(prototypeFerrySeatsForRequirements).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-assemble-and-use-a-ferry-reservation-mockup-to-confirm-a-requirement";
 const trials=[[[["run"],"予約の札を一枚受け取った"],[["boat:full","run"],"満員だと分かったが次が見えない"],[["page:next","run"],"次の便の空きを確かめられた"],[["boat:none","run"],"どこで調べ直せるか分からない"],[["page:leave","run"],"後から調べ直せると分かって帰れた"]],[[["run"],"空きがある時に予約できることだけ試した"],[["plan:all","run"],"満員でもどこに戻るかまで試した"]]];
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
