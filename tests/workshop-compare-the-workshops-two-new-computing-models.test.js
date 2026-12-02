import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {newComputingModels} from '../src/workshop-compare-the-workshops-two-new-computing-models.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=newComputingModels;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1,2]);
 assert.deepEqual(trials.routes.run([trials.routes.answer].flat()).plot.rows.map(r=>r[3]),["はい","いいえ","Cなし","Bなし"]);
 assert.deepEqual(trials.interference.run([trials.interference.answer].flat()).plot.rows.map(r=>r[2]),["0","1/2","0"]);
 assert.deepEqual(trials.limits.run([trials.limits.answer].flat()).plot.rows.map(r=>r[2]),["候補が増えると、扱う物と分ける手間が増える","操作や測定で生じる誤り、結果の読出し"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-compare-the-workshops-two-new-computing-models';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='split-and-coordinate-work-in-the-workshop')?.available.includes(id)??false;
 assert.equal(visible(["workshop-let-many-calculators-filter-and-sum-the-tags"]),false);
 assert.equal(visible(["workshop-give-each-tally-keeper-a-mailbox"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(newComputingModels).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-compare-the-workshops-two-new-computing-models";
 const trials=[[[["all","run"],"甲、乙の2枚"],[["ordered","run"],"甲の1枚"]],[[["turn","run"],"出口1は50%"],[["turn","run"],"出口1は0%"],[["reset","turn","peek","turn","run"],"途中で覗いた試しでは出口1は50%"]],[[["extend","run"],"道順は6通りから24通り"],[["ray","ray","run"],"覗く回数は2回、出口を読めるのは1回に一つ"]]];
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
