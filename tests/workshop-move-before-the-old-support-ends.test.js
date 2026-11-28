import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopMoveBeforeTheOldSupportEndsTrials} from '../src/workshop-move-before-the-old-support-ends.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopMoveBeforeTheOldSupportEndsTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,2,0,0]);
 assert.deepEqual(trials.lifecycle.run([trials.lifecycle.answer].flat()).plot.rows.map(r=>r[0]),["製品、版、提供元のサポート情報","Windows 10 Home/Pro 22H2の例","延長して提供する仕組み"]);
 assert.deepEqual(trials.dependencies.run([trials.dependencies.answer].flat()).plot.rows.map(r=>r[0]),["受付のアプリ","道具をつなぐ装置","台帳や控え","他の工房との通信"]);
 assert.deepEqual(trials.move.run([trials.move.answer].flat()).plot.rows.map(r=>r[0]),["使う機能と責任者を確かめる","写しを用意して、新しい環境で仕事を試す","問題が分かったら止めて、戻す","別の環境で同じ仕事ができる"]);
 assert.deepEqual(trials.privacy.run([trials.privacy.answer].flat()).plot.rows.map(r=>r[0]),["診断情報の送信や機器内の調査","案内や広告の設定","クラウドで保存や同期"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-move-before-the-old-support-ends';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='choose-how-to-maintain-the-workshops-tools')?.available.includes(id)??false;
 assert.equal(visible(["workshop-maintain-the-host-and-each-guest"]),false);
 assert.equal(visible(["workshop-decide-what-maintenance-to-pay-for"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopMoveBeforeTheOldSupportEndsTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
