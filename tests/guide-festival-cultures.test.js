import test from 'node:test';
import assert from 'node:assert/strict';
import {guideFestivalCulturesTrials} from '../src/guide-festival-cultures.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {lateRegionQuestGroups} from '../src/late-region-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=guideFestivalCulturesTrials;
 assert.deepEqual(Object.values(trials).map(trial=>trial.answer),[0,1,2,1,0]);
 const dates=trials.timing.run([0]).plot.rows;
 assert.equal(dates.length,4);
 assert.equal(dates[0][1],'東の町');
 assert.match(dates[0][2],/04\/04.*08:30/);
 assert.match(dates[1][2],/04\/04.*08:30/);
 assert.match(dates[2][2],/04\/03.*16:30/);
 assert.match(dates[3][2],/03\/04.*16:30/);
 assert.equal(trials.timing.run([1]).ok,false);
 assert.match(trials.format.run([1]).lines[0],/4月5日か5月4日か/);
 assert.match(newEntrances['guide-festival-cultures'].lesson,/UTC.*東京とロサンゼルス/);
 assert.match(trials.context.run([2]).lines[0],/本人の希望/);
 assert.match(trials.voices.run([1]).lines[0],/意見を設計に/);
 assert.match(trials.decision.run([0]).lines[0],/地域の中の違い/);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='guide-festival-cultures';
 const visible=done=>unlockedQuestGroups(lateRegionQuestGroups('guide',done,false),questGroupPlans.guide,done).find(group=>group.id==='local-60')?.available.includes(id)??false;
 assert.equal(visible(["guide-structural-routes"]),false);
 assert.equal(visible(["guide-structural-routes","guide-computing-contributors"]),true);
 assert.equal(newEntrances[id].scenarios.length,5);
 Object.values(guideFestivalCulturesTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
