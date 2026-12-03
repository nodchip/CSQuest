import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {turnGlassMeasureQubit} from '../src/workshop-turn-the-glass-to-measure-a-qubit.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=turnGlassMeasureQubit;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[2,0,1]);
 assert.deepEqual(trials.prepare.run([trials.prepare.answer].flat()).plot.rows.map(r=>r[3]),["100%／0%","75%／25%","75%／25%"]);
 assert.deepEqual(trials.choose.run([trials.choose.answer].flat()).plot.rows.map(r=>r[2]),["50%／50%","約93.3%／約6.7%"]);
 assert.deepEqual(trials.measure.run([trials.measure.answer].flat()).plot.rows.map(r=>r[2]),["100%／0%","50%／50%","100%／0%","50%／50%"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-turn-the-glass-to-measure-a-qubit';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='follow-the-workshops-quantum-experiments')?.available.includes(id)??false;
 assert.equal(visible(["workshop-send-one-light-mark-through-two-paths"]),false);
 assert.equal(visible(["workshop-read-the-pattern-behind-two-narrow-slits"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(turnGlassMeasureQubit).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-turn-the-glass-to-measure-a-qubit";
 const trials=[[[["run"],"横に出る割合 100%"],[["light:a","run"],"横に出る割合 75%"],[["light:b","run"],"縦に出る割合 25%"]],[[["run"],"一つ目に出る割合 75%"],[["basis:diagonal","run"],"一つ目に出る割合 50%"],[["light:b","run"],"一つ目に出る割合 93.3%"],[["basis:straight","run"],"一つ目に出る割合 75%"]],[[["run"],"一つ目に出る割合 100%"],[["basis:diagonal","run"],"一つ目に出る割合 50%"],[["light:r","basis:straight","run"],"一つ目に出る割合 50%"],[["basis:circle","run"],"一つ目に出る割合 100%"]]];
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
