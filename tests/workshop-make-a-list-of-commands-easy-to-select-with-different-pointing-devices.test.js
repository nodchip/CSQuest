import test from 'node:test';
import assert from 'node:assert/strict';
import {menuChoiceAndPointer} from '../src/workshop-make-a-list-of-commands-easy-to-select-with-different-pointing-devices.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=menuChoiceAndPointer;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2]);
 assert.deepEqual(trials.menu.run([trials.menu.answer].flat()).plot.rows.map(r=>r[2]),["キーで開き、項目間を矢印で移り、閉じて元へ戻る","リンクへTabで進み、どこに行くか分かる名前を読む"]);
 assert.deepEqual(trials.point.run([trials.point.answer].flat()).plot.rows.map(r=>r[2]),["マウスと指で同じ処理","マウスを重ねて説明、触れる画面では説明が出ない","時間と押し間違いを記録する"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-make-a-list-of-commands-easy-to-select-with-different-pointing-devices';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-git-interaction')?.available.includes(id)??false;
 assert.equal(visible(["workshop-route-sensor-messages-and-network-results-to-the-right-lantern-actions"]),false);
 assert.equal(visible(["workshop-open-a-confirmation-window-and-return-to-the-tool-that-opened-it"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(menuChoiceAndPointer).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
