import test from 'node:test';
import assert from 'node:assert/strict';
import {fiveAgentEnvironmentAxesCases} from '../src/workshop-read-five-separate-features-of-a-moving-market.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=fiveAgentEnvironmentAxesCases;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2,1,0,2,1]);
 assert.deepEqual(trials.observation.run([trials.observation.answer].flat()).plot.rows.map(r=>r[2]),["この模型では扉の開閉だけに依存","奥の扉の開閉も必要"]);
 assert.deepEqual(trials.actors.run([trials.actors.answer].flat()).plot.rows.map(r=>r[2]),["進み方を決めるのは台車だけ","二台の決め方が互いに影響"]);
 assert.deepEqual(trials.stochastic.run([trials.stochastic.answer].flat()).plot.rows.map(r=>r[1]),["同じ状態ならいつも扉が開く","同じ状態でも80%で前進、20%で滑って横へ動く"]);
 assert.deepEqual(trials.time.run([trials.time.answer].flat()).plot.rows.map(r=>r[1]),["誰も札を動かさない","他の台車や通行人が移動する"]);
 assert.deepEqual(trials.positions.run([trials.positions.answer].flat()).plot.rows.map(r=>r[1]),["位置は番号のある区画、操作は左右の二択","位置、時刻、車輪の回る速さを実数で扱う"]);
 assert.deepEqual(trials.newScenario.run([trials.newScenario.answer].flat()).plot.rows.map(r=>r[1]),["角の先にある荷車2が見えない","荷車2も経路と速度を選び続ける","同じ操作でも滑る。位置と速度は実数"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-read-five-separate-features-of-a-moving-market';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='recognize-where-intelligent-tools-can-help')?.available.includes(id)??false;
 assert.equal(visible(["workshop-check-the-messenger-when-words-and-pictures-disagree"]),false);
 assert.equal(visible(["workshop-choose-the-gatekeepers-next-action-and-explain-its-goal"]),true);
 assert.equal(newEntrances[id].scenarios.length,6);
 Object.values(fiveAgentEnvironmentAxesCases).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
