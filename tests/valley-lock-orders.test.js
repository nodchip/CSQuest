import {test} from 'node:test';
import assert from 'node:assert/strict';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {conflictEdges,growthTrial,replaySchedule,runGrowth,runLockOrder,runSerialCycle,runSerialOrder,runVictim,runViewOrder,runWriteLock,sameScheduleView,scheduleCases,twoLockOrder,waitingGraph,writeLockTrial} from '../src/valley-lock-orders.js';

test('三つの取引の読み書きから直列順と循環を求める',()=>{
 const {chain,cycle}=scheduleCases;
 assert.deepEqual(conflictEdges(chain),[['A','B'],['B','C']]);
 assert.deepEqual(conflictEdges(cycle),[['A','B'],['B','C'],['C','A']]);
 const workers=['A','B','C'];
 const orders=workers.flatMap(a=>workers.filter(b=>b!==a).map(b=>[a,b,workers.find(c=>c!==a&&c!==b)]));
 assert.deepEqual(orders.filter(order=>sameScheduleView(chain,order)),[['A','B','C']]);
 assert.deepEqual(orders.filter(order=>sameScheduleView(cycle,order)),[]);
 assert.deepEqual(replaySchedule(cycle).observed.map(read=>read.value),[0,0,0]);
 assert.equal(runSerialOrder([0]).ok,false);
 assert.equal(runSerialCycle([0,2,3]).ok,false);
});

test('ブラインド書込みのビュー等価と競合等価を区別する',()=>{
 const {blind}=scheduleCases;
 assert.deepEqual(conflictEdges(blind),[['A','B'],['B','A']]);
 assert.equal(sameScheduleView(blind,['A','B']),false);
 assert.equal(sameScheduleView(blind,['B','A']),true);
 assert.deepEqual(replaySchedule(blind,['B','A']).values,{X:3});
});

test('解放後の取得を拒否し、確定まで鍵を持つと取り消す前の値を見せない',()=>{
 assert.deepEqual([0,1,2].map(index=>growthTrial(index).state.denied),[true,false,true]);
 assert.deepEqual(growthTrial(1).state.held,[]);
 assert.deepEqual(writeLockTrial(0),{during:7,after:5,heldUntilRollback:false});
 assert.deepEqual(writeLockTrial(1),{during:null,after:5,heldUntilRollback:true});
});

test('循環にいる係の取消しと二つの鍵の順序で循環を除ける',()=>{
 assert.deepEqual(waitingGraph().cycle,['A','B','C']);
 assert.deepEqual(waitingGraph('D').cycle,['A','B','C']);
 assert.deepEqual(waitingGraph('C'),{edges:[['A','B'],['D','A']],cycle:[]});
 assert.deepEqual([0,1,2].map(index=>twoLockOrder(index).blocked),[true,false,true]);
 assert.equal(runVictim([0]).ok,false);
 assert.equal(runVictim([2]).ok,true);
});

test('７段階の試行と達成判定が正答を受理し、未選択は受理しない',()=>{
 const id='valley-lock-orders',steps=newEntrances[id].scenarios;
 const trials=[runSerialOrder,runSerialCycle,runViewOrder,runGrowth,runWriteLock,runVictim,runLockOrder];
 assert.equal(steps.length,trials.length);
 for(const [index,step] of steps.entries()){
  assert.equal(checkNewEntrance(id,index,step.answer),true);
  assert.equal(trials[index](step.answer).ok,true);
  assert.equal(checkNewEntrance(id,index,[]),false);
  assert.equal(trials[index]([]).ok,false);
 }
});
