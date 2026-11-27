import test from 'node:test';
import assert from 'node:assert/strict';
import {guideWorkConditionsTrials} from '../src/guide-work-conditions.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {lateRegionQuestGroups} from '../src/late-region-quest-groups.js';

test('相談を要する行為と、使う人に合わせた調整を選べる',()=>{
 const trials=guideWorkConditionsTrials;
 assert.equal(trials.patterns.run([2,0,1]).ok,true);
 assert.equal(trials.patterns.run([2,0,3]).ok,false);
 assert.equal(trials.assistance.run([1]).ok,true);
 assert.equal(trials.assistance.run([0]).ok,false);
 assert.equal(trials.posture.run([2]).ok,true);
 assert.deepEqual(trials.light.run([1]).plot.rows.map(row=>row[0]),['表示を長く読む','札を続けて選ぶ','手元の記録を読む']);
});

test('懸念の依頼を終えて開き、六場面で判定を照合する',()=>{
 const id='guide-work-conditions';
 const visible=done=>lateRegionQuestGroups('guide',done,false).find(x=>x.id==='local-26').available.includes(id);
 assert.equal(visible([]),false);
 assert.equal(visible(['guide-safety-dissent']),true);
 assert.equal(newEntrances[id].scenarios.length,6);
 Object.values(guideWorkConditionsTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],[0,1],[2,0,1],[2,0,3],[0,0,1]])assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice));
 });
});
