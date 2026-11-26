import test from 'node:test';
import assert from 'node:assert/strict';
import {checkNewEntrance,newEntrances,validNewEntranceDrafts} from '../src/new-entrances.js';
import {decodeMachineRows,encodeMachineRows,runHaltBrief,runHaltBuild,runHaltCode,runHaltDiagonal,runHaltEvidence} from '../src/archive-halting-review.js';

test('the integer encoding preserves zero fields, rows and extended state numbers',()=>{
 const tables=[[],[[0,0,0,0,0]],[[0,0,0,0,1]],[[1,11,0,0,0]],[[11,1,0,0,0]],[[0,0,1,1,7],[7,23,0,2,9]]];
 const codes=tables.map(encodeMachineRows);
 assert.equal(new Set(codes).size,tables.length);
 assert.deepEqual(codes.map(decodeMachineRows),tables);
 assert.equal(decodeMachineRows(0n),null);
 assert.equal(decodeMachineRows(2n),null);
 assert.equal(decodeMachineRows(3n),null);
 assert.throws(()=>encodeMachineRows([[0,-1,1,1,7]]));
});

test('both hypothetical answers fail on the same input, while bounded tests remain meaningful',()=>{
 const build=runHaltBuild([0,1,2]).lines;
 assert.match(build[1],/答えが「止まる」.*「止まらない」/);
 assert.match(build[2],/答えが「止まらない」.*「止まる」/);
 const diagonal=runHaltDiagonal([0,1,3]).lines;
 assert.match(diagonal[0],/\(d, d\)/);
 assert.match(diagonal[1],/答えは外れます/);
 assert.match(diagonal[2],/答えは外れます/);
 assert.match(runHaltEvidence([1,2,3]).lines[0],/２手目はまだ実行中。５手目には停止/);
});

test('the correct answers and ordering match trials and persist selected brief cards',()=>{
 const id='archive-halting-review',trials=[runHaltCode,runHaltBuild,runHaltDiagonal,runHaltEvidence,runHaltBrief];
 for(const [index,run] of trials.entries()){
  const orders=[[]],options=newEntrances[id].scenarios[index].choices.map((_,i)=>i);
  for(const previous of orders)for(const value of options){
   if(!previous.includes(value))orders.push([...previous,value]);
  }
  for(const choice of orders)assert.equal(run(choice).ok,checkNewEntrance(id,index,choice),index+':'+choice);
 }
 assert.equal(validNewEntranceDrafts({[id]:[[0,1,2],[0,1,2],[0,1,3],[1,2,3]]},{[id]:[1,0,2]}),true);
});
