import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {backtraceOrBallistic} from '../src/workshop-follow-a-smoke-grid-backward-and-compare-a-falling-water-drop.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=backtraceOrBallistic;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0,2]);
 assert.deepEqual(trials.advect.run([trials.advect.answer].flat()).plot.rows.map(r=>r[2]),["時刻は1ずつ進める","右へ0.75進む","前の時刻のどこから来たかを逆にたどる"]);
 assert.deepEqual(trials.choose.run([trials.choose.answer].flat()).plot.rows.map(r=>r[2]),["滴同士や空気との作用は小さい","粒同士や境界の影響を見たい","多くの微粒子と浮力"]);
 assert.deepEqual(trials.hybrid.run([trials.hybrid.answer].flat()).plot.rows.map(r=>r[2]),["何度も補間すると運動がなまりやすい","勢いを残しやすく、ざらつく変化が残る場合もある"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-follow-a-smoke-grid-backward-and-compare-a-falling-water-drop';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-git-simulation')?.available.includes(id)??false;
 assert.equal(visible(["workshop-guide-a-flock-with-three-local-steering-rules"]),false);
 assert.equal(visible(["workshop-move-a-rigid-lantern-and-calculate-its-twist"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(backtraceOrBallistic).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-follow-a-smoke-grid-backward-and-compare-a-falling-water-drop";
 const trials=[[[["run"],"そこにあった霧の濃さ 0.8"],[["wind:small","run"],"そこにあった霧の濃さ 0.5"],[["wind:wide","run"],"そこにあった霧の濃さ 0.4"],[["cell:three","wind:small","run"],"そこにあった霧の濃さ 0.65"]],[[["run"],"二つの水滴の速さ 3、3"],[["take:flip","run"],"二つの水滴の速さ 2、4"],[["change:pull","run"],"二つの水滴の速さ -1、3"],[["take:pic","run"],"二つの水滴の速さ 1、1"]],[[["run"],"一滴の位置と速さ"],[["effect:mist","run"],"場所ごとの濃さと風"],[["effect:water","run"],"水の粒の位置と互いに押し合った動き"]]];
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
