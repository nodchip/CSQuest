import test from 'node:test';
import assert from 'node:assert/strict';
import {routeClosureJourney} from '../src/workshop-trace-a-travelers-journey-through-a-route-closure.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=routeClosureJourney;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[2]),["通常の道を見た","閉鎖が分からず、来た道を戻った","迂回が必要だったと分かった"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["雨の日に一人が分かれ道で引き返した","通信を使えない場合も閉鎖と迂回が知りたい","案内を低い位置に付ければ暗い日にも読めるか"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-trace-a-travelers-journey-through-a-route-closure';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-hci-user')?.available.includes(id)??false;
 assert.equal(visible(["workshop-separate-who-uses-a-notice-from-who-is-affected"]),false);
 assert.equal(visible(["workshop-turn-two-needs-into-user-stories-and-check-them"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(routeClosureJourney).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
