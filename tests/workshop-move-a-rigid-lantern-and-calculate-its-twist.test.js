import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {rigidLanternImpulse} from '../src/workshop-move-a-rigid-lantern-and-calculate-its-twist.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=rigidLanternImpulse;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1]);
 assert.deepEqual(trials.center.run([trials.center.answer].flat()).plot.rows.map(r=>r[2]),["右へ2 N s、重心からの位置(0,0)"]);
 assert.deepEqual(trials.offset.run([trials.offset.answer].flat()).plot.rows.map(r=>r[2]),["x×力積のy成分−y×力積のx成分","慣性モーメント3 kg m²"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-move-a-rigid-lantern-and-calculate-its-twist';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-git-simulation')?.available.includes(id)??false;
 assert.equal(visible(["workshop-balance-spring-forces-and-restore-the-distance-between-cloth-pins"]),false);
 assert.equal(visible(["workshop-guide-a-flock-with-three-local-steering-rules"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(rigidLanternImpulse).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-move-a-rigid-lantern-and-calculate-its-twist";
 const trials=[[[["push","run"],"進む速さ 右へ1"],[["strong","push","run"],"進む速さ 右へ2"],[["left","push","run"],"進む速さ 左へ2"]],[[["push","run"],"回る速さ 時計回り 2/3"],[["below","push","run"],"回る速さ 反時計回り 2/3"],[["middle","push","run"],"回る速さ 回らない"]]];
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
