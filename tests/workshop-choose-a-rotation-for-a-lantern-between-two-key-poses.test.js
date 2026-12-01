import test from 'node:test';
import assert from 'node:assert/strict';
import {lanternRotationRepresentations} from '../src/workshop-choose-a-rotation-for-a-lantern-between-two-key-poses.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=lanternRotationRepresentations;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0]);
 assert.deepEqual(trials.axes.run([trials.axes.answer].flat()).plot.rows.map(r=>r[2]),["軸の順序を決める。一部の姿勢で二つの回転軸が重なる","列に置く矢印を、互いに直角で長さ１に保つ。点を移す座標は直接掛け算して求める","q と −q は同じ回転"]);
 assert.deepEqual(trials.shortArc.run([trials.shortArc.answer].flat()).plot.rows.map(r=>r[2]),["正向き","最短の回転を希望"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-choose-a-rotation-for-a-lantern-between-two-key-poses';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-git-animation')?.available.includes(id)??false;
 assert.equal(visible(["workshop-choose-how-to-make-a-stage-picture-a-moving-sign-and-a-puppet-film"]),false);
 assert.equal(visible(["workshop-synchronize-two-views-and-reconstruct-a-spirit-marker"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(lanternRotationRepresentations).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
