import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {guideReadingPermissionsTrials} from '../src/guide-reading-permissions.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {lateRegionQuestGroups} from '../src/late-region-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=guideReadingPermissionsTrials;
 assert.equal(trials.factors.run([2,3,0,1]).plot.rows.length,4);
 assert.equal(trials.critique.run([0]).ok,false);
 assert.match(trials.oracle.run([0]).lines[0],/結論を出さず/);
 assert.equal(trials.physical.run([0]).ok,false);
 assert.match(trials.digital.run([1]).lines[0],/新しい複製/);
 assert.equal(trials.contexts.run([1]).ok,false);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='guide-reading-permissions';
 const visible=done=>unlockedQuestGroups(lateRegionQuestGroups('guide',done,false),questGroupPlans.guide,done).find(group=>group.id==='local-44')?.available.includes(id)??false;
 assert.equal(visible(["guide-license-choices"]),false);
 assert.equal(visible(["guide-license-choices","guide-open-repair"]),true);
 assert.equal(newEntrances[id].scenarios.length,7);
 Object.values(guideReadingPermissionsTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="guide-reading-permissions";
 const trials=[[[["run"],"古い道の説明を検討する批評のため"],[["book:original","run"],"作者が書いた旅の物語"],[["book:passage","run"],"本の中心になる地図は別"],[["book:readers","run"],"新しい本で用が済む人"]],[[["run"],"批評で見た文を確かめられた"],[["guest:travel","run"],"一節からは全体の道順が分からない"],[["plan:large","run"],"もとの本の道順をほとんど読める"]],[[["reading:general","run"],"どの指示も自由に写せるとは書かれていない"],[["reading:case","run"],"この使い方を調べたと読める"]],[[["run"],"渡し終えた後にある本 1冊"],[["method:copy","run"],"写しが一冊増えた"]],[[["run"],"新しい写しは作らなかった"],[["method:copy","run"],"相手の石に写しを作った"]],[[["run"],"別の石にできた歌の写し"],[["record:tools","run"],"道具を使い続ける約束"]],[[["run"],"出典だけでは使う条件を満たしたか分からない"],[["record:bound","run"],"許しや利用の条件をどう確認したかを読める"]]];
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
