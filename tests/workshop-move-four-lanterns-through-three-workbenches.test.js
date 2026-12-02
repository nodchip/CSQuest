import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {pipelineAndNestedWork} from '../src/workshop-move-four-lanterns-through-three-workbenches.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=pipelineAndNestedWork;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1,2]);
 assert.deepEqual(trials.pipeline.run([trials.pipeline.answer].flat()).plot.rows.map(r=>r[2]),["切ったものを次の台へ渡す","空きができるたびに受け取る","磨き済みの部品を受け取る"]);
 assert.deepEqual(trials.time.run([trials.time.answer].flat()).plot.rows.map(r=>r[2]),["24","15","次の組との間隔に影響"]);
 assert.deepEqual(trials.nested.run([trials.nested.answer].flat()).plot.rows.map(r=>r[1]),["段取りを決め、必要な結果を集める","同じ作業枠で親の仕事ばかりが待っていないか","列に置ける容量と、最も遅い工程"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-move-four-lanterns-through-three-workbenches';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='coordinate-the-workshops-parallel-activities')?.available.includes(id)??false;
 assert.equal(visible(["workshop-agree-on-a-clock-reading-and-check-the-delays"]),false);
 assert.equal(visible(["workshop-stop-the-other-searches-after-finding-the-right-part"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(pipelineAndNestedWork).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-move-four-lanterns-through-three-workbenches";
 const trials=[[[["step","step","run"],"切る台 1番"],[["step","run"],"切る台 2番"]],[[["single","finish","run"],"完了時刻 6、12、18、24"],[["overlap","finish","run"],"完了時刻 6、9、12、15"]],[[["parent","parent","helper","run"],"手伝う係の席がない"],[["reset","parent","helper","run"],"手伝いが終わり"]]];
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
