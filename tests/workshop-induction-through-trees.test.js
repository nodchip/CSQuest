import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopInductionThroughTreesTrials} from '../src/workshop-induction-through-trees.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopInductionThroughTreesTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1,2,0]);
 assert.deepEqual(trials.examples.run([trials.examples.answer].flat()).plot.rows.map(r=>r[1]),["0","5","6"]);
 assert.deepEqual(trials.examples.run([trials.examples.answer].flat()).plot.rows.map(r=>r[2]),["1","2","3"]);
 assert.deepEqual(trials.examples.run([trials.examples.answer].flat()).plot.rows.map(r=>r[3]),["1","7","9"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-induction-through-trees';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='formal-rules')?.available.includes(id)??false;
 assert.equal(visible(["workshop-possible-path-conditions"]),false);
 assert.equal(visible(["workshop-functions-with-free-names"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopInductionThroughTreesTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-induction-through-trees";
 const trials=[[[["run"],"元の数 0、増やした後 1"],[["leaf:four","run"],"元の数 4、増やした後 5"]],[[["run"],"枝の先の枚数 3、合わせた増え方 1"],[["join:both","run"],"枝の先の枚数 3、合わせた増え方 3"]],[[["run"],"元の数 5、増やした後 7"],[["tree:three","run"],"元の数 6、増やした後 9"]],[[["run"],"増えた数 2、先の札の枚数 2"],[["rule:times","run"],"増えた数 4、先の札の枚数 2"]]];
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
