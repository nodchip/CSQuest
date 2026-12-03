import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {functionalFerryPassRequirements} from '../src/workshop-turn-a-ferry-pass-user-story-into-a-verifiable-functional-requirement.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=functionalFerryPassRequirements;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[2]),["誰の目的を満たしたいか","前提と正常の流れ","動作と試験する結果"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["空きがあれば一つ減り、予約を返す","満員なら残席を変えず、次を見せる","記録する係・表示・空きありと満員の検証を要件に結ぶ"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-turn-a-ferry-pass-user-story-into-a-verifiable-functional-requirement';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-se-requirements')?.available.includes(id)??false;
 assert.equal(visible(["workshop-link-a-requirement-a-design-diagram-and-a-test-result"]),false);
 assert.equal(visible(["workshop-inspect-a-running-reservation-and-retest-after-an-ide-refactor"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(functionalFerryPassRequirements).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-turn-a-ferry-pass-user-story-into-a-verifiable-functional-requirement";
 const trials=[[[["seats:zero","run"],"帳面に残る空き -1"],[["rule:limit","run"],"満員。次の便を示した"],[["seats:one","run"],"帳面に残る空き 0"],[["seats:two","run"],"帳面に残る空き 1"]],[[["run"],"札を渡して空きが2から1へ減った"],[["plan:full","run"],"空きは0のままで別の便を示した"],[["plan:both","run"],"空きは0のままで別の便を示した"]]];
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
