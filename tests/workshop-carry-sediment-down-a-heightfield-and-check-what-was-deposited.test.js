import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {rainSedimentConservation} from '../src/workshop-carry-sediment-down-a-heightfield-and-check-what-was-deposited.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=rainSedimentConservation;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1]);
 assert.deepEqual(trials.carry.run([trials.carry.answer].flat()).plot.rows.map(r=>r[2]),["0から増える","減る","減る"]);
 assert.deepEqual(trials.iterate.run([trials.iterate.answer].flat()).plot.rows.map(r=>r[2]),["侵食後の傾きも使う","運べる量と運んでいる量を比較","入ってきた分と外へ出た分も数える"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-carry-sediment-down-a-heightfield-and-check-what-was-deposited';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-git-simulation')?.available.includes(id)??false;
 assert.equal(visible(["workshop-follow-a-smoke-grid-backward-and-compare-a-falling-water-drop"]),false);
 assert.equal(visible(["workshop-move-smoke-through-a-grid-and-correct-the-flow-in-each-cell"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(rainSedimentConservation).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-carry-sediment-down-a-heightfield-and-check-what-was-deposited";
 const trials=[[[["advance","run"],"水が運ぶ砂 0.4"],[["advance","run"],"水が運ぶ砂 0.25"],[["advance","run"],"水が運ぶ砂 0"]],[[["flow","run"],"地面の砂 1.05、0.8、0.65"],[["flow","run"],"地面の砂 0.93、0.85、0.72"],[["reset","open","flow","run"],"箱の外に出た砂 0.25"]]];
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
