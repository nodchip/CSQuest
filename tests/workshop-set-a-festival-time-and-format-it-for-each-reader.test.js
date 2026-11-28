import test from 'node:test';
import assert from 'node:assert/strict';
import {formatFestivalTimeForReaders} from '../src/workshop-set-a-festival-time-and-format-it-for-each-reader.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=formatFestivalTimeForReaders;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[2]),["04/04/2024 08:30","03/04/2024 16:30"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["英国の日月年なら4月3日","米国の月日年なら3月4日","月名や年月日の順番、現地の時間帯を明記できる"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-set-a-festival-time-and-format-it-for-each-reader';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-hci-user')?.available.includes(id)??false;
 assert.equal(visible(["workshop-design-for-resumption-and-review-a-default-choice"]),false);
 assert.equal(visible(["workshop-redesign-a-map-for-two-different-travel-conditions"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(formatFestivalTimeForReaders).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
