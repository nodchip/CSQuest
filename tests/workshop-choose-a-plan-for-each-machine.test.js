import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopChooseAPlanForEachMachineTrials} from '../src/workshop-choose-a-plan-for-each-machine.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopChooseAPlanForEachMachineTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2,1]);
 assert.deepEqual(trials.goals.run([trials.goals.answer].flat()).plot.rows.map(r=>r[0]),["時刻どおりに制御する小さな装置","持ち運ぶ道具","多くの人が使う受付"]);
 assert.deepEqual(trials.deadlines.run([trials.deadlines.answer].flat()).plot.rows.map(r=>r[2]),["5","3","2"]);
 assert.deepEqual(trials.deadlines.run([trials.deadlines.answer].flat()).plot.rows.map(r=>r[3]),["超える","守る","守る"]);
 assert.deepEqual(trials.mobile.run([trials.mobile.answer].flat()).plot.rows.map(r=>r[3]),["合う","合う","合わない"]);
 assert.deepEqual(trials.mobile.run([trials.mobile.answer].flat()).plot.rows.map(r=>r[1]),["8単位","4単位","1単位"]);
 assert.deepEqual(trials.tradeoffs.run([trials.tradeoffs.answer].flat()).plot.rows.map(r=>r[0]),["受付の混雑","いくつかの用途で同じ道具を使う","検査や故障への備えに時間を使う"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-choose-a-plan-for-each-machine';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='tools-under-one-operating-system')?.available.includes(id)??false;
 assert.equal(visible(["workshop-an-operating-system-between-tools"]),false);
 assert.equal(visible(["workshop-the-same-system-in-different-places"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopChooseAPlanForEachMachineTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-choose-a-plan-for-each-machine";
 const trials=[[[["run"],"約束 水を4拍以内に届ける"],[["place:lamp","run"],"約束 合図から1拍以内に点ける"],[["place:gate","run"],"約束 通し札を確かめて荷を渡す"]],[[["advance","advance","advance","advance","advance","run"],"水を届けた拍 5"],[["prioritize","advance","advance","advance","run"],"水を届けた拍 3"],[["separate","advance","advance","run"],"水を届けた拍 2"]],[[["run"],"待つ間に使った油 8目盛り"],[["rest:light","run"],"待つ間に使った油 4目盛り"],[["rest:deep","run"],"合図には間に合わない"]],[[["run"],"札を確かめて渡した数 2件"],[["desk:two","run"],"札を確かめて渡した数 3件"],[["desk:skip","run"],"通し札なしで渡した数 1件"]]];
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
