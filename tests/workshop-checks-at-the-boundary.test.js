import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopChecksAtTheBoundaryTrials} from '../src/workshop-checks-at-the-boundary.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopChecksAtTheBoundaryTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2,1]);
 assert.deepEqual(trials.bounds.run([trials.bounds.answer].flat()).plot.rows.map(r=>r[2]),["4","7","値なし"]);
 assert.deepEqual(trials.lifetime.run([trials.lifetime.answer].flat()).plot.rows.map(r=>r[1]),["受け入れる","受け入れる","コンパイル時に拒否"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-checks-at-the-boundary';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='design-principles')?.available.includes(id)??false;
 assert.equal(visible(["workshop-choose-a-verification-method"]),false);
 assert.equal(visible(["workshop-four-design-questions"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopChecksAtTheBoundaryTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-checks-at-the-boundary";
 const trials=[[[["run"],"返った数 4"],[["slot:second","run"],"返った数 7"],[["slot:empty","run"],"返った数 そこに数はない"]],[[["move","old","run"],"札の点検 前の持ち主の札では使えない"],[["new","run"],"札の点検 今の持ち主の札を使えた"]],[[["run"],"止まったところ 持ち主の札を点検して止めた"],[["owner:new","slot:empty","run"],"止まったところ 位置を調べて止めた"],[["slot:first","run"],"止まったところ 許可を確かめて止めた"],[["permit:yes","run"],"止まったところ 箱を開けた"]],[[["run"],"係の仕事 数がないことを知らせた"],[["slot:second","run"],"係の仕事 受け取った数7を記した"]]];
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
