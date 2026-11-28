import test from 'node:test';
import assert from 'node:assert/strict';
import {controlledTimetableOperations} from '../src/workshop-apply-a-timetable-update-control-and-confirm-its-audit-evidence.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=controlledTimetableOperations;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["本人の鍵を確かめ、今の係の権限があるか判断","今の当番が担当便だけ変更し、前の人による更新では時刻は変わらない","誰がいつ、どの結果になったかを監査の範囲で残す"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["確認した時点を示した控えを使い、代替の案内を続ける","同じ条件で同じ正しい時刻を安定して返すか点検","調べる人を限り、案内を見るだけの人へ私的な記録を渡さない"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-apply-a-timetable-update-control-and-confirm-its-audit-evidence';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-sec-governance')?.available.includes(id)??false;
 assert.equal(visible(["workshop-prioritize-critical-harbor-assets-by-dependencies-and-restoration-goals"]),false);
 assert.equal(visible(["workshop-distinguish-governance-management-and-controls-at-the-harbor-council"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(controlledTimetableOperations).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
