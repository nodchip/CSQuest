import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {guideInventionPolicyTrials} from '../src/guide-invention-policy.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {lateRegionQuestGroups} from '../src/late-region-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=guideInventionPolicyTrials;
 assert.equal(trials.philosophy.run([1]).ok,false);
 assert.equal(trials.constitutional.run([2,0,1]).plot.rows.length,4);
 assert.equal(trials.constitutional.run([0,2,1]).ok,false);
 assert.match(trials.patent.run([2]).lines[0],/容易に考えられるか/);
 assert.equal(trials.example.run([1]).ok,false);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='guide-invention-policy';
 const visible=done=>unlockedQuestGroups(lateRegionQuestGroups('guide',done,false),questGroupPlans.guide,done).find(group=>group.id==='local-40')?.available.includes(id)??false;
 assert.equal(visible(["guide-civic-review","guide-network-access"]),false);
 assert.equal(visible(["guide-civic-review","guide-network-access","guide-rights-exhibit"]),true);
 assert.equal(newEntrances[id].scenarios.length,6);
 Object.values(guideInventionPolicyTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="guide-invention-policy";
 const trials=[[[["run"],"図を読める工房 1軒"],[["policy:funded","run"],"町の共同の財布から出る費用 12"],[["policy:shared","run"],"職人が受け取る銅貨 0"]],[[["run"],"何のために一定の期間だけ"],[["sheet:art","run"],"絵や文の写しを配れる人"],[["sheet:gear","run"],"比べる古い道具と認める範囲"]],[[["run"],"学校の手習いで一部を写してよい"],[["town:hill","run"],"手習いに配る前にも窓口"]],[[["run"],"名前の違いしか"],[["design:draft","run"],"別の職人が作れる説明がない"],[["design:drawn","run"],"古い道具と比べて独自の工夫か"]],[[["run"],"帳面を合わせる決まり"],[["filing:ordinary","run"],"机の動きの工夫は示していない"],[["filing:mechanism","run"],"認める条件はまだすべて調べていない"]],[[["run"],"図を読める工房 0軒"],[["scope:paid","run"],"すぐに改良を始められる工房 2軒"],[["scope:open","run"],"すぐに改良を始められる工房 4軒"]]];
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
