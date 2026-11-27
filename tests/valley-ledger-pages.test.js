import {test} from 'node:test';
import assert from 'node:assert/strict';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {bufferEviction,bufferMovement,compareLedgerAccess,runBufferMove,runBufferPolicy,runHeapPage,runPageParts,runPageRoom,runStorageChoice,slottedPageTrial} from '../src/valley-ledger-pages.js';

test('空きの合計が足りても整列前に置けず、整列してもスロット番号を保つ',()=>{
 const fragmented=slottedPageTrial(false),packed=slottedPageTrial(true);
 assert.deepEqual(fragmented.deleted,{continuous:13,total:22});
 assert.equal(fragmented.inserted,false);
 assert.deepEqual(packed.before,{continuous:22,total:22});
 assert.deepEqual(packed.slots[2],{id:'P3',offset:42,size:10});
 assert.deepEqual(packed.slots[1],{id:'P4',offset:24,size:18});
 const bytes=Array.from({length:64},(_,i)=>i<20?'header-or-slot':null);
 for(const {offset,size,id} of packed.slots)for(let i=offset;i<offset+size;i++){
  assert.equal(bytes[i],null);
  bytes[i]=id;
 }
 assert.equal(bytes.filter(byte=>byte===null).length,4);
});

test('ヒープへの追加、削除後の空きと、全頁の検索を調べる',()=>{
 assert.equal(runHeapPage([0]).ok,false);
 const trial=runHeapPage([1]);
 assert.equal(trial.ok,true);
 assert.match(trial.lines[0],/1頁 ［9・2］.+2頁 ［6・5］/);
 assert.match(trial.lines[1],/3 頁目で見つかりました/);
});

test('変更頁を書き戻し、使用中の頁を交換しない',()=>{
 assert.equal(bufferMovement([0,1,3]).state.loaded,false);
 assert.equal(bufferMovement([2,3,0]).state.loaded,true);
 assert.deepEqual(bufferEviction(0),{remainingPins:1,evicted:null,writeback:false,frames:['A','B','C']});
 assert.deepEqual(bufferEviction(1),{remainingPins:1,evicted:'B',writeback:true,frames:['A','C','D']});
 assert.deepEqual(bufferEviction(2),{remainingPins:1,evicted:'C',writeback:false,frames:['A','B','D']});
});

test('一致と範囲の結果は一致し、読む頁数は条件と索引で変わる',()=>{
 for(let lo=0;lo<=26;lo++)for(let hi=lo;hi<=26;hi++){
  const expected=compareLedgerAccess('heap',lo,hi).rows;
  for(const kind of ['hash','tree'])assert.deepEqual(compareLedgerAccess(kind,lo,hi).rows,expected);
 }
 assert.deepEqual(compareLedgerAccess('hash',7),{index:1,data:1,rows:[7]});
 assert.deepEqual(compareLedgerAccess('tree',5,9),{index:3,data:3,rows:[5,7,9]});
 const wide=compareLedgerAccess('tree',2,25);
 assert.equal(wide.index+wide.data,17);
});

test('６段階の試行と達成判定は正答を受理し、未選択は受理しない',()=>{
 const id='valley-ledger-pages',steps=newEntrances[id].scenarios;
 const trials=[runPageParts,runPageRoom,runHeapPage,runBufferMove,runBufferPolicy,runStorageChoice];
 assert.equal(steps.length,trials.length);
 for(const [index,step] of steps.entries()){
  assert.equal(checkNewEntrance(id,index,step.answer),true);
  assert.equal(trials[index](step.answer).ok,true);
  assert.equal(checkNewEntrance(id,index,[]),false);
  assert.equal(trials[index]([]).ok,false);
 }
});
