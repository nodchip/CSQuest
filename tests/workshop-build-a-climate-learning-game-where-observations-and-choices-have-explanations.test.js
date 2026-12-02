import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {designClimateSciencePlay} from '../src/workshop-build-a-climate-learning-game-where-observations-and-choices-have-explanations.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=designClimateSciencePlay;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["天気や短い揺れ","温度の長い動き。同じ場所・条件や観測法を確認する","入るエネルギーと宇宙へ出るエネルギー。温室効果ガスの量を変えたときの反応"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["同じ温度で出ていくエネルギーが減ると、最初の収支はどうなるか","入る量を変えず、出る量の違いで収支と長い平均の傾向を比べる","短い寒い年が起きても、温室効果ガスと長期の温暖化の説明と両立することを選ぶ"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-build-a-climate-learning-game-where-observations-and-choices-have-explanations';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-spd-sep-game')?.available.includes(id)??false;
 assert.equal(visible(["workshop-review-character-agency-and-community-exclusion-in-a-new-game-story"]),false);
 assert.equal(visible(["workshop-offer-an-accessible-paid-game-placement-and-review-how-applicants-progress"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(designClimateSciencePlay).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

import {valleyEnergyBalance} from '../src/workshop-build-a-climate-learning-game-where-observations-and-choices-have-explanations.js';

test('same-temperature valley model compares two outward flux values without changing incoming energy',()=>{
 assert.deepEqual(valleyEnergyBalance(false),{incoming:240,outgoing:240,difference:0});
 assert.deepEqual(valleyEnergyBalance(true),{incoming:240,outgoing:234,difference:6});
});

test('trial results determine advancement',()=>{
 const id="workshop-build-a-climate-learning-game-where-observations-and-choices-have-explanations";
 const trials=[[[["short","run"],"寒かった年 9度"],[["long","run"],"最近八年の平均 12.0度"],[["ridge","run"],"最近八年の平均 10.0度"]],[[["equal","base","run"],"引いた差 0目盛り"],[["retained","changed","run"],"引いた差 6目盛り"],[["oneYear","run"],"峠の二つの平均の違いを説明できない"],[["both","run"],"途中に寒い年もあることを同じ札に記した"]]];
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
