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
