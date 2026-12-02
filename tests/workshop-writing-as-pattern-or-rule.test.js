import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopWritingAsPatternOrRuleTrials} from '../src/workshop-writing-as-pattern-or-rule.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopWritingAsPatternOrRuleTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1,2,1]);
 assert.deepEqual(trials.replacing.run([trials.replacing.answer].flat()).plot.rows.map(r=>r[1]),["04 / lamp","12 / map","lamp-4","lamp-04-extra"]);
 assert.deepEqual(trials.interpreting.run([trials.interpreting.answer].flat()).plot.rows.map(r=>r[2]),["6","11"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-writing-as-pattern-or-rule';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='advanced-constructs')?.available.includes(id)??false;
 assert.equal(visible(["workshop-two-character-tools"]),false);
 assert.equal(visible(["workshop-modelled-machines"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopWritingAsPatternOrRuleTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-writing-as-pattern-or-rule";
 const trials=[[[["run"],"品名 灯り、番号 04"],[["card:map","run"],"品名 地図、番号 12"],[["card:short","run"],"札の形 合わない"],[["card:extra","run"],"札の形 合わない"]],[[["run"],"写した札 04・灯り"],[["card:map","run"],"写した札 12・地図"],[["card:extra","run"],"変更した いいえ"]],[[["run"],"帳面に出たもの 棚の数に2を足す"],[["mode:calculate","run"],"帳面に出たもの 6"],[["stock:nine","run"],"帳面に出たもの 11"]],[[["run"],"確かめた結果 この仕事に数の計算は使わない"],[["tool:sort","run"],"確かめた結果 04・灯り"],[["task:increase","tool:add","run"],"確かめた結果 6"]]];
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
