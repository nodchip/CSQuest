import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {guideModerationTrials} from '../src/guide-public-notices.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {lateRegionQuestGroups} from '../src/late-region-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('批判・個人の記録・異議を区別し、確認と説明を順に進める',()=>{
 const trials=guideModerationTrials;
 assert.equal(trials.opinion.run([0]).ok,false);
 assert.equal(trials.narrow.run([0]).ok,true);
 assert.equal(trials.context.run([1]).ok,false);
 assert.equal(trials.procedure.run([1,0,3,2]).ok,true);
 assert.equal(trials.procedure.run([1,3,0,2]).ok,false);
 assert.equal(trials.responsibility.run([1]).ok,true);
 assert.equal(trials.appeal.run([0]).ok,true);
 assert.equal(trials.appeal.run([2]).ok,false);
});

test('集まりと調査を終えた後に開き、七場面で判定を照合する',()=>{
 const id='guide-public-notices';
 const visible=done=>unlockedQuestGroups(lateRegionQuestGroups('guide',done,false),questGroupPlans.guide,done).flatMap(group=>group.available).includes(id);
 assert.equal(visible(['guide-privacy-context']),false);
 assert.equal(visible(['guide-privacy-context','guide-research-privacy']),true);
 assert.equal(newEntrances[id].scenarios.length,7);
 Object.values(guideModerationTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],[0,1],[1,0,3,2],[1,3,0,2],[1,0,3,1]])assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice));
 });
});

test('trial results determine advancement',()=>{
 const id="guide-public-notices";
 const trials=[[[["run"],"意見は外されて読めない"],[["plan:open","run"],"橋を使うお金を少し減らしてほしい"],[["speaker:keep","run"],"橋を直すために今のお金が必要だ"]],[[["run"],"西の宿の二階"],[["plan:none","run"],"この札は読めない"],[["plan:narrow","run"],"宿の場所だけ外した理由と相談先"]],[[["run"],"同じ言葉だけでは何の話か決まらない"],[["read:more","run"],"会の締めを知らせていた"],[["place:door","run"],"入り口を確認する仕事を頼んでいた"]],[[["reply","run"],"札がまだ確認されていない"],[["inspect","reply","run"],"外した理由と相談先を知らせた"],[["appeal","run"],"別の係が異議と元の札を見比べた"]],[[["report:clear","run"],"その札を書いた町の係"],[["notice:host","report:vague","run"],"まずどの札を確かめるか尋ねる"],[["report:clear","run"],"札を確認し、理由を添えて返事する"]],[[["run"],"会を終える知らせは外れたまま"],[["plan:learn","run"],"会を終える知らせが掲示に戻った"]],[[["run"],"外した札は4枚減った"],[["record:voices","run"],"どの相談が届きにくかったか"]]];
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
