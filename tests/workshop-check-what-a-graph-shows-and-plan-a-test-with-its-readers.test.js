import test from 'node:test';
import assert from 'node:assert/strict';
import {WorkshopVisualizationEvaluation} from '../src/workshop-check-what-a-graph-shows-and-plan-a-test-with-its-readers.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=WorkshopVisualizationEvaluation;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2,1,0]);
 assert.deepEqual(trials.purpose.run([trials.purpose.answer].flat()).plot.rows.map(r=>r[2]),["時系列の図と元の表","二つの量と単位を見せる棒","記録の意味を保ちつつ、見やすい色や余白を使う"]);
 assert.deepEqual(trials.axes.run([trials.axes.answer].flat()).plot.rows.map(r=>r[3]),["約1.04","約1.67"]);
 assert.deepEqual(trials.evaluate.run([trials.evaluate.answer].flat()).plot.rows.map(r=>r[2]),["対象と、見る場面をそろえる","最初に練習して慣れる効果を分ける","同じ内容と条件で測る"]);
 assert.deepEqual(trials.result.run([trials.result.answer].flat()).plot.rows.map(r=>r[2]),["同じ単位や別の参加者でも試す","変化を見つける比較も行う"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-check-what-a-graph-shows-and-plan-a-test-with-its-readers';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-git-visualization')?.available.includes(id)??false;
 assert.equal(visible(["workshop-follow-light-through-the-eye-and-compare-color-luminance"]),false);
 assert.equal(visible(["workshop-group-a-chart-without-making-color-the-only-way-to-read-it"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(WorkshopVisualizationEvaluation).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
