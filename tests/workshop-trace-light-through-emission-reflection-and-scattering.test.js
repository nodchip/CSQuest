import test from 'node:test';
import assert from 'node:assert/strict';
import {WorkshopRadiometryTransport} from '../src/workshop-trace-light-through-emission-reflection-and-scattering.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=WorkshopRadiometryTransport;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1,0]);
 assert.deepEqual(trials.path.run([trials.path.answer].flat()).plot.rows.map(r=>r[2]),["直接、表面や眼に向かう","一部は別の面や眼へ向かう","元と違う方向にも光が届く"]);
 assert.deepEqual(trials.units.run([trials.units.answer].flat()).plot.rows.map(r=>r[2]),["方向と投影面積あたりの光","面の１平方メートルに入る光","面全体や光源での光の流れ"]);
 assert.deepEqual(trials.estimate.run([trials.estimate.answer].flat()).plot.rows.map(r=>r[2]),["方向の範囲にわたり一定","立体角","面に向けた光の割合","面全体の量にする"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-trace-light-through-emission-reflection-and-scattering';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-git-rendering')?.available.includes(id)??false;
 assert.equal(visible(["workshop-rotate-and-translate-shapes-in-two-and-three-coordinate-dimensions"]),false);
 assert.equal(visible(["workshop-pass-parent-motion-to-a-lamp-and-clip-lines-to-the-window"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(WorkshopRadiometryTransport).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
