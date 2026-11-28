import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopChooseHowToGuardSharedDrawersTrials} from '../src/workshop-choose-how-to-guard-shared-drawers.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopChooseHowToGuardSharedDrawersTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1,2,0]);
 assert.deepEqual(trials.grain.run([trials.grain.answer].flat()).plot.rows.map(r=>r[2]),["2刻","4刻"]);
 assert.deepEqual(trials.tradeoff.run([trials.tradeoff.answer].flat()).plot.rows.map(r=>r[0]),["システム全体を守る鍵","対象ごとに鍵を持つ","比較交換で先頭を更新する"]);
 assert.deepEqual(trials.cas.run([trials.cas.answer].flat()).plot.rows.map(r=>r[1]),["通る","拒否"]);
 assert.deepEqual(trials.progress.run([trials.progress.answer].flat()).plot.rows.map(r=>r[0]),["更新の決まる時点","どの仕事が進むか","取り出した項目をいつ捨てるか"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-choose-how-to-guard-shared-drawers';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='work-together-without-losing-count')?.available.includes(id)??false;
 assert.equal(visible(["workshop-share-the-workbench-slots"]),false);
 assert.equal(visible(["workshop-reserve-the-last-item-once"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopChooseHowToGuardSharedDrawersTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
