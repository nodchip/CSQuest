import test from 'node:test';
import assert from 'node:assert/strict';
import {threeShelfGrowthCases} from '../src/workshop-read-one-shelf-half-the-shelves-or-all-of-them.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=threeShelfGrowthCases;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0,2]);
 assert.deepEqual(trials.shelfCounts.run([trials.shelfCounts.answer].flat()).plot.rows.map(r=>r[3]),[1,6,64]);
 assert.deepEqual(trials.moreShelves.run([trials.moreShelves.answer].flat()).plot.rows.map(r=>r[1]),["枠の位置が既知で1回読む","半分にするのを残り1枠まで続ける","各枠を順に一度ずつ読む"]);
 assert.deepEqual(trials.indexCost.run([trials.indexCost.answer].flat()).plot.rows.map(r=>r[1]),["直接読む","番号の比較から候補を半分にする","分かる手掛かりがなければ順に確認"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-read-one-shelf-half-the-shelves-or-all-of-them';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='compare-the-cost-of-solving-the-problem')?.available.includes(id)??false;
 assert.equal(visible(["workshop-save-two-rows-or-keep-the-whole-ribbon-grid"]),false);
 assert.equal(visible(["workshop-put-a-ceiling-and-a-floor-on-work"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(threeShelfGrowthCases).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
