import {test} from 'node:test';
import assert from 'node:assert/strict';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {attributeClosure} from '../src/fd-closure.js';
import {inspectParcelCover,parcelCandidateKeys,parcelClosure,parcelCounterexample,parcelCovers,parcelKeyType,parcelRules,runParcelClosure,runParcelCounterexample,runParcelCover,runParcelKeys,runParcelReference} from '../src/valley-ledger-keys.js';

test('同じ村番号になっても村名が違えば関数従属性が破れる',()=>{
 assert.deepEqual([0,1,2,3].map(parcelCounterexample),[
  {sameTown:true,sameTownName:true},{sameTown:true,sameTownName:false},
  {sameTown:false,sameTownName:false},{sameTown:false,sameTownName:true},
 ]);
 assert.equal(runParcelCounterexample([3]).ok,false);
});

test('全32通りの出発点を２行が等しい列の全パターンで意味論から照合する',()=>{
 const masks=Array.from({length:32},(_,i)=>i);
 const covers=(a,b)=>(a&b)===b;
 for(const rules of [parcelRules,...parcelCovers]){
  const legal=masks.filter(equal=>rules.every(({left,right})=>!covers(equal,left)||covers(equal,right)));
  for(const start of masks){
   const expect=legal.filter(equal=>covers(equal,start)).reduce((common,equal)=>common&equal,31);
   assert.equal(parcelClosure(start,rules),expect);
  }
 }
 assert.equal(parcelClosure(2),10);
 assert.equal(parcelClosure(6),31);
 assert.equal(parcelClosure(0),0);
 assert.throws(()=>attributeClosure(8,[]),RangeError);
});

test('候補キーと、不要な列を含むスーパーキーと、他表を参照する外部キーを区別する',()=>{
 assert.deepEqual(parcelCandidateKeys(),[1,6]);
 assert.equal(parcelKeyType(2),'一意に決められない');
 assert.equal(parcelKeyType(17),'スーパーキーだが最小ではない');
 assert.match(runParcelReference([1]).lines[1],/札は 2 枚.+Q.+拒否/);
});

test('正準被覆は同じ閉包を導き、不要な列や左辺の重複を含まない',()=>{
 const results=parcelCovers.map(inspectParcelCover);
 assert.deepEqual(results.map(result=>result.canonical),[false,true,false,false]);
 assert.deepEqual(results.map(result=>result.witness),[1,undefined,undefined,2]);
 assert.equal(results[2].hasDuplicateLeft,true);
 assert.equal(results[2].hasExtraneous,true);
});

test('５段階の試行と達成判定は正答を受理し、未選択は受理しない',()=>{
 const id='valley-ledger-keys',steps=newEntrances[id].scenarios;
 const trials=[runParcelCounterexample,runParcelClosure,runParcelKeys,runParcelReference,runParcelCover];
 assert.equal(steps.length,trials.length);
 for(const [index,step] of steps.entries()){
  assert.equal(checkNewEntrance(id,index,step.answer),true);
  assert.equal(trials[index](step.answer).ok,true);
  assert.equal(checkNewEntrance(id,index,[]),false);
  assert.equal(trials[index]([]).ok,false);
 }
});
