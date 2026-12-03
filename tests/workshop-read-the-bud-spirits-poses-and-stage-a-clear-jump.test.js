import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {budMotionPrinciples} from '../src/workshop-read-the-bud-spirits-poses-and-stage-a-clear-jump.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=budMotionPrinciples;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0,2,1]);
 assert.deepEqual(trials.anticipate.run([trials.anticipate.answer].flat()).plot.rows.map(r=>r[2]),["跳ぶ支度","跳び出す勢い","着地の衝撃"]);
 assert.deepEqual(trials.pacing.run([trials.pacing.answer].flat()).plot.rows.map(r=>r[2]),["0から0","0から0.85","0.85から1.22","1.22から0.48","0.48から0"]);
 assert.deepEqual(trials.follow.run([trials.follow.answer].flat()).plot.rows.map(r=>r[2]),["2.421","1.965","2.130"]);
 assert.deepEqual(trials.make.run([trials.make.answer].flat()).plot.rows.map(r=>r[2]),["明るい位置に胴と葉の輪郭を入れる","特徴的な振れでこの精霊だと分かる"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-read-the-bud-spirits-poses-and-stage-a-clear-jump';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-git-animation')?.available.includes(id)??false;
 assert.equal(visible(["workshop-estimate-the-frame-time-and-memory-traffic-of-a-lantern-shader"]),false);
 assert.equal(visible(["workshop-choose-a-still-lantern-display-that-can-be-read-in-light-and-dark"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(budMotionPrinciples).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-read-the-bud-spirits-poses-and-stage-a-clear-jump";
 const trials=[[[["run"],"胴の上下の長さ 1.11"],[["frame:5","run"],"胴の上下の長さ 0.926"],[["frame:9","run"],"胴の根元の高さ 0.85"],[["frame:19","run"],"胴の上下の長さ 0.766"]],[[["run"],"床に沿って動いた距離 -0.15"],[["slice:mid","run"],"床に沿って動いた距離 0.7"],[["slice:last","run"],"床に沿って動いた距離 0.18"]],[[["run"],"葉の先の横位置 2.421"],[["frame:21","run"],"葉の先の横位置 1.965"],[["frame:25","run"],"葉の先の横位置 2.13"]],[[["run"],"胴と葉の輪郭を追える"],[["background:busy","run"],"葉の輪郭に舞台の道具が重なる"],[["background:clear","plan:landing","run"],"先に床の印と合わせた"]]];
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
