import test from 'node:test';
import assert from 'node:assert/strict';
import {mobileApiNetworkConstraints} from '../src/workshop-request-a-bounded-page-of-ferry-times-and-handle-an-interrupted-mobile-connection.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=mobileApiNetworkConstraints;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["地域と必要なページを指定","時刻、更新時点、次のページを読み直せる手がかり","最初の結果を使い、利用者が続きへ進む時だけ追加で読む"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["再試行するか、保存した時点を示した控えを使う","返事がない場合も受付で記録したかもしれない","識別子で照会するか、重複しない約束で同じ操作として扱う"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-request-a-bounded-page-of-ferry-times-and-handle-an-interrupted-mobile-connection';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-spd-mobile')?.available.includes(id)??false;
 assert.equal(visible(["workshop-match-a-mobile-language-toolchain-and-device-test-to-a-harbor-app"]),false);
 assert.equal(visible(["workshop-keep-a-small-mobile-notice-usable-with-minimal-device-permissions"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(mobileApiNetworkConstraints).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
