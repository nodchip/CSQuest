import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopHowMuchMoreWorkTrials} from '../src/workshop-how-much-more-work.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopHowMuchMoreWorkTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2,1]);
 assert.deepEqual(trials.growth.run([trials.growth.answer].flat()).plot.rows.map(r=>r[1]),["8","16","32","64"]);
 assert.deepEqual(trials.growth.run([trials.growth.answer].flat()).plot.rows.map(r=>r[2]),["4","5","6","7"]);
 assert.deepEqual(trials.growth.run([trials.growth.answer].flat()).plot.rows.map(r=>r[3]),["28","120","496","2016"]);
 assert.deepEqual(trials.doubling.run([trials.doubling.answer].flat()).plot.rows.map(r=>r[3]),["入力の数に比例","倍になるごとに比較を一回追加","入力の数の二乗の桁に増える"]);
 assert.deepEqual(trials.extremes.run([trials.extremes.answer].flat()).plot.rows.map(r=>r[1]),["1","32","64"]);
 assert.deepEqual(trials.extremes.run([trials.extremes.answer].flat()).plot.rows.map(r=>r[2]),["6","1","7"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-how-much-more-work';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='trust-the-workshop-copy')?.available.includes(id)??false;
 assert.equal(visible(["workshop-follow-the-cycles"]),false);
 assert.equal(visible(["workshop-the-work-that-cannot-be-shared"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopHowMuchMoreWorkTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-how-much-more-work";
 const trials=[[[["run"],"順番 8回"],[["size:64","run"],"半分ずつ 7回"]],[[["run"],"すべての二冊組 496組"],[["size:64","run"],"すべての二冊組 2016組"]],[[["run"],"調べた本 2"],[["way:binary","run"],"調べた回数 6回"],[["volume:middle","run"],"調べた回数 1回"],[["volume:absent","run"],"棚にない"]],[[["run"],"棚を整える時間 0拍"],[["shelf:untidy","run"],"棚を整える時間 8拍"],[["way:linear","run"],"見積り 2拍"]]];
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
