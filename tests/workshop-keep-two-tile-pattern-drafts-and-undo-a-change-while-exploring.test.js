import test from 'node:test';
import assert from 'node:assert/strict';
import {creativeTileDraftsAndUndo} from '../src/workshop-keep-two-tile-pattern-drafts-and-undo-a-change-while-exploring.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=creativeTileDraftsAndUndo;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["元の案と別に新しい組合せを試す","今の案を捨てず、一つ前の形へ戻る","どの変更が見え方に影響したかを見る"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["いつでも見直せるか","差を一つずつ選び、何を変えたか見えるか","保存する案と残りを、本人が決められるか"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-keep-two-tile-pattern-drafts-and-undo-a-change-while-exploring';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-hci-design')?.available.includes(id)??false;
 assert.equal(visible(["workshop-render-a-mono-signal-on-two-channels-and-compare-spatial-cues"]),false);
 assert.equal(visible(["workshop-choose-a-three-dimensional-printing-or-other-fabrication-plan-for-a-part"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(creativeTileDraftsAndUndo).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
