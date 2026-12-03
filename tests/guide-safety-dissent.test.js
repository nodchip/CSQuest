import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {guideDissentTrials} from '../src/guide-safety-dissent.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {lateRegionQuestGroups} from '../src/late-region-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('利害と緊急性で経路を区別し、一律の保護を選ばない',()=>{
 const trials=guideDissentTrials;
 assert.equal(trials.observed.run([1]).ok,false);
 assert.equal(trials.paths.run([1,2,0]).ok,true);
 assert.equal(trials.paths.run([1,0,2]).ok,false);
 assert.equal(trials.urgent.run([2]).ok,true);
 assert.equal(trials.protections.run([0]).ok,false);
 assert.equal(trials.protections.run([1]).ok,true);
 assert.equal(trials.safeguard.run([0]).ok,true);
});

test('掲示と公開判断を終えて開き、六場面で判定が一致する',()=>{
 const id='guide-safety-dissent';
 const visible=done=>unlockedQuestGroups(lateRegionQuestGroups('guide',done,false),questGroupPlans.guide,done).flatMap(group=>group.available).includes(id);
 assert.equal(visible(['guide-public-notices']),false);
 assert.equal(visible(['guide-public-notices','guide-release-quality']),true);
 assert.equal(newEntrances[id].scenarios.length,6);
 Object.values(guideDissentTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],[0,1],[1,2,0],[1,0,2],[0,1,1]])assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice));
 });
});

test('trial results determine advancement',()=>{
 const id="guide-safety-dissent";
 const trials=[[[["entry:motive","run"],"誰が何をしたかを示す控えがない"],[["entry:lamp","run"],"どの時刻の表示と控えを比べるか分かる"]],[[["run"],"灯りを止め、いつの表示か確かめる"],[["case:afraid","desk:afraid","run"],"事情を預けた人を明かす範囲"],[["case:unseen","desk:unseen","run"],"扱う条件に照らして相談できる"]],[[["run"],"混んでいる場所に「空き」と出た"],[["plan:board","run"],"当番がいまの混み方を知らせた"]],[[["run"],"誰が名前を読むかは分からないまま"],[["plan:scope","run"],"この相談に合う窓口"]],[[["run"],"知らなくてよい係にも広がる"],[["plan:none","run"],"混んだ時に何が出たか伝わらない"],[["plan:limits","run"],"必要な点検の係にだけ届く"]],[[["run"],"残る準備と日取りを一緒に決められる"],[["problem:report","run"],"控えが外れた理由は分からない"],[["path:inspect","run"],"点検係が元の控えを見て、条件を確認できる"]]];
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
