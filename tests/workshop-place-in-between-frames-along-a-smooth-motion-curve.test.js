import test from 'node:test';
import assert from 'node:assert/strict';
import {inBetweenCurveFrames} from '../src/workshop-place-in-between-frames-along-a-smooth-motion-curve.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=inBetweenCurveFrames;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2,1]);
 assert.deepEqual(trials.interpolate.run([trials.interpolate.answer].flat()).plot.rows.map(r=>r[2]),["一定の速さで進む","短い弧を一定の角速度で回る","途中だけ速く移動する"]);
 assert.deepEqual(trials.position.run([trials.position.answer].flat()).plot.rows.map(r=>r[2]),["時刻を0から1にそろえた場合","位置 = 2 × (3t² − 2t³)","同じ時刻で比較する"]);
 assert.deepEqual(trials.script.run([trials.script.answer].flat()).plot.rows.map(r=>r[2]),["端で元の値とつながる","長さ1、隣接区間の境目に飛びがない"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-place-in-between-frames-along-a-smooth-motion-curve';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-git-animation')?.available.includes(id)??false;
 assert.equal(visible(["workshop-synchronize-two-views-and-reconstruct-a-spirit-marker"]),false);
 assert.equal(visible(["workshop-choose-a-rotation-for-a-lantern-between-two-key-poses"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(inBetweenCurveFrames).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
