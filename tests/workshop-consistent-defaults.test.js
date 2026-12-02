import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopConsistentDefaultsTrials} from '../src/workshop-consistent-defaults.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopConsistentDefaultsTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1,2,0]);
 assert.deepEqual(trials.defaultTests.run([trials.defaultTests.answer].flat()).plot.rows.map(r=>r[1]),["確認だけ","確認だけ","記録する","記録する"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-consistent-defaults';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='language-choices')?.available.includes(id)??false;
 assert.equal(visible(["workshop-parallel-workrooms"]),false);
 assert.equal(visible(["workshop-changing-language-needs"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopConsistentDefaultsTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-consistent-defaults";
 const trials=[[[["run"],"帳面を書き換えた いいえ"],[["order:name","run"],"並んだ札 灯り → 道"],[["action:write","run"],"帳面を書き換えた はい"],[["order:arrival","run"],"並んだ札 道 → 灯り"]],[[["run"],"行った仕事 確認だけ、並べ方 受付順"],[["order:name","run"],"行った仕事 確認だけ、並べ方 名前順"],[["action:write","order:skip","run"],"行った仕事 記録する、並べ方 受付順"],[["order:name","run"],"行った仕事 記録する、並べ方 名前順"]],[[["run"],"使える組 3組、省略して書き込む はい"],[["design:separate","run"],"使える組 4組、省略して書き込む いいえ"]],[[["run"],"帳面に残せること 確認した動き"],[["focus:ease","run"],"帳面に残せること 使う人の試験が必要"]]];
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
