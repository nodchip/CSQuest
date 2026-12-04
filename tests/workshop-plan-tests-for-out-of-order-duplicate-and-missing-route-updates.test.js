import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {asyncAndConcurrentMessageTestPlan} from '../src/workshop-plan-tests-for-out-of-order-duplicate-and-missing-route-updates.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=asyncAndConcurrentMessageTestPlan;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[2]),["両方を確かめて一度だけ確定","同じ要求を重ねて数えず、結果は一度","未確認。新しい確定を作らない"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["架空の同じ要求、別要求、欠けた入力。進む時刻を決める","与えた順を固定して再生し、結果を比較する","必要な並行実行を繰り返す。起きなかった組と限界も報告"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-plan-tests-for-out-of-order-duplicate-and-missing-route-updates';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-se-validation')?.available.includes(id)??false;
 assert.equal(visible(["workshop-estimate-uncertainty-with-a-paired-confidence-interval-for-a-benchmark"]),false);
 assert.equal(visible(["workshop-measure-elapsed-time-with-a-monotonic-clock-and-repeat-small-operations"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(asyncAndConcurrentMessageTestPlan).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-plan-tests-for-out-of-order-duplicate-and-missing-route-updates";
 const trials=[[[["a","b","run"],"届いた順 桟橋の控え → 窓口の控え"],[["reset","b","a","run"],"届いた順 窓口の控え → 桟橋の控え"],[["reset","a","a","b","run"],"出した印 1枚"],[["reset","a","wait","run"],"時間までに控えがそろわず、未確認"]],[[["complete","run"],"確認した番号"],[["double","run"],"同じ番号だったこと"],[["missing","run"],"どちらが届かず、いつまで待ったか"]]];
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
