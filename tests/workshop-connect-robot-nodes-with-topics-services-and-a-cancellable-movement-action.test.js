import test from 'node:test';
import assert from 'node:assert/strict';
import {rosCartConnections} from '../src/workshop-connect-robot-nodes-with-topics-services-and-a-cancellable-movement-action.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=rosCartConnections;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["測った値を、時間と単位とともに観測トピックへ送る","観測を読む。地図は要求に対して結果が返るサービスで取得","計画した道と状態を受け渡し、古い観測は現在と区別"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["目標を受けて、実行できるかを確認","進み具合を返せる","結果や停止を伝え、取り消す要求を扱える"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-connect-robot-nodes-with-topics-services-and-a-cancellable-movement-action';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-spd-robot')?.available.includes(id)??false;
 assert.equal(visible(["workshop-connect-sensor-controller-and-indicator-for-a-small-cart-application"]),false);
 assert.equal(visible(["workshop-choose-robotics-languages-and-libraries-for-control-simulation-and-observation"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(rosCartConnections).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
