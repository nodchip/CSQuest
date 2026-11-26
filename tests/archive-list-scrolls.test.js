import test from 'node:test';
import assert from 'node:assert/strict';
import {checkNewEntrance,validNewEntranceDrafts} from '../src/new-entrances.js';
import {checkScroll,listedGrammarTrace,listScrolls,runListingGrammar,runListingRecognize,runListingSchedule,runListingSearch,scrollCandidate} from '../src/archive-list-scrolls.js';

test('the recognizer and the type-zero grammar agree with the independent predicate',()=>{
 for(let index=0;index<127;index++){
  const word=scrollCandidate(index);
  const expected=/aa|b$/.test(word);
  assert.equal(checkScroll(word,word.length+1),expected?'accept':'wait',word);
  assert.equal(checkScroll(word,word.length+1,true),expected?'accept':'reject',word);
  assert.equal(Boolean(listedGrammarTrace(word)),expected,word);
 }
 assert.deepEqual(listedGrammarTrace('b'),['S','LQGR','LQbGR','LQbR','LbHR','LbK','LKb','b']);
});

test('fair search eventually lists every short accepted candidate and can list longer words first',()=>{
 const {listed,history}=listScrolls(140);
 assert.deepEqual(Array.from({length:7},(_,i)=>scrollCandidate(i)),['','a','b','aa','ab','ba','bb']);
 assert.deepEqual(listScrolls(140,{mode:'serial'}).listed,[]);
 for(let index=0;index<127;index++){
  const word=scrollCandidate(index);
  assert.equal(listed.includes(word),/aa|b$/.test(word),word);
 }
 assert.ok(history.find(row=>row.found.includes('aaaa')).round<history.find(row=>row.found.includes('bbb')).round);
 assert.equal(new Set(listed).size,listed.length);
 assert.match(runListingSearch([1,2]).lines[0],/まだ見つからない/);
});

test('all ordered selections agree across the trials and quest with recoverable drafts',()=>{
 const id='archive-list-scrolls',runners=[runListingRecognize,runListingSchedule,runListingSearch,runListingGrammar];
 const orders=[[]];
 for(const previous of orders)for(const index of [0,1,2,3]){
  if(!previous.includes(index))orders.push([...previous,index]);
 }
 for(const [index,run] of runners.entries())for(const selection of orders){
  assert.equal(run(selection).ok,checkNewEntrance(id,index,selection),index+':'+selection);
 }
 assert.equal(validNewEntranceDrafts({[id]:[[0,1,3]]},{[id]:[1]}),true);
});
