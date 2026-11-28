import test from 'node:test';
import assert from 'node:assert/strict';
import {bindBudArmature} from '../src/workshop-build-bind-and-export-a-small-leaf-spirit-rig.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=bindBudArmature;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0,2]);
 assert.deepEqual(trials.rig.run([trials.rig.answer].flat()).plot.rows.map(r=>r[2]),["静止時の形を作る","胴の姿勢が葉の土台にも伝わる","どの骨が面の位置に影響するか決める"]);
 assert.deepEqual(trials.captureWeights.run([trials.captureWeights.answer].flat()).plot.rows.map(r=>r[2]),["重みの候補は0〜1","二つの重みを足すと1","一致する組を選ぶ"]);
 assert.deepEqual(trials.roundTrip.run([trials.roundTrip.answer].flat()).plot.rows.map(r=>r[2]),["静止姿勢とキーを用意","座標だけでなく重みもある","根元は最初から最後まで横に約2.13移動"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-build-bind-and-export-a-small-leaf-spirit-rig';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-git-animation')?.available.includes(id)??false;
 assert.equal(visible(["workshop-place-in-between-frames-along-a-smooth-motion-curve"]),false);
 assert.equal(visible(["workshop-position-a-lantern-arm-by-solving-its-two-hinge-angles"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(bindBudArmature).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
