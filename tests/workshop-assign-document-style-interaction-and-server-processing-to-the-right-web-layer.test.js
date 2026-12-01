import test from 'node:test';
import assert from 'node:assert/strict';
import {webLanguageRoles} from '../src/workshop-assign-document-style-interaction-and-server-processing-to-the-right-web-layer.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=webLanguageRoles;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["案内を区切る見出しや、ボタンとしての意味を示す","色、読みやすい行の幅、画面の広さで変わる配置","選んだ便に合わせ、すでに得た情報から画面を更新する"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["入力しやすくし、送信して返事を見せる","例えば PHP や JavaScript の見本を受付で使い、今の正式な記録と条件を確かめる","利用できる空きと、確定した予約を保存する"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-assign-document-style-interaction-and-server-processing-to-the-right-web-layer';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-spd-web')?.available.includes(id)??false;
 assert.equal(visible(["workshop-choose-an-incident-notification-policy-with-separate-authority-and-user-notices"]),false);
 assert.equal(visible(["workshop-compare-the-benefits-and-responsibility-of-outsourcing-a-harbor-archive"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(webLanguageRoles).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
