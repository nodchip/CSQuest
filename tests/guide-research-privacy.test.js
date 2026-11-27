import test from 'node:test';
import assert from 'node:assert/strict';
import {guideResearchPrivacyTrials} from '../src/guide-research-privacy.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {lateRegionQuestGroups} from '../src/late-region-quest-groups.js';

test('対象の三制度と研究の三原則を照合し、無条件の適用と例外を区別する',()=>{
 const trials=guideResearchPrivacyTrials;
 assert.equal(trials.jurisdictions.run([2,0,1]).ok,true);
 assert.equal(trials.jurisdictions.run([2,1,0]).ok,false);
 assert.equal(trials.rights.run([1]).ok,false);
 assert.equal(trials.health.run([1]).ok,false);
 assert.equal(trials.ai.run([1]).ok,true);
 assert.equal(trials.ai.run([0]).ok,false);
 assert.deepEqual(trials.belmont.run([1,0,2]).plot.rows.map(row=>row[0]),['人格の尊重','善行','正義']);
});

test('集まりの記録を調べた後に開き、七場面で判定を照合する',()=>{
 const id='guide-research-privacy';
 const visible=done=>lateRegionQuestGroups('guide',done,false).find(x=>x.id==='local-22').available.includes(id);
 assert.equal(visible([]),false);
 assert.equal(visible(['guide-privacy-context']),true);
 assert.equal(newEntrances[id].scenarios.length,7);
 Object.values(guideResearchPrivacyTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],[0,1],[1,0,2],[2,0,1],[2,1,0]])assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice));
 });
});
