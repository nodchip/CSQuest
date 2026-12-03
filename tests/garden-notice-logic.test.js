import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {noticeImplies,deliveryTruth,keeperQuantifiers,noticeLogicTrials} from '../src/garden-notice-logic.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {lateRegionQuestGroups} from '../src/late-region-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('命題の三つの値の全組、含意と両方の標準形を照合する',()=>{
 assert.deepEqual(deliveryTruth().filter(([,value])=>value).map(([row])=>row),['010','100','110']);
 for(const [row,expected] of deliveryTruth()){
  const [p,q,r]=[...row].map(bit=>bit==='1');
  assert.equal((p&&!r)||(q&&!r),expected);
  assert.equal((p||q)&&!r,expected);
 }
 assert.deepEqual([[false,false],[false,true],[true,false],[true,true]].map(([p,q])=>noticeImplies(p,q)),[true,true,false,true]);
});

test('村ごとの存在、共通の担当、担当がいない村を区別する',()=>{
 const separate=[[true,false],[false,true]];
 assert.deepEqual(keeperQuantifiers(separate),{each:true,shared:false,unserved:[]});
 assert.deepEqual(keeperQuantifiers(separate.concat([[false,false]])),{each:false,shared:false,unserved:[2]});
 assert.deepEqual(keeperQuantifiers([[true,false],[true,true]]),{each:true,shared:true,unserved:[]});
 assert.match(noticeLogicTrials.scope.run([2]).lines[1],/連言は 真。全村の条件は 偽/);
});

test('証明と数え方の二件のあとに開き、六つの場面の条件を検査する',()=>{
 const id='garden-notice-logic';
 const visible=done=>unlockedQuestGroups(lateRegionQuestGroups('garden',done,false),questGroupPlans.garden,done).flatMap(group=>group.available).includes(id);
 assert.equal(visible(['garden-tile-proofs']),false);
 assert.equal(visible(['garden-tile-proofs','garden-feast-counts']),true);
 const trials=Object.values(noticeLogicTrials);
 assert.equal(newEntrances[id].scenarios.length,trials.length);
 for(const [stage,trial] of trials.entries())for(const selection of [[],[0],[1],[2],[3],[0,1],[1,1]]){
  assert.equal(trial.run(selection).ok,checkNewEntrance(id,stage,selection));
 }
});

test('trial results determine advancement',()=>{
 const id="garden-notice-logic";
 const trials=[[[["run"],"札の返事 配達する"],[["rule:both","run"],"札の返事 配達を見送る、配達係の決まり 配達する"],[["day:rain","rule:anyWeather","run"],"札の返事 配達する、配達係の決まり 配達を見送る"],[["rule:either","run"],"札の返事 配達を見送る"]],[[["run"],"二つの入口が同じ状態か 同じ"],[["day:broken","run"],"水路が通れるのに門が閉じている"],[["day:leave","run"],"約束を破ったか 破っていない、二つの入口が同じ状態か 違う"],[["day:shut","run"],"約束を破ったか 破っていない"]],[[["run"],"八通りとも二枚の返事が同じ"],[["rules:omission","run"],"二枚の返事が違う日 2通り"]],[[["run"],"どの村にも担当がいるか いる、全村を受け持つ一人がいるか いない"],[["roster:shared","run"],"全村を受け持つ一人がいるか いる"]],[[["run"],"担当が誰もいない村 東の村"],[["roster:full","run"],"担当が誰もいない村 なし"]],[[["run"],"北と南の担当 いる、村全体の担当 いる"],[["roster:east","run"],"北と南の担当 いる、村全体の担当 いない"]]];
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
