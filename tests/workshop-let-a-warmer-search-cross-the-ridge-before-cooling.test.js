import test from 'node:test';
import assert from 'node:assert/strict';
import {annealingScheduleCases} from '../src/workshop-let-a-warmer-search-cross-the-ridge-before-cooling.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=annealingScheduleCases;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2,1]);
 assert.deepEqual(trials.temperature.run([trials.temperature.answer].flat()).plot.rows.map(r=>r[2]),["確率が0.40より大きい","確率が0.40より小さい"]);
 assert.deepEqual(trials.escape.run([trials.escape.answer].flat()).plot.rows.map(r=>r[2]),["抽選0.40では断る","最初の悪化を許し、次の改善は受け入れる","値が悪くなっても受理することがある"]);
 assert.deepEqual(trials.compareRuns.run([trials.compareRuns.answer].flat()).plot.rows.map(r=>r[1]),["温度だけを変えて比較する","最良値の分布と使った仕事を記録する","悪化した後も見つけた最良値を失わない"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-let-a-warmer-search-cross-the-ridge-before-cooling';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='find-a-solution-in-a-space-of-possibilities')?.available.includes(id)??false;
 assert.equal(visible(["workshop-fill-the-endgame-tray-before-claiming-a-game-is-solved"]),false);
 assert.equal(visible(["workshop-choose-a-plan-after-the-tide-can-change-it"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(annealingScheduleCases).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
