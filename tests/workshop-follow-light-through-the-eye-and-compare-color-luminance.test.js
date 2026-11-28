import test from 'node:test';
import assert from 'node:assert/strict';
import {WorkshopOpticsAndColor} from '../src/workshop-follow-light-through-the-eye-and-compare-color-luminance.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=WorkshopOpticsAndColor;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1,0]);
 assert.deepEqual(trials.eye.run([trials.eye.answer].flat()).plot.rows.map(r=>r[2]),["光を曲げ、虹彩で入る量を調整","奥へ焦点を合わせる","光を信号として受け取り、脳へ伝える"]);
 assert.deepEqual(trials.light.run([trials.light.answer].flat()).plot.rows.map(r=>r[2]),["数値と色の両方を示す","明暗の差と大きさ、色以外の手掛かり"]);
 assert.deepEqual(trials.color.run([trials.color.answer].flat()).plot.rows.map(r=>r[2]),["0.2126","0.0722"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-follow-light-through-the-eye-and-compare-color-luminance';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-git-visualization')?.available.includes(id)??false;
 assert.equal(visible(["workshop-read-vector-fields-and-identify-visualization-applications"]),false);
 assert.equal(visible(["workshop-reduce-many-measurements-and-read-them-with-parallel-axes"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(WorkshopOpticsAndColor).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
