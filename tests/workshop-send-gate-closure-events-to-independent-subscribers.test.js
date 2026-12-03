import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {independentGateClosureSubscribers} from '../src/workshop-send-gate-closure-events-to-independent-subscribers.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=independentGateClosureSubscribers;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["門の名前と閉鎖を知らせる","閉鎖の表示を変える","閉鎖があったことを記録する"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[2]),["西門を受けた","購読したまま","南門を受けた"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-send-gate-closure-events-to-independent-subscribers';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-se-design')?.available.includes(id)??false;
 assert.equal(visible(["workshop-compare-contiguous-row-and-column-layouts-for-real-typed-arrays"]),false);
 assert.equal(visible(["workshop-model-two-lantern-stores-with-independent-state-and-checked-operations"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(independentGateClosureSubscribers).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-send-gate-closure-events-to-independent-subscribers";
 const trials=[[[["run"],"掲示の係が受け取った門 西門"],[["where:south","run"],"帳面の係が受け取った門 南門"],[["to:report","run"],"掲示の係が受け取った門 届いていない"],[["to:notice","run"],"帳面の係が受け取った門 届いていない"]],[[["run"],"南門の知らせだけ届いた"],[["leave:copy","run"],"掲示に届いた札 西門、南門"]]];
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
