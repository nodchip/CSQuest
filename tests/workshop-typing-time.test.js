import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopTypingTimeTrials} from '../src/workshop-typing-time.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopTypingTimeTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2,1,0]);
 assert.deepEqual(trials.timing.run([1]).plot.rows.map(r=>r[2]),['実行前のコンパイルで型エラー','実行前のコンパイルで型エラー','最後の表示まで実行','実行中に TypeError']);
 assert.deepEqual(trials.repair.run([0]).plot.rows.map(r=>r.slice(2)),[['TypeError','いいえ'],['8','はい'],['「62」になる','いいえ']]);
 assert.match(trials.holes.run([1]).plot.rows[1][2],/NameError/);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-typing-time';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='typed-lanterns')?.available.includes(id)??false;
 assert.equal(visible(["workshop-debug-repair"]),false);
 assert.equal(visible(["workshop-typed-lanterns"]),true);
 assert.equal(newEntrances[id].scenarios.length,5);
 Object.values(workshopTypingTimeTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
