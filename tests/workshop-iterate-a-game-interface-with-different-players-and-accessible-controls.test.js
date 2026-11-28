import test from 'node:test';
import assert from 'node:assert/strict';
import {gameAudienceAndAccessibleIteration} from '../src/workshop-iterate-a-game-interface-with-different-players-and-accessible-controls.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=gameAudienceAndAccessibleIteration;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["形と文字を併用し、同じ情報を受け取れる","選ぶ順、現在の場所と操作の反応を確認","制限の意味を検討し、練習や調整できる方法を用意"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["気づいた問題と変更の影響を小さく調べる","環境、経験、入力が異なる人にも試してもらう","困ったことを伝えられる方法と、次の改善へ戻す手順を持つ"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-iterate-a-game-interface-with-different-players-and-accessible-controls';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-spd-game')?.available.includes(id)??false;
 assert.equal(visible(["workshop-implement-and-test-an-original-three-turn-lantern-game-in-the-browser"]),false);
 assert.equal(visible(["workshop-connect-game-rules-emerging-play-and-the-experience-players-report"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(gameAudienceAndAccessibleIteration).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
