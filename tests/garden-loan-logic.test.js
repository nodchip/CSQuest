import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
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

test('trial results determine advancement',()=>{
 const id="garden-loan-logic";
 const trials=[[[["run"],"白い袋 貸せないと答えた"],[["rule:some","run"],"白い袋 貸せると答えた"]],[[["run"],"台に出せたか 出せた"],[["before:reserve","run"],"予定を決められない"],[["before:prepare","after:reserve","run"],"受取口に届ける予定か 届ける予定"]],[[["run"],"そろっていなかったと分かる"],[["lid:closed","run"],"道具がそろうとは限らない"]],[[["run"],"箱の決まりに合うか 合う"],[["sample:gap","run"],"閉まっていても道具が足りない箱がある"],[["sample:stuck","run"],"箱の決まりに合うか 合わない"],[["sample:unpacked","run"],"箱の決まりに合うか 合う"]],[[["run"],"この袋を貸せる"],[["bag:white","run"],"この袋だけでは貸せる見本にならない"],[["bag:green","run"],"札があるか はい"]],[[["run"],"乾いた袋 1個、札がある袋 1個"],[["check:same","run"],"両方そろう袋 0個"]],[[["run"],"乾いたかを先に確かめる"],[["evidence:dry","run"],"貸せるか 貸せる"],[["evidence:wet","run"],"乾くまで貸さない"]]];
 for(const [stage,comparisons] of trials.entries()){
  const actions=[];
  assert.equal(replayWorkshopExperiment(id,stage,actions).done,false);
  for(const [i,[trial,expected]] of comparisons.entries()){
   actions.push(...trial);
   const view=replayWorkshopExperiment(id,stage,actions);
   assert.ok(view.observations.at(-1).includes(expected),view.observations.at(-1));
   assert.equal(view.done,i===comparisons.length-1);
  }
 }
});
