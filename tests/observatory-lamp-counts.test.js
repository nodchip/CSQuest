import test from 'node:test';
import assert from 'node:assert/strict';
import {countTrials} from '../src/observatory-lamp-counts.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {lateRegionQuestGroups} from '../src/late-region-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('公平な番号、点灯の有無、点灯回数、最初に点灯する回の確率を比べる',()=>{
 assert.deepEqual(countTrials.uniform.run([0]).plot.rows,[[1,'1/4'],[2,'1/4'],[3,'1/4'],[4,'1/4']]);
 assert.deepEqual(countTrials.bernoulli.run([1]).plot.rows,[[0,'3/4'],[1,'1/4']]);
 assert.deepEqual(countTrials.binomial.run([2]).plot.rows,[[0,'1/16'],[1,'4/16'],[2,'6/16'],[3,'4/16'],[4,'1/16']]);
 assert.deepEqual(countTrials.geometric.run([0]).plot.rows,[[1,'1/2'],[2,'1/4'],[3,'1/8'],[4,'1/16'],['5以上','1/16']]);
 assert.match(countTrials.geometric.run([1]).lines[0],/最初に点灯したのは１回目/);
});

test('すべての組で積を確かめ、共分散が零でも積が合わない例を区別する',()=>{
 const rows=countTrials.independent.run([1]).plot.joint;
 assert.deepEqual(rows.map(r=>r.counts),[[1,1],[1,1]]);
 const dependent=countTrials.dependent.run([2]);
 assert.deepEqual(dependent.plot.joint.map(r=>r.counts),[[0,1],[2,0],[0,1]]);
 assert.match(dependent.lines[0],/共分散は 0.*同時確率は０.*積は 1\/4/);
});

test('観測の二つの依頼のあとで開き、六つの場面で正答だけが進む',()=>{
 const id='observatory-lamp-counts';
 const visible=done=>unlockedQuestGroups(lateRegionQuestGroups('observatory',done,false),questGroupPlans.observatory,done).flatMap(group=>group.available).includes(id);
 assert.equal(visible(['observatory-cloud-model']),false);
 assert.equal(visible(['observatory-cloud-model','observatory-som-grid']),true);
 const trials=Object.values(countTrials);
 assert.equal(newEntrances[id].scenarios.length,trials.length);
 for(const [stage,trial] of trials.entries())for(const selection of [[],[0],[1],[2],[3],[0,1],[1,1]]){
  assert.equal(trial.run(selection).ok,checkNewEntrance(id,stage,selection));
 }
});
