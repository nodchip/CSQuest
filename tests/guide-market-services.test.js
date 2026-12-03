import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {guideMarketServicesTrials} from '../src/guide-market-services.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {lateRegionQuestGroups} from '../src/late-region-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=guideMarketServicesTrials;
 assert.deepEqual(Object.values(trials).map(trial=>trial.answer),[1,0,2,1,0,2]);
 assert.equal(trials.compare.run([1]).plot.caption,'書き出しを毎月使う場合の料金の比較');
 assert.deepEqual(trials.compare.run([1]).plot.rows.map(row=>row.slice(1,3)),[['12 枚','32 枚'],['18 枚','48 枚'],['20 枚','20 枚']]);
 assert.equal(trials.compare.run([0]).ok,false);
 assert.equal(trials.access.run([0]).plot.rows.length,4);
 assert.match(trials.rights.run([2]).lines[0],/改変や再配布/);
 assert.match(trials.incentives.run([1]).lines[0],/共同負担/);
 assert.match(trials.lifetime.run([0]).lines[0],/故障だけで意図は決まらず/);
 assert.match(trials.decide.run([2]).lines[0],/誰が費用を負担/);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='guide-market-services';
 const visible=done=>unlockedQuestGroups(lateRegionQuestGroups('guide',done,false),questGroupPlans.guide,done).find(group=>group.id==='local-48')?.available.includes(id)??false;
 assert.equal(visible(["guide-training-sources","guide-cross-border-rights"]),false);
 assert.equal(visible(["guide-training-sources","guide-cross-border-rights","guide-reading-controls"]),true);
 assert.equal(newEntrances[id].scenarios.length,6);
 Object.values(guideMarketServicesTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="guide-market-services";
 const trials=[[[["run"],"一番少ない額 12枚"],[["period:long","run"],"一番少ない額 20枚"]],[[["run"],"支払いの合計 0枚"],[["use:some","run"],"支払いの合計 12枚"],[["use:always","run"],"支払いの合計 48枚"]],[[["run"],"写しの差し替えと配布は許されていない"],[["terms:keep","run"],"直して配るには別の許し"],[["terms:free","run"],"希望の版に直して配れるとは限らない"]],[[["run"],"広告を出す店が払う"],[["income:dues","run"],"借りる工房が払う"],[["income:partners","run"],"誰がいつ修理するか"]],[[["run"],"部品の入手先"],[["report:updates","run"],"続けられない理由"],[["report:purchase","run"],"古い控えを持ち出せるか"]],[[["run"],"控えを出す月だけ払う 0枚"],[["work:write","run"],"月だけ払う 48枚"],[["work:collaborate","run"],"共同で書き換える条件が載っていない"]]];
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
