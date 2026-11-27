import test from 'node:test';
import assert from 'node:assert/strict';
import {guideAccessWorkshopTrials} from '../src/guide-access-workshop.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {lateRegionQuestGroups} from '../src/late-region-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=guideAccessWorkshopTrials;
 assert.deepEqual(Object.values(trials).map(trial=>trial.answer),[2,0,[0,2,3],1,0]);
 assert.equal(trials.classroom.run([2]).plot.rows.length,3);
 assert.match(trials.laboratory.run([0]).lines[0],/やり直せる/);
 const partial=trials.prototype.run([0]);
 assert.equal(partial.ok,false);
 assert.deepEqual(partial.plot.rows.map(row=>row[1]),['成功','障壁あり','障壁あり']);
 assert.deepEqual(trials.prototype.run([3,2,0]).plot.rows.map(row=>row[1]),['成功','成功','成功']);
 assert.equal(trials.prototype.run([0,1,2,3]).ok,false);
 assert.match(trials.evidence.run([1]).lines[0],/補助道具や環境/);
 assert.match(trials.process.run([0]).lines[0],/公開後/);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='guide-access-workshop';
 const visible=done=>unlockedQuestGroups(lateRegionQuestGroups('guide',done,false),questGroupPlans.guide,done).find(group=>group.id==='local-54')?.available.includes(id)??false;
 assert.equal(visible(["guide-attention-consent"]),false);
 assert.equal(visible(["guide-attention-consent","guide-identity-registration"]),true);
 assert.equal(newEntrances[id].scenarios.length,5);
 Object.values(guideAccessWorkshopTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
