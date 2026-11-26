import test from 'node:test';
import assert from 'node:assert/strict';
import {flowerCases,flowerTracePrograms,runFlowers} from '../src/endgame-workshop.js';
import {checkNewEntrance,newEntrances,validNewEntranceDrafts} from '../src/new-entrances.js';

test('the same constructed instructions count blue petals in four cases',()=>{
 const instructions=['clear','loop','take','blue','again','report'];
 assert.deepEqual(flowerCases.map(input=>runFlowers(instructions,input).output),[2,0,0,1]);
 const trace=runFlowers(instructions,['blue','red']).history;
 assert.deepEqual(trace.filter(step=>step.command==='blue').map(step=>step.count),[1,1]);
 assert.equal(runFlowers(instructions,[]).history.some(step=>step.command==='take'),false);
});
test('an equivalent program works and errors do not produce a result',()=>{
 const equivalent=['loop','take','blue','again','report'];
 assert.deepEqual(flowerCases.map(input=>runFlowers(equivalent,input).output),[2,0,0,1]);
 assert.equal(runFlowers(['blue','report'],['blue']).output,null);
 assert.equal(runFlowers(['loop','take','blue','report'],['blue']).output,null);
 assert.equal(runFlowers(['loop','again','report'],['blue']).output,null);
 assert.equal(runFlowers(['take','report'],[]).output,null);
 assert.equal(runFlowers(['unknown'],[]),null);
 assert.equal(runFlowers(['loop','loop','take','again','again','report'],[]).output,null);
 assert.equal(runFlowers(['again','loop','report'],[]).output,null);
 assert.equal(runFlowers(['take','blue','blue','report'],['blue']).output,2);
 assert.equal(runFlowers(['report','take'],['blue']).output,0);
});

test('the reading questions agree with command order, state, and output',()=>{
 const {all,first}=flowerTracePrograms;
 const runs=[[],['blue'],['blue','red','blue'],['red','blue'],['red','red']];
 assert.deepEqual(runs.map(input=>runFlowers(all,input).output),[0,1,2,1,0]);
 assert.deepEqual(runs.map(input=>runFlowers(first,input).output),[0,1,1,0,0]);
 const lineOrder=(program,input)=>[1,...runFlowers(program,input).history.slice(0,-1).map(step=>step.pc+1)];
 assert.deepEqual(lineOrder(all,['blue']),[1,2,3,4,5,2,6]);
 assert.deepEqual(lineOrder(all,[]),[1,2,6]);
 assert.deepEqual(lineOrder(first,[]),[1,2,7]);
 assert.deepEqual(lineOrder(first,['blue','red','blue']),[1,2,3,4,5]);
 const allSteps=runFlowers(all,['blue','red','blue']).history;
 const second=allSteps.filter(step=>step.command==='blue')[1];
 assert.deepEqual({count:second.count,remaining:second.remaining,next:second.pc+1},{count:1,remaining:['blue'],next:5});
 assert.deepEqual(runFlowers(first,['blue','red','blue']).history.at(-1).remaining,['red','blue']);
 const id='workshop-flower-trace',answers=[[0,2,3],[2,1,3,0],[1],[3,0,2],[2],[0],[1],[2]];
 const wrong=[[0,2],[2,3,1,0],[0],[3,0,1,2],[0],[1],[0],[1]];
 for(const [index,answer] of answers.entries()){
  assert.equal(checkNewEntrance(id,index,answer),true,index);
  assert.equal(checkNewEntrance(id,index,wrong[index]),false,index);
 }
 assert.equal(newEntrances[id].scenarios[0].instructions.length,6);
 assert.equal(newEntrances[id].scenarios[5].instructions.length,7);
 assert.equal(validNewEntranceDrafts({[id]:answers.slice(0,1)},{[id]:[2,1]}),true);
});
