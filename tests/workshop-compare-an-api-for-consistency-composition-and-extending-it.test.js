import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {compareApiConsistencyAndGrowth} from '../src/workshop-compare-an-api-for-consistency-composition-and-extending-it.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=compareApiConsistencyAndGrowth;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[2]),["荷物だけ個数を先にし、成功でも返事の中身を変える","木札はエラーの理由、荷物は空欄","窓口ごとに異なる単位と名前を使う"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["予約から得た受付番号を変更に渡せる","既存の使い方に触れず、任意で通知の希望を渡せる","形式と意味が他の窓口と合い、以前の回答の読み取りも続けられる"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-compare-an-api-for-consistency-composition-and-extending-it';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-se-design')?.available.includes(id)??false;
 assert.equal(visible(["workshop-recognize-six-architecture-styles-from-the-way-components-communicate"]),false);
 assert.equal(visible(["workshop-distinguish-correct-behavior-from-design-smells-in-a-growing-system"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(compareApiConsistencyAndGrowth).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-compare-an-api-for-consistency-composition-and-extending-it";
 const trials=[[[["run"],"控えは東38番。受け付けました"],[["desk:cargo","run"],"行き先が決められません"],[["format:same","run"],"控えは東38番。受け付けました"],[["desk:seat","run"],"控えは東38番。受け付けました"]],[[["run"],"知らせの印がなく、申し込めない"],[["choice:optional","run"],"同じ東38番の控えを渡せる"],[["card:note","run"],"希望した席の変更を知らせる"]]];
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
