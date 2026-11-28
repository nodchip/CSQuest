import test from 'node:test';
import assert from 'node:assert/strict';
import {routeBeamAndBidirectionalCases} from '../src/workshop-keep-two-route-candidates-until-the-searches-meet.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=routeBeamAndBidirectionalCases;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2,1]);
 assert.deepEqual(trials.maintain.run([trials.maintain.answer].flat()).plot.rows.map(r=>r[3]),["今までの道の手前の場所を記録済み","値を3へ下げ、手前の場所と優先順位も更新","待機列に残っていれば取り出した時に古い値と判断"]);
 assert.deepEqual(trials.beam.run([trials.beam.answer].flat()).plot.rows.map(r=>r[2]),["先のないXで終了","BからMを経由してG。費用4","BからMを経由してG。費用4"]);
 assert.deepEqual(trials.twoEnds.run([trials.twoEnds.answer].flat()).plot.rows.map(r=>r[2]),["AからX、BからM、CからN","MとNの手前も、入ってくる辺から調べる"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-keep-two-route-candidates-until-the-searches-meet';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='find-a-solution-in-a-space-of-possibilities')?.available.includes(id)??false;
 assert.equal(visible(["workshop-choose-which-unmarked-trail-to-examine-next"]),false);
 assert.equal(visible(["workshop-choose-a-distance-estimate-that-will-not-hide-a-cheaper-path"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(routeBeamAndBidirectionalCases).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
