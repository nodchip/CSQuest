import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopSwappableToolsTrials} from '../src/workshop-swappable-tools.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopSwappableToolsTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2,1]);
 const rows=trials.base.run([1]).plot.rows;
 assert.equal(rows.length,4);
 assert.ok(rows.every(r=>r[3]===r[4]&&r[5]===r[6]));
 assert.deepEqual(trials.order.run([0]).plot.rows.map(r=>r.slice(1)),[['青い灯火','青い灯火'],['青い灯火','灯火']]);
 assert.deepEqual(rows.map(r=>r[5]),['記録なし','記録なし','灯火、灯火','青い灯火、青い灯火']);
 assert.deepEqual(trials.swap.run([2]).plot.rows.map(r=>r.slice(1)),[['青い灯火','青い灯火'],['赤い灯火','赤い灯火'],['油切れ','2回']]);
 assert.match(trials.tradeoff.run([1]).plot.rows[1][1],/RedLantern、RecordedRedLantern/);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-swappable-tools';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='object-design')?.available.includes(id)??false;
 assert.equal(visible(["workshop-shared-promises"]),false);
 assert.equal(visible(["workshop-labeled-lamps"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopSwappableToolsTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
