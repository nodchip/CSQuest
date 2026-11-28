import test from 'node:test';
import assert from 'node:assert/strict';
import {expectimaxTideCases} from '../src/workshop-choose-a-plan-after-the-tide-can-change-it.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=expectimaxTideCases;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0,2]);
 assert.deepEqual(trials.chance.run([trials.chance.answer].flat()).plot.rows.map(r=>r[2]),["6個","5個","選び方は確率の模型と異なる"]);
 assert.deepEqual(trials.laterChoice.run([trials.laterChoice.answer].flat()).plot.rows.map(r=>r[3]),[8,5,7]);
 assert.deepEqual(trials.model.run([trials.model.answer].flat()).plot.rows.map(r=>r[1]),["次に使える手と起こりうる結果を決める","荷物の数を報酬とし、次の状態に移る","それ以上の報酬を0にして、前に向かって値を計算"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-choose-a-plan-after-the-tide-can-change-it';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='find-a-solution-in-a-space-of-possibilities')?.available.includes(id)??false;
 assert.equal(visible(["workshop-prune-the-reply-that-cannot-change-the-game-choice"]),false);
 assert.equal(visible(["workshop-fill-the-endgame-tray-before-claiming-a-game-is-solved"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(expectimaxTideCases).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
