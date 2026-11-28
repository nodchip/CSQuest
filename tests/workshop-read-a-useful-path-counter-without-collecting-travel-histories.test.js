import test from 'node:test';
import assert from 'node:assert/strict';
import {pathCounterPrivacyDesign} from '../src/workshop-read-a-useful-path-counter-without-collecting-travel-histories.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=pathCounterPrivacyDesign;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["個人別の通過記録を残さず、時間帯ごとの合計だけを渡す","名前と時刻をいつでも使えるよう保管","個人別の経路を送信し、初めの画面には合計だけ表示"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["周囲の観察と合わせて人物の行動が分かる場合がある","細かい情報は減るが、人数の傾向に使えるか確認が必要","別の表との差から小さい集団が分かることがある"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-read-a-useful-path-counter-without-collecting-travel-histories';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-sec-society')?.available.includes(id)??false;
 assert.equal(visible(["workshop-report-a-harbor-archive-weakness-within-the-agreed-scope"]),false);
 assert.equal(visible(["workshop-design-a-harbor-timetable-service-with-security-built-in"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(pathCounterPrivacyDesign).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
