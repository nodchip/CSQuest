import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {guideNoticeExposureTrials} from '../src/guide-notice-exposure.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {lateRegionQuestGroups} from '../src/late-region-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=guideNoticeExposureTrials;
 assert.equal(trials.experiment.run([1]).ok,false);
 assert.match(trials.experiment.run([0]).lines[0],/0.11標準偏差/);
 assert.equal(trials.experiment.run([0]).plot.rows.length,2);
 assert.equal(trials.evaluate.run([0]).ok,false);
 assert.equal(trials.wellbeing.run([2]).plot.rows.length,3);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='guide-notice-exposure';
 const visible=done=>unlockedQuestGroups(lateRegionQuestGroups('guide',done,false),questGroupPlans.guide,done).find(group=>group.id==='local-36')?.available.includes(id)??false;
 assert.equal(visible(["guide-river-observations"]),false);
 assert.equal(visible(["guide-river-observations","guide-context-directions"]),true);
 assert.equal(newEntrances[id].scenarios.length,7);
 Object.values(guideNoticeExposureTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="guide-notice-exposure";
 const trials=[[[["run"],"受け取った人だけが読める"],[["way:meeting","run"],"夜の当番は来られない"],[["way:board","run"],"後から来た人も読める"]],[[["run"],"会の誘い、東の渡し場の休み"],[["order:replies","run"],"先頭に出た地区 中央"],[["order:urgent","run"],"東の渡し場の休み、西門の通行止め"]],[[["run"],"落ちた話 南の道は細い荷車なら通れる"],[["summary:trace","run"],"落ちた話 なし"],[["summary:copied","run"],"落ちた話 北の道は雪が深い"]],[[["run"],"この控えで見えた差 5件"],[["groups:fromPopular","run"],"この控えで見えた差 0件"],[["groups:mixed","run"],"最初の順が違い"]],[[["run"],"西 6人"],[["result:found","run"],"西 2人"],[["result:understood","run"],"西 1人"]],[[["run"],"当日の通行止めの控え"],[["case:insults","run"],"事情を相談できる人"],[["case:wrongPay","run"],"報告して訂正"]],[[["run"],"急ぎの二枚のうち出ている数 0枚"],[["order:urgent","run"],"急ぎの二枚のうち出ている数 2枚"]]];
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
