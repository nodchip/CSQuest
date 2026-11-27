import test from 'node:test';
import assert from 'node:assert/strict';
import {guideEthicalLensTrials} from '../src/guide-ethical-lenses.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {lateRegionQuestGroups} from '../src/late-region-quest-groups.js';

test('人数の合計と届きにくい地区の割合で異なる案になる',()=>{
 const effects=guideEthicalLensTrials.effects;
 const fairness=guideEthicalLensTrials.fairness;
 assert.deepEqual(effects.run([0]).plot.rows.map(row=>row.at(-1)),[24,22,17]);
 assert.deepEqual(fairness.run([1]).plot.rows.map(row=>row.slice(1)),[['90％','60％','60％'],['70％','80％','70％'],['45％','80％','45％']]);
 assert.notEqual(effects.answer,fairness.answer);
 assert.equal(guideEthicalLensTrials.justify.run([0]).ok,true);
 assert.equal(guideEthicalLensTrials.justify.run([1]).ok,true);
 assert.equal(guideEthicalLensTrials.justify.run([2]).ok,false);
});

test('地区との相談のあとに開き、七場面で二つの判定を照合する',()=>{
 const id='guide-ethical-lenses';
 const available=done=>lateRegionQuestGroups('guide',done,false).find(group=>group.id==='local-14').available.includes(id);
 assert.equal(available([]),false);
 assert.equal(available(['guide-community-notices']),true);
 assert.equal(newEntrances[id].scenarios.length,7);
 Object.values(guideEthicalLensTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],[0,1],[1,0,2],[0,2,1],[1,1,2]])assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice));
 });
});
