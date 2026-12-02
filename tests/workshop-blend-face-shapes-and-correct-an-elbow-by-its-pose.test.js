import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {correctiveShapes} from '../src/workshop-blend-face-shapes-and-correct-an-elbow-by-its-pose.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=correctiveShapes;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1]);
 assert.deepEqual(trials.blend.run([trials.blend.answer].flat()).plot.rows.map(r=>r[2]),["0.5","0.25","差分を足す前の座標"]);
 assert.deepEqual(trials.poseCorrect.run([trials.poseCorrect.answer].flat()).plot.rows.map(r=>r[2]),["伸ばした姿勢","大きく曲げた姿勢","この例では二姿勢を線形に補間"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-blend-face-shapes-and-correct-an-elbow-by-its-pose';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-git-animation')?.available.includes(id)??false;
 assert.equal(visible(["workshop-build-bind-and-export-a-small-leaf-spirit-rig"]),false);
 assert.equal(visible(["workshop-keep-a-sleeve-round-while-two-joints-twist"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(correctiveShapes).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-blend-face-shapes-and-correct-an-elbow-by-its-pose";
 const trials=[[[["smile","apply","run"],"頬の印 1.2"],[["open","apply","run"],"頬の印 1.25"],[["relax","apply","run"],"頬の印 1.05"]],[[["apply","run"],"へこみ 0.2"],[["follow","apply","run"],"へこみ 0"],[["straight","fixed","apply","run"],"出っ張り 0.4"],[["follow","apply","run"],"へこみも出っ張りもない"],[["bent","apply","run"],"押し戻した量 0.4"]]];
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
