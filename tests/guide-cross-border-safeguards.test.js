import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {guideCrossBorderSafeguardsTrials} from '../src/guide-cross-border-safeguards.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {lateRegionQuestGroups} from '../src/late-region-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=guideCrossBorderSafeguardsTrials;
 assert.deepEqual(Object.values(trials).map(trial=>trial.answer),[1,0,2,1,0]);
 assert.equal(trials.territory.run([1]).plot.rows.length,4);
 assert.equal(trials.territory.run([0]).ok,false);
 assert.match(trials.territory.run([1]).lines[0],/第3条1項.*第3条2項/);
 assert.match(trials.examples.run([2]).lines[0],/支払を求める場合だけ/);
 assert.match(trials.transfers.run([2]).lines[0],/十分性認定/);
 assert.equal(trials.transfers.run([0]).ok,false);
 assert.match(trials.cooperation.run([1]).lines[0],/ブダペスト条約/);
 assert.equal(trials.action.run([0]).plot.rows.length,3);
 assert.match(trials.action.run([0]).lines[0],/通知、保全、移転、捜査/);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='guide-cross-border-safeguards';
 const visible=done=>unlockedQuestGroups(lateRegionQuestGroups('guide',done,false),questGroupPlans.guide,done).find(group=>group.id==='local-66')?.available.includes(id)??false;
 assert.equal(visible(["guide-access-law","guide-workplace-safeguards"]),false);
 assert.equal(visible(["guide-access-law","guide-workplace-safeguards","guide-release-safeguards"]),true);
 assert.equal(newEntrances[id].scenarios.length,5);
 Object.values(guideCrossBorderSafeguardsTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="guide-cross-border-safeguards";
 const trials=[[[["run"],"保管する場所が外でも確かめる"],[["work:offer","run"],"案内の相手が町にいるので確かめる"],[["work:visit","run"],"足取りを調べる場所が町の中"],[["work:heritage","run"],"町の出身だというだけでは"]],[[["run"],"掲示を読めるだけでは相手が決まらない"],[["place:target","run"],"町の人を申し込みの相手にしている"],[["fee:pay","run"],"帳面の決まりを確かめる"]],[[["run"],"別の組合には渡さない"],[["owner:other","run"],"渡してよい条件、保管の約束を別に確かめる"]],[[["request:send","run"],"正式な窓口と頼んだ人の権限が分からない"],[["sender:office","request:hold","run"],"外へは渡さない"],[["request:send","run"],"渡せる範囲と別の手続き"]],[[["run"],"まだ相談先を知らない"],[["plan:separate","run"],"必要な相談先を先に聞けた"]]];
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
