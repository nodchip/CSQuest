import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {patternBehindTwoSlits} from '../src/workshop-read-the-pattern-behind-two-narrow-slits.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=patternBehindTwoSlits;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2]);
 assert.deepEqual(trials.screen.run([trials.screen.answer].flat()).plot.rows.map(r=>r[2]),["5%","25%","45%","25%"]);
 assert.deepEqual(trials.spread.run([trials.spread.answer].flat()).plot.rows.map(r=>r[3]),["0.5","0.5","0.5"]);
 assert.deepEqual(trials.evidence.run([trials.evidence.answer].flat()).plot.rows.map(r=>r[2]),["同じ画面の各位置への到着","位置と運動量をそれぞれ測った分布","測定器の誤差と試行のばらつき"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-read-the-pattern-behind-two-narrow-slits';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='follow-the-workshops-quantum-experiments')?.available.includes(id)??false;
 assert.equal(visible(["workshop-add-the-records-without-opening-their-seals"]),false);
 assert.equal(visible(["workshop-send-one-light-mark-through-two-paths"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(patternBehindTwoSlits).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-read-the-pattern-behind-two-narrow-slits";
 const trials=[[[["run"],"割合 5%、25%、45%、25%"],[["count:1000","run"],"割合 5%、25%、45%、25%"],[["mark:marked","run"],"割合 25%、25%、25%、25%"]],[[["run"],"動く勢いの広がり 0.5"],[["shape:narrow","run"],"動く勢いの広がり 1"],[["shape:wide","run"],"動く勢いの広がり 0.25"]],[[["shape:narrow","run"],"幅 0.5"],[["view:p","run"],"幅 1"],[["shape:wide","run"],"幅 0.25"]]];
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
