import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopLetTheBellReturnTheWorkTrials} from '../src/workshop-let-the-bell-return-the-work.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopLetTheBellReturnTheWorkTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2,1,2]);
 assert.deepEqual(trials.timer.run([trials.timer.answer].flat()).plot.rows.map(r=>r[0]),["0刻","2刻","交代","3刻"]);
 assert.deepEqual(trials.wait.run([trials.wait.answer].flat()).plot.rows.map(r=>r[2]),["0刻","3刻"]);
 assert.deepEqual(trials.handler.run([trials.handler.answer].flat()).plot.rows.map(r=>r[0]),["入口","受取り","待機解除","復帰"]);
 assert.deepEqual(trials.overhead.run([trials.overhead.answer].flat()).plot.rows.map(r=>r[2]),["2刻","20刻"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-let-the-bell-return-the-work';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='inside-the-operating-system')?.available.includes(id)??false;
 assert.equal(visible(["workshop-a-clock-that-returns-the-bench"]),false);
 assert.equal(visible(["workshop-guard-the-tools-and-their-maps"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopLetTheBellReturnTheWorkTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-let-the-bell-return-the-work";
 const trials=[[[["tick","tick","swap","run"],"次の作業 長い仕事の続き"],[["resume","run"],"長い仕事 3手"]],[[["poll","poll","poll","service","run"],"確認 3回"],[["bell","work","work","work","service","run"],"包み紙 3枚"]],[[["finish","run"],"宝石を包む係 待機中"],[["identify","acknowledge","wake","finish","run"],"宝石を包む係 出番待ち"]],[[["run"],"対応 2刻"],[["load:10","run"],"対応 20刻"],[["mode:batch","run"],"対応 10刻"],[["mode:poll","run"],"対応 20刻"]]];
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

test('missed observations are recoverable after completing the physical actions',()=>{
 const id='workshop-let-the-bell-return-the-work';
 const timer=['tick','tick','swap','resume','run'];
 assert.equal(replayWorkshopExperiment(id,0,timer).done,false);
 assert.equal(replayWorkshopExperiment(id,0,[...timer,'reset','tick','tick','swap','run']).done,true);
 const handler=['identify','acknowledge','wake','finish','run'];
 assert.equal(replayWorkshopExperiment(id,2,handler).done,false);
 assert.equal(replayWorkshopExperiment(id,2,[...handler,'reset','finish','run']).done,true);
});
