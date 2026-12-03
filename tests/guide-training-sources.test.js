import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {guideTrainingSourcesTrials} from '../src/guide-training-sources.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {lateRegionQuestGroups} from '../src/late-region-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=guideTrainingSourcesTrials;
 assert.equal(trials.provenance.run([0]).ok,false);
 assert.equal(trials.permission.run([0]).plot.rows.length,4);
 assert.equal(trials.stages.run([2]).plot.rows.length,3);
 assert.match(trials.law.run([0]).lines[0],/概要/);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='guide-training-sources';
 const visible=done=>unlockedQuestGroups(lateRegionQuestGroups('guide',done,false),questGroupPlans.guide,done).find(group=>group.id==='local-46')?.available.includes(id)??false;
 assert.equal(visible(["guide-reading-permissions"]),false);
 assert.equal(visible(["guide-reading-permissions","guide-source-review"]),true);
 assert.equal(newEntrances[id].scenarios.length,6);
 Object.values(guideTrainingSourcesTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="guide-training-sources";
 const trials=[[[["run"],"飾ってあるだけでは見本に使えるか決まらない"],[["image:lesson","run"],"絵師の署名と見本用の約束がある"],[["image:diary","run"],"旅人の名前と出歩いた道"],[["image:release","run"],"絵師の署名と公開用の約束がある"]],[[["run"],"この仕事に使ってよいか作者に確かめる"],[["image:lesson","run"],"預かった約束の範囲に入る"],[["task:share","run"],"この仕事に使ってよいか作者に確かめる"],[["image:release","run"],"預かった約束の範囲に入る"]],[[["run"],"どこから受け取り"],[["step:practice","run"],"作者との約束で見本にできるか"],[["step:publish","run"],"配ってよいか"]],[[["run"],"橋の絵を配ってよいか調べていない"],[["plan:examine","run"],"使う条件を絵師に尋ねた"],[["plan:replace","run"],"作り直した橋と元の絵を比べられる"]],[[["run"],"今の仕事で町が知りたいことを読める"],[["town:tools","run"],"もう一方の条件も別に確かめる"],[["record:tools","run"],"今の仕事で町が知りたいことを読める"]],[[["run"],"理由や自分の絵の扱いを話す相手が分からない"],[["explain:with","run"],"自分の絵の扱いと相談先が分かる"]]];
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
