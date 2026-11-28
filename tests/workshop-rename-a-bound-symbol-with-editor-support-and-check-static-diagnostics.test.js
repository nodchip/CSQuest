import test from 'node:test';
import assert from 'node:assert/strict';
import {ideSymbolRenameAndStaticDiagnostics} from '../src/workshop-rename-a-bound-symbol-with-editor-support-and-check-static-diagnostics.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=ideSymbolRenameAndStaticDiagnostics;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["定義と、実際にその定義を呼ぶ場所","同じ綴りでも別の定義なら変更しない","自動で変えず、使い方や公開契約として確認"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["数が必要な操作に文字を渡すと指摘される","定義と関係する使用を確認","内容が同じ結果を返すことと、関連する古い操作を試す"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-rename-a-bound-symbol-with-editor-support-and-check-static-diagnostics';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-se-refactoring')?.available.includes(id)??false;
 assert.equal(visible(["workshop-judge-compatibility-by-the-contract-and-the-way-each-client-uses-it"]),false);
 assert.equal(visible(["workshop-refactor-a-shared-reservation-rule-while-preserving-fees-and-results"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(ideSymbolRenameAndStaticDiagnostics).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
