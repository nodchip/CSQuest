import {test} from 'node:test';
import assert from 'node:assert/strict';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {externalSortTrace,queryJoin,queryOperatorCosts,queryProjection,runExternalOperator,runJoinGroup,runJoinOperator,runOperatorCost,runProjectionCost,runProjectionOperator,runSortCost} from '../src/valley-query-operators.js';

test('初めの小さな列と併合回数を机の枠数で変える',()=>{
 const small=externalSortTrace('small'),large=externalSortTrace('large');
 assert.deepEqual(small.initialRuns,[[2,6,7],[1,3,8],[4,5]]);
 assert.deepEqual(small.order,[1,2,3,4,5,6,7,8]);
 assert.deepEqual([small.merges,small.reads,small.writes],[2,24,24]);
 assert.deepEqual([large.merges,large.reads,large.writes],[1,16,16]);
 assert.match(runSortCost([0]).lines[1],/48 頁/);
});

test('射影の重複と、整列した場合の重複除去を区別する',()=>{
 assert.deepEqual(queryProjection(0),['E','W','E','C','E','W']);
 assert.deepEqual(queryProjection(1),['C','E','W']);
 assert.deepEqual(queryProjection(2),queryProjection(0));
 assert.equal(runProjectionOperator([2]).ok,false);
 assert.match(runProjectionCost([0]).lines[1],/合計は 40 頁/);
 assert.match(runProjectionCost([0]).lines[2],/入力の 8 頁/);
});

test('三つの結合の結果が同じで、同じ番号の４組をすべて保つ',()=>{
 const expected=['A・甲','A・乙','B・甲','B・乙','D・丁'].sort();
 for(const index of [0,1,2])assert.deepEqual(queryJoin(index).pairs.sort(),expected);
 assert.deepEqual([0,1,2].map(index=>queryJoin(index).comparisons),[20,4,11]);
 assert.match(queryJoin(1).trace[0],/4 組/);
});

test('ブロックの再読、ハッシュの読書き、整列済みと未整列の I/O を区別する',()=>{
 assert.deepEqual(queryOperatorCosts(),{chunks:4,block:124,grace:120,sorted:40,unsorted:256});
 assert.deepEqual(queryOperatorCosts(2,5,4),{chunks:1,block:7,grace:21,sorted:7,unsorted:31});
 assert.equal(runOperatorCost([0]).ok,false);
});

test('９段階の試行と達成判定は正答を受理し、未選択は受理しない',()=>{
 const id='valley-query-operators',steps=newEntrances[id].scenarios;
 const trials=[runExternalOperator,runSortCost,runProjectionOperator,runProjectionCost,choice=>runJoinOperator(choice,0),
  choice=>runJoinOperator(choice,1),runJoinGroup,choice=>runJoinOperator(choice,2),runOperatorCost];
 assert.equal(steps.length,trials.length);
 for(const [index,step] of steps.entries()){
  assert.equal(checkNewEntrance(id,index,step.answer),true);
  assert.equal(trials[index](step.answer).ok,true);
  assert.equal(checkNewEntrance(id,index,[]),false);
  assert.equal(trials[index]([]).ok,false);
 }
});
