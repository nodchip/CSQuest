import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopWaitingResultsTrials} from '../src/workshop-waiting-results.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopWaitingResultsTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2,1]);
 assert.deepEqual(trials.await.run([0]).plot.rows.map(r=>r[2]),['いいえ','いいえ','いいえ','はい']);
 assert.deepEqual(trials.states.run([2]).plot.rows.map(r=>r[1]),['保留中','履行','拒否']);
 assert.deepEqual(trials.futures.run([1]).plot.rows.map(r=>r[2]),['result() は呼んだスレッドで待つ','result() は3を返す','result() は ValueError を送る']);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-waiting-results';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='parallel-work')?.available.includes(id)??false;
 assert.equal(visible(["workshop-quiet-relays"]),false);
 assert.equal(visible(["workshop-two-tower-accord"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopWaitingResultsTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-waiting-results";
 const trials=[[[["wait","tags","run"],"返事を待っているのでそろえられない"],[["leave","tags","run"],"荷札 そろえた"]],[[["suspend","tags","run"],"荷物の数を使う仕事 返事を待っている"],[["reply","run"],"返事は来たが、続きは始まっていない"],[["return","resume","run"],"3個として続きを終えた"]],[[["pending","run"],"返事が来るまで待つ"],[["success","run"],"荷物は3個"],[["failure","run"],"倉庫を開けられない"]],[[["tags","run"],"ほかの仕事ができる"],[["ask","tags","run"],"返事を受け取るまで待つ"],[["success","run"],"倉庫の返事 荷物は3個"],[["reset","ask","failure","run"],"倉庫の返事 倉庫を開けられない"]]];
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
