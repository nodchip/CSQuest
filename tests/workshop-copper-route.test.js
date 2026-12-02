import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopCopperRouteTrials} from '../src/workshop-copper-route.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopCopperRouteTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2,1]);
 assert.deepEqual(trials.arithmetic.run([1]).plot.rows.map(r=>r[1]),['2 + 3','5','橋を事実として追加']);
 assert.match(trials.bindings.run([0]).plot.rows[1][2],/route\(bridge, gate/);
 assert.deepEqual(trials.solve.run([2]).plot.rows.map(r=>r.slice(1)),[['橋','2 + 3','5'],['森','4 + 2','6']]);
 assert.deepEqual(trials.constrained.run([1]).plot.rows.map(r=>r[2]),['0','1','1']);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-copper-route';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='logic-rules')?.available.includes(id)??false;
 assert.equal(visible(["workshop-spirits-and-properties"]),false);
 assert.equal(visible(["workshop-two-step-clauses"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopCopperRouteTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-copper-route";
 const trials=[[[["copy","run"],"案内札に書かれた内容 2 + 3"],[["sum","run"],"案内札に書かれた内容 5"],[["mark","run"],"橋の点検の記録 あり"]],[[["bridge","carry","run"],"次の区間 橋 → 門"],[["forest","carry","run"],"次の区間 森 → 門"]],[[["next","run"],"2 + 3 = 5"],[["next","run"],"4 + 2 = 6"],[["next","run"],"残りの道 すべて調べた"]],[[["four","run"],"通行料が一致する道 なし"],[["five","run"],"水車 → 橋 → 門"],[["six","run"],"水車 → 森 → 門"]]];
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
