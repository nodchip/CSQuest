import test from 'node:test';
import assert from 'node:assert/strict';
import {soarGateOperatorCases} from '../src/workshop-assemble-a-soar-style-gate-helper-from-observations-and-rules.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=soarGateOperatorCases;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2,1,0]);
 assert.deepEqual(trials.memory.run([trials.memory.answer].flat()).plot.rows.map(r=>r[1]),["荷物を届ける","閉まっている","持っている","閉じたか開いたかは不明として扱う"]);
 assert.deepEqual(trials.operators.run([trials.operators.answer].flat()).plot.rows.map(r=>r[2]),["扉を開く動作を出す","荷物を届ける動作を出す","係から開閉の報告を求める"]);
 assert.deepEqual(trials.impasse.run([trials.impasse.answer].flat()).plot.rows.map(r=>r[1]),["選べない状態として、補助の状態で情報や判断を求める","元の操作に優先を付けられる場合がある","操作を適用して、次の状態へ進む"]);
 assert.deepEqual(trials.evaluate.run([trials.evaluate.answer].flat()).plot.rows.map(r=>r[1]),["鍵を使わず配達する","解錠の後、開いたことを確認して配達する","確認を頼む。根拠なく配達しようとしない"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-assemble-a-soar-style-gate-helper-from-observations-and-rules';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='build-agents-that-can-work-with-others')?.available.includes(id)??false;
 assert.equal(visible(["workshop-let-two-scouts-collect-different-facts-for-one-courier"]),false);
 assert.equal(visible(["workshop-check-what-a-gesture-and-a-companions-expression-can-tell-you"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(soarGateOperatorCases).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
