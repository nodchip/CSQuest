import test from 'node:test';
import assert from 'node:assert/strict';
import {selectFabricationMethod} from '../src/workshop-choose-which-shapes-to-build-by-layering-cutting-or-forming.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=selectFabricationMethod;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1,0]);
 assert.deepEqual(trials.additive.run([trials.additive.answer].flat()).plot.rows.map(r=>r[2]),["通路に残った補助材を外せるか","層の向きで強さと仕上がりが変わる"]);
 assert.deepEqual(trials.cut.run([trials.cut.answer].flat()).plot.rows.map(r=>r[2]),["仕上げの精度と固定","工具の先が壁を越えない","削りくずと加工の時間"]);
 assert.deepEqual(trials.forming.run([trials.forming.answer].flat()).plot.rows.map(r=>r[2]),["板が型に合い、固まってから外せる","取り外しと板が伸びる箇所の厚さ"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-choose-which-shapes-to-build-by-layering-cutting-or-forming';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-git-physical')?.available.includes(id)??false;
 assert.equal(visible(["workshop-rotate-and-place-an-instance-without-copying-its-cad-shape"]),false);
 assert.equal(visible(["workshop-plan-a-token-tray-prototype-and-reconcile-its-cost-and-time"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(selectFabricationMethod).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
