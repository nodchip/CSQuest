import test from 'node:test';
import assert from 'node:assert/strict';
import {inspectAccessibleGateControl} from '../src/workshop-inspect-a-keyboard-operated-gate-control-against-web-standards.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=inspectAccessibleGateControl;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["焦点を当て、決定キーだけで用件を開けるか","どこにキーが届いているかを見分けられるか","ボタンの目的や状態を支援技術が受け取れるか"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["標準のボタン、説明する文、焦点表示を使う","名前とキー操作を自動検査し、焦点と順を手動確認","当事者から困った点を聞き、ほかの画面でも試す"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-inspect-a-keyboard-operated-gate-control-against-web-standards';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-hci-accessibility')?.available.includes(id)??false;
 assert.equal(visible(["workshop-match-wayfinding-barriers-to-assistive-tools-and-clear-controls"]),false);
 assert.equal(visible(["workshop-provide-visual-audio-and-touch-ways-to-check-a-gate-warning"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(inspectAccessibleGateControl).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
