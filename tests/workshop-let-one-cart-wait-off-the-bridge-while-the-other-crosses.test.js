import test from 'node:test';
import assert from 'node:assert/strict';
import {twoCartJointPlanCases} from '../src/workshop-let-one-cart-wait-off-the-bridge-while-the-other-crosses.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=twoCartJointPlanCases;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1,0]);
 assert.deepEqual(trials.vertex.run([trials.vertex.answer].flat()).plot.rows.map(r=>r[2]),["中央C","中央C","Cを同じ時刻に使うと衝突"]);
 assert.deepEqual(trials.edge.run([trials.edge.answer].flat()).plot.rows.map(r=>r[2]),["中央C","西W","同じ辺の逆向き移動は禁止"]);
 assert.deepEqual(trials.joint.run([trials.joint.answer].flat()).plot.rows.map(r=>r[2]),["東E","東Eで待つ","中央C","西W","西Wで待つ"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-let-one-cart-wait-off-the-bridge-while-the-other-crosses';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='make-a-plan-and-adjust-it-in-use')?.available.includes(id)??false;
 assert.equal(visible(["workshop-build-the-planning-layers-before-lighting-both-lamps"]),false);
 assert.equal(visible(["workshop-turn-a-delivery-job-into-smaller-conditional-tasks"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(twoCartJointPlanCases).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
