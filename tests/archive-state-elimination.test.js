import test from 'node:test';
import assert from 'node:assert/strict';
import {checkNewEntrance,newEntrances,validNewEntranceDrafts} from '../src/new-entrances.js';
import {compileScroll} from '../src/archive-regex-work.js';
import {compareGateTables,subsetGate} from '../src/archive-gate-states.js';
import {bridgeExpression,runBridgeCompare,runBridgeEntry,runBridgeLoop,runBridgeShortcut} from '../src/archive-state-elimination.js';

test('both elimination orders are exactly equivalent to the two-state DFA',()=>{
 const alphabet=['a','b'];
 const direct={start:0,rows:[{accepts:true,next:{a:0,b:1}},{accepts:false,next:{a:1,b:0}}]};
 for(const order of [['A','B'],['B','A']]){
  const table=subsetGate(compileScroll(bridgeExpression(order)),alphabet);
  const result=compareGateTables(direct,table,alphabet);
  assert.equal(result.counterexample,null,JSON.stringify(result));
 }
});

test('omitting epsilon or the old direct edge changes the accepted words',()=>{
 assert.match(runBridgeEntry([1,2,3]).lines[0],/通らない。元の表では通る/);
 assert.match(runBridgeEntry([0,1]).lines[2],/通る。元の表では通らない/);
 assert.match(runBridgeShortcut([0]).lines[0],/戻れない/);
 assert.match(runBridgeShortcut([2]).lines[1],/戻れない/);
 assert.match(runBridgeLoop([1]).lines[0],/空の列は通らない/);
 assert.notEqual(runBridgeCompare([0,1,2]).lines[0].split('と ')[1],runBridgeCompare([0,1,2]).lines[1].split('と ')[1]);
});

test('all selections agree with each stage and preserve a valid draft',()=>{
 const id='archive-state-elimination',runners=[runBridgeEntry,runBridgeShortcut,runBridgeLoop,runBridgeCompare];
 for(const [index,run] of runners.entries()){
  const choices=newEntrances[id].scenarios[index].choices.map((_,i)=>i);
  for(let mask=0;mask<2**choices.length;mask++){
   const selection=choices.filter(i=>mask&(1<<i));
   assert.equal(run(selection).ok,checkNewEntrance(id,index,selection),String(selection));
  }
 }
 assert.equal(validNewEntranceDrafts({[id]:[[0,1,2]]},{[id]:[0]}),true);
});
