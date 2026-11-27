import test from 'node:test';
import assert from 'node:assert/strict';
import {loanValidity,combinedWitnesses,gardenLoanTrials} from '../src/garden-loan-logic.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {lateRegionQuestGroups} from '../src/late-region-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('妥当な前件肯定と後件肯定の反例をすべての真理値で確認する',()=>{
 assert.deepEqual(loanValidity(),[['0,0',true,true],['0,1',true,false],['1,0',true,true],['1,1',true,true]]);
 assert.match(gardenLoanTrials.reverse.run([2]).lines[1],/¬Q と P→Q なら ¬P/);
});

test('二つの存在の証拠は一つとは限らず、全称から存在までの順を確認する',()=>{
 const items=[{name:'白',dry:true,tagged:false},{name:'緑',dry:false,tagged:true}];
 assert.deepEqual(combinedWitnesses(items),{dry:true,tagged:true,both:[]});
 assert.deepEqual(combinedWitnesses(items.concat({name:'青',dry:true,tagged:true})),{dry:true,tagged:true,both:['青']});
 assert.equal(gardenLoanTrials.witnessIntroduction.run([3,0,1]).ok,true);
 assert.equal(gardenLoanTrials.witnessIntroduction.run([3,0,2]).ok,false);
});

test('配達の条件を学んだあとに開き、七つの場面で推論を検査する',()=>{
 const id='garden-loan-logic';
 const visible=done=>unlockedQuestGroups(lateRegionQuestGroups('garden',done,false),questGroupPlans.garden,done).flatMap(group=>group.available).includes(id);
 const required=['garden-tile-proofs','garden-feast-counts'];
 assert.equal(visible(required),false);
 assert.equal(visible([...required,'garden-notice-logic']),true);
 const trials=Object.values(gardenLoanTrials);
 assert.equal(newEntrances[id].scenarios.length,trials.length);
 for(const [stage,trial] of trials.entries())for(const selection of [[],[0],[1],[2],[3],[0,1],[1,1],[2,0,3],[0,2,3],[3,0,1],[3,0,2]]){
  assert.equal(trial.run(selection).ok,checkNewEntrance(id,stage,selection));
 }
});
