import test from 'node:test';
import assert from 'node:assert/strict';
import {independentArchiveDefenses} from '../src/workshop-protect-the-archive-with-independent-guards-and-safe-defaults.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=independentArchiveDefenses;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["時刻表を編集する","本人確認後に名簿を整理する","名簿を読む正当な理由は判定できない"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["入口が通っても、名簿の権限を別に判断","想定外の変更を見つける","壊れた名簿を検査済みの時点へ戻す"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-protect-the-archive-with-independent-guards-and-safe-defaults';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-sec-foundations')?.available.includes(id)??false;
 assert.equal(visible(["workshop-protect-a-ferry-manifest-by-tracing-assets-and-trust-boundaries"]),false);
 assert.equal(visible(["workshop-keep-the-ferry-desk-available-during-an-overload"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(independentArchiveDefenses).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
