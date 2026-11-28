import test from 'node:test';
import assert from 'node:assert/strict';
import {disposableNoticePrototypeScope} from '../src/workshop-choose-what-to-build-and-discard-after-a-notice-prototype.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=disposableNoticePrototypeScope;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[2]),["一画面の見せ方","大まかな経路","途中の状態の変化"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["通信は偽の札を順に送る仮実装","復帰中の表示、確認された時刻、別の手段","古い内容を最新だと読む人がいた"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-choose-what-to-build-and-discard-after-a-notice-prototype';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-hci-design')?.available.includes(id)??false;
 assert.equal(visible(["workshop-keep-research-records-and-share-only-an-appropriate-summary"]),false);
 assert.equal(visible(["workshop-try-two-paper-notices-before-building-a-routing-tool"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(disposableNoticePrototypeScope).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
