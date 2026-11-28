import test from 'node:test';
import assert from 'node:assert/strict';
import {threeCourierAgentArchitecturesCases} from '../src/workshop-choose-a-helper-that-can-react-and-remember.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=threeCourierAgentArchitecturesCases;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1,0]);
 assert.deepEqual(trials.architectures.run([trials.architectures.answer].flat()).plot.rows.map(r=>r[2]),["立ち止まる","道順を考える層とは別に緊急停止を優先","通れると考える道を更新して計画を見直す"]);
 assert.deepEqual(trials.belief.run([trials.belief.answer].flat()).plot.rows.map(r=>r[2]),["あり得る","あり得る","候補となる全世界で開いている"]);
 assert.deepEqual(trials.control.run([trials.control.answer].flat()).plot.rows.map(r=>r[1]),["短い時間で確実に応じる","観測で記憶や目標への計画を更新する","すぐ止まる処理と、先の計画が干渉する場合の優先順を決める"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-choose-a-helper-that-can-react-and-remember';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='build-agents-that-can-work-with-others')?.available.includes(id)??false;
 assert.equal(visible(["workshop-plan-for-two-ferry-days-with-action-dependent-chances"]),false);
 assert.equal(visible(["workshop-replan-from-the-ridge-when-the-next-road-closes"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(threeCourierAgentArchitecturesCases).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
