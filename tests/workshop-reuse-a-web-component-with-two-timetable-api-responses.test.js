import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {componentAndTimetableApi} from '../src/workshop-reuse-a-web-component-with-two-timetable-api-responses.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=componentAndTimetableApi;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["東・西の窓口名を、部品の名前の枠へ渡す","東は運航の時刻、西は利用できず最後に確認した案内を渡す","同じ構造と操作を使い、窓口ごとの応答を表示"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["返す項目の型、成功や利用できないときの状態を決める","文書の見える部分を組み、適切な名前のボタンで操作できる","使う項目が変わらないか、以前の状態でも読めるかを確認"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-reuse-a-web-component-with-two-timetable-api-responses';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-spd-web')?.available.includes(id)??false;
 assert.equal(visible(["workshop-assign-document-style-interaction-and-server-processing-to-the-right-web-layer"]),false);
 assert.equal(visible(["workshop-select-a-web-framework-and-hosting-boundary-for-two-notice-services"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(componentAndTimetableApi).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-reuse-a-web-component-with-two-timetable-api-responses";
 const trials=[[[["east","run"],"東の受付 運航予定 09:10"],[["west","run"],"西の受付 利用できません。前回の確認 08:50"]],[[["decode","run"],"古い札 運航予定 09:10"],[["rename","decode","run"],"古い札 時刻を受け取れない"],[["extend","decode","run"],"新しい札 運航予定 09:10、船着き場2"]]];
 for(const [stage,comparisons] of trials.entries()){
  const actions=[];
  assert.equal(replayWorkshopExperiment(id,stage,actions).done,false);
  for(const [i,[trial,expected]] of comparisons.entries()){
   actions.push(...trial);
   const view=replayWorkshopExperiment(id,stage,actions);
   assert.ok(view.observations.at(-1).includes(expected),view.observations.at(-1));
   assert.equal(view.done,i===comparisons.length-1);
  }
 }
});
