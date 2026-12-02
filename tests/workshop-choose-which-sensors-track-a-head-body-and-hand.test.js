import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {viewerTrackingFallbacks} from '../src/workshop-choose-which-sensors-track-a-head-body-and-hand.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=viewerTrackingFallbacks;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0]);
 assert.deepEqual(trials.axes.run([trials.axes.answer].flat()).plot.rows.map(r=>r[2]),["次の画面を現在の姿勢に合わせる","頭の動きだけでは立つか座るかを決められない","コントローラーと素手の推定は用途が違う"]);
 assert.deepEqual(trials.tradeoffs.run([trials.tradeoffs.answer].flat()).plot.rows.map(r=>r[2]),["壁に特徴が少ない、部屋が暗い","別の人や道具が装置との間に入る"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-choose-which-sensors-track-a-head-body-and-hand';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-git-immersion')?.available.includes(id)??false;
 assert.equal(visible(["workshop-watch-an-all-around-recording-and-compare-moving-in-a-modeled-room"]),false);
 assert.equal(visible(["workshop-draw-a-left-and-right-view-and-check-the-depth-of-two-lights"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(viewerTrackingFallbacks).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-choose-which-sensors-track-a-head-body-and-hand";
 const trials=[[[["walk","run"],"頭の位置 見えない"],[["head","walk","run"],"頭の位置 前へ進んだ"],[["body","hand","walk","run"],"指 握った"]],[[["dim","watch","run"],"位置 部屋の目印が見えない"],[["outer","watch","run"],"位置 見張り台から見える"],[["screen","watch","run"],"位置 幕に隠れて見えない"],[["backup","watch","run"],"頭の向き 短い間だけ補った"]]];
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
