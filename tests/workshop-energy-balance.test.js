import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopEnergyBalanceTrials} from '../src/workshop-energy-balance.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopEnergyBalanceTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2,1]);
 assert.deepEqual(trials.power.run([1]).plot.rows.map(r=>r[3]),['600','480','720']);
 assert.deepEqual(trials.carbon.run([0]).plot.rows.map(r=>r[3]),['0.017','0.040','0.020']);
 assert.deepEqual(trials.work.run([2]).plot.rows.map(r=>r.slice(1)),[['追加なし','46275回の比較','50件'],['1000件を登録','50回の検索','同じ50件']]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-energy-balance';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='low-level-craft')?.available.includes(id)??false;
 assert.equal(visible(["workshop-branching-machine"]),false);
 assert.equal(visible(["workshop-reused-call-frames"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopEnergyBalanceTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-energy-balance";
 const trials=[[[["run"],"使った水 600"],[["wheel:quick","run"],"使った水 480"],[["wheel:strong","run"],"使った水 720"]],[[["run"],"川に戻る濁り 6"],[["wheel:quick","intake:muddy","run"],"川に戻る濁り 14.4"],[["intake:clear","run"],"川に戻る濁り 4.8"]],[[["run"],"袋を見比べた回数 901"],[["method:book","run"],"帳面に書いた件数 1000、帳面で探した回数 1"],[["method:scan","count:many","run"],"袋を見比べた回数 46275"],[["method:book","run"],"帳面に書いた件数 1000、帳面で探した回数 50"]],[[["run"],"ひけた袋 1袋"],[["scope:run","batch:full","run"],"同じ仕事として比べられる はい"],[["scope:build","run"],"道具を作るときの記録 別の調べが必要"]]];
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
