import test from 'node:test';
import assert from 'node:assert/strict';
import {robotPlatformChoice} from '../src/workshop-choose-a-robot-platform-by-its-tools-and-where-it-must-move.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=robotPlatformChoice;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["決めた範囲で先端の位置を変える","平らな決めた道を移動できる","その場所で印を読む。運ぶことはできない"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["段差や幅と、止まれる場所","使える測定器、計算と動く部品","人と荷物の近くでどのように停止するか"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-choose-a-robot-platform-by-its-tools-and-where-it-must-move';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-spd-robot')?.available.includes(id)??false;
 assert.equal(visible(["workshop-test-a-mobile-slip-after-rotation-permission-changes-and-process-restart"]),false);
 assert.equal(visible(["workshop-ignore-a-stale-mobile-callback-and-test-current-failure-and-view-close"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(robotPlatformChoice).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('the player uses the simulated results before continuing',()=>{
 const id="workshop-choose-a-robot-platform-by-its-tools-and-where-it-must-move";
 const trials=[[[["job:lift","tool:arm","run"],"箱を持ち上げた"],[["job:carry","run"],"棚まで札が届かない"],[["tool:cart","run"],"棚に札を届けた"],[["job:read","tool:reader","run"],"台の印を読み取った"]],[[["floor:dry","pace:2","run"],"止まるまで 2目盛り"],[["floor:slick","pace:4","run"],"止まるまで 10目盛り"],[["pace:2","run"],"荷台とのすき間 2目盛り"]]];
 for(const [stage,comparisons] of trials.entries()){
  const actions=[];
  assert.equal(replayWorkshopExperiment(id,stage,actions).done,false);
  for(const [i,[trial,expected]] of comparisons.entries()){
   actions.push(...trial);
   const view=replayWorkshopExperiment(id,stage,actions);
   assert.ok(view.observations.at(-1).includes(expected));
   assert.equal(view.done,i===comparisons.length-1);
  }
 }
});
