import {test} from 'node:test';
import assert from 'node:assert/strict';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {divisionQuery,joinedQuery,projectedQuery,runQueryDivision,runQueryJoin,runQueryProjection,runQuerySet,setQuery} from '../src/valley-query-cards.js';

test('SQL の並び・結合・10束ちょうどの境界で結果が変わる',()=>{
 assert.deepEqual(joinedQuery([2,1,3,0]).rows,[['東の村',12],['東の村',10],['北の村',13]]);
 assert.deepEqual(joinedQuery([2,1,3,5]).rows,[['東の村',12],['北の村',13]]);
 assert.equal(joinedQuery([2,1,4,0]).rows.length,12);
 assert.equal(joinedQuery([2,3,1,0]),null);
 assert.equal(runQueryJoin([2,1,3,5]).ok,false);
});

test('射影の重複は返す列全体で判断する',()=>{
 assert.deepEqual([0,1,2].map(index=>projectedQuery(index).rows.length),[5,3,4]);
 assert.deepEqual(projectedQuery(1).rows,[['東の村'],['北の村'],['川の村']]);
 assert.equal(runQueryProjection([0,1]).ok,false);
});

test('SQL の和・共通部分・差は重複を除き、UNION ALL は残す',()=>{
 assert.deepEqual([0,1,2,3].map(index=>setQuery(index).rows),[
  [['A'],['B'],['B'],['A'],['C']],[['A'],['B'],['C']],[['A']],[['B']],
 ]);
 assert.equal(runQuerySet([0],1).ok,false);
 assert.equal(runQuerySet([2,3],2).ok,false);
});

test('不足がない村を選び、空の必需品では候補全体を返す',()=>{
 assert.deepEqual([0,1,2].map(index=>divisionQuery(index).rows.map(row=>row[0])),[
  ['北の村','川の村','丘の村'],['東の村'],['東の村','北の村','川の村'],
 ]);
 assert.deepEqual([0,1,2].map(index=>divisionQuery(index,true).rows.length),[0,4,0]);
 assert.equal(runQueryDivision([2]).ok,false);
});

test('依頼の６ステップで正しい札だけを受理する',()=>{
 const id='valley-query-cards',steps=newEntrances[id].scenarios;
 const trials=[runQueryJoin,runQueryProjection,choice=>runQuerySet(choice,1),choice=>runQuerySet(choice,2),choice=>runQuerySet(choice,3),runQueryDivision];
 assert.equal(steps.length,trials.length);
 for(const [index,step] of steps.entries()){
  assert.equal(checkNewEntrance(id,index,step.answer),true);
  assert.equal(trials[index](step.answer).ok,true);
  assert.equal(checkNewEntrance(id,index,[]),false);
  assert.equal(trials[index]([]).ok,false);
 }
});
