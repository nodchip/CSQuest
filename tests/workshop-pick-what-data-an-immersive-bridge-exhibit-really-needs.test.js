import test from 'node:test';
import assert from 'node:assert/strict';
import {immersiveBridgeDataChoices} from '../src/workshop-pick-what-data-an-immersive-bridge-exhibit-really-needs.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=immersiveBridgeDataChoices;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[2]),["向きや動きの記録。周囲を見られないときの安全","図面や周囲の映像が必要になる場合","部屋の形や手の位置が必要になる場合"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["使う人以外が写るかを調べる","橋の図と文をカメラなしで見られるようにする","残す目的と期限、停止したら取り込まないことを確認"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-pick-what-data-an-immersive-bridge-exhibit-really-needs';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-hci-sep')?.available.includes(id)??false;
 assert.equal(visible(["workshop-co-design-an-accessible-detour-with-people-using-different-tools"]),false);
 assert.equal(visible(["workshop-track-who-bears-the-material-social-and-privacy-costs-of-route-information"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(immersiveBridgeDataChoices).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
