import test from 'node:test';
import assert from 'node:assert/strict';
import {guideReleaseQualityTrials} from '../src/guide-release-quality.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {lateRegionQuestGroups} from '../src/late-region-quest-groups.js';

test('失敗した条件を区別し、案内を維持する二つの対応を受け入れる',()=>{
 const trials=guideReleaseQualityTrials;
 assert.deepEqual(trials.evidence.run([2]).plot.rows,[['通信が続いた',42,0],['途中で記録が途切れた',20,1]]);
 assert.equal(trials.evidence.run([0]).ok,false);
 assert.equal(trials.evidence.run([1]).ok,false);
 assert.equal(trials.release.run([0]).ok,true);
 assert.equal(trials.release.run([1]).ok,true);
 assert.equal(trials.release.run([2]).ok,false);
 assert.equal(trials.law.run([1,2,0]).ok,true);
 assert.equal(trials.law.run([2,1,0]).ok,false);
});

test('掲示の依頼を終えて開き、七場面で判定を照合する',()=>{
 const id='guide-release-quality';
 const visible=done=>lateRegionQuestGroups('guide',done,false).find(x=>x.id==='local-24').available.includes(id);
 assert.equal(visible([]),false);
 assert.equal(visible(['guide-public-notices']),true);
 assert.equal(newEntrances[id].scenarios.length,7);
 Object.values(guideReleaseQualityTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],[0,1],[2,1,0],[1,2,0],[1,2,1]])assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice));
 });
});
