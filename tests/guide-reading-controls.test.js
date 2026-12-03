import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {guideReadingControlsTrials} from '../src/guide-reading-controls.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {lateRegionQuestGroups} from '../src/late-region-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=guideReadingControlsTrials;
 assert.equal(trials.controls.run([2,0,3,1]).plot.rows.length,4);
 assert.equal(trials.evaluation.run([1]).ok,false);
 assert.equal(trials.interests.run([1]).plot.rows.length,3);
 assert.match(trials.law.run([0]).lines[0],/技術・サービス/);
 assert.match(trials.response.run([1]).lines[0],/マラケシュ条約/);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='guide-reading-controls';
 const visible=done=>unlockedQuestGroups(lateRegionQuestGroups('guide',done,false),questGroupPlans.guide,done).find(group=>group.id==='local-48')?.available.includes(id)??false;
 assert.equal(visible(["guide-training-sources"]),false);
 assert.equal(visible(["guide-training-sources","guide-cross-border-rights"]),true);
 assert.equal(newEntrances[id].scenarios.length,6);
 Object.values(guideReadingControlsTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="guide-reading-controls";
 const trials=[[[["run"],"正しく買った人も開けない"],[["rule:mark","run"],"誰が本を配ったかまでは分からない"],[["rule:copy","run"],"保存用の写しも使えない"],[["rule:town","run"],"旅に出ると"]],[[["run"],"写しを渡したかの手がかり"],[["record:handoff","run"],"誰が写したかはまだ分からない"],[["record:disputed","run"],"確認できる窓口"]],[[["run"],"勝手に渡された時"],[["wish:reader","run"],"別の板でも読み続けられる"],[["wish:library","run"],"貸出や保存に許された控え"]],[[["run"],"閉めた後に誰が直すか"],[["promise:caretaker","run"],"困った時の窓口がある"],[["promise:open","run"],"本を直す人は決まらない"]],[[["run"],"別の板で開けるか"],[["permit:format","run"],"対象と期間を確かめる"],[["permit:other","run"],"その町の決まり"]],[[["run"],"旅先で読める版と条件"],[["case:large","run"],"受け取れる人"],[["case:outage","run"],"続けて読める版"]]];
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
