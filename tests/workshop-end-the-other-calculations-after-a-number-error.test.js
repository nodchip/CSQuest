import test from 'node:test';
import assert from 'node:assert/strict';
import {coordinatedNumericalFailure} from '../src/workshop-end-the-other-calculations-after-a-number-error.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=coordinatedNumericalFailure;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2]);
 assert.deepEqual(trials.failure.run([trials.failure.answer].flat()).plot.rows.map(r=>r[1]),["正常に計算中","整数を0で割ったため例外","正常に計算中"]);
 assert.deepEqual(trials.cleanup.run([trials.cleanup.answer].flat()).plot.rows.map(r=>r[1]),["中止を受け取り片づけ中","例外で停止","中止を受け取り片づけ中"]);
 assert.deepEqual(trials.detection.run([trials.detection.answer].flat()).plot.rows.map(r=>r[1]),["今回は明示的に受け取った失敗","決めた時間内に返事が到着しなかった","別の確認が必要な場合がある"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-end-the-other-calculations-after-a-number-error';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='coordinate-the-workshops-parallel-activities')?.available.includes(id)??false;
 assert.equal(visible(["workshop-stop-the-other-searches-after-finding-the-right-part"]),false);
 assert.equal(visible(["workshop-move-four-lanterns-through-three-workbenches"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(coordinatedNumericalFailure).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
