import test from 'node:test';
import assert from 'node:assert/strict';
import {rightsAndCriticalDesignPerspectives} from '../src/workshop-compare-rights-settings-and-participation-across-villages.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=rightsAndCriticalDesignPerspectives;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["建物、交通、情報などへの障壁を見つけ、取り除く観点","水晶に必要な通信が届かない区域と、以前から使う紙の地図","別の言葉のほか、料金と申し込み場所が利用に影響"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["本人が困っていることに近づくが、道具や仕組みを見落とす場合がある","通信、案内の形式、支援や移動が参加をどう制限するか","工房が想定した『普通の使い手』と、意思決定から外れていた人"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-compare-rights-settings-and-participation-across-villages';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-hci-accessibility')?.available.includes(id)??false;
 assert.equal(visible(["workshop-inspect-a-keyboard-operated-gate-control-against-web-standards"]),false);
 assert.equal(visible(["workshop-question-assumptions-about-who-needs-an-accessible-gate"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(rightsAndCriticalDesignPerspectives).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
