import test from 'node:test';
import assert from 'node:assert/strict';
import {checkNewEntrance,validNewEntranceDrafts} from '../src/new-entrances.js';
import {boundedTrace,boundedWordTrace} from '../src/linear-bounded.js';
import {findThreeColorDerivation,runBoundedCompare,runBoundedMark,runBoundedRewrite,runBoundedSearch} from '../src/archive-bounded-scroll.js';

test('the tape and grammar agree for every nonempty input up to length six',()=>{
 const alphabet=['a','b','c'];
 let words=[''];
 for(let length=0;length<=6;length++){
  for(const word of words){
   const counts=word.match(/^(a*)(b*)(c*)$/);
   const expected=Boolean(counts&&counts[1].length===counts[2].length&&counts[1].length===counts[3].length);
   const machine=boundedWordTrace(word);
   assert.equal(machine.phase==='accept',expected,word);
   assert.equal(findThreeColorDerivation(word).found,expected&&length>0,word);
   assert.equal(machine.tape.length,word.length);
   assert.ok(machine.marked.every(mark=>mark.position>=0&&mark.position<word.length&&mark.tape.length===word.length));
  }
  words=words.flatMap(word=>alphabet.map(symbol=>word+symbol));
 }
 assert.equal(boundedWordTrace('abc\n').phase,'reject');
 assert.equal(boundedWordTrace('a'.repeat(20)+'b'.repeat(20)+'c'.repeat(20)).phase,'accept');
 assert.equal(findThreeColorDerivation('aaaabbbbcccc').found,true);
 assert.deepEqual(boundedTrace(2,2,2).tape,boundedWordTrace('aabbcc').tape);
});

test('rewrites require the correct order and can report the first invalid step',()=>{
 assert.match(runBoundedRewrite([1,0,2]).lines[0],/2 文字目.*見つかりません/);
 assert.match(runBoundedRewrite([0,1,2]).lines.at(-1),/aabbcC → aabbcc/);
 assert.equal(runBoundedRewrite([0,1]).ok,false);
 assert.match(runBoundedCompare([0,1,2]).lines[0],/門で通る。文法では作れない/);
 assert.equal(findThreeColorDerivation('ababcc').found,false);
});

test('the trial and quest agree with every ordered selection and retain valid drafts',()=>{
 const id='archive-bounded-scroll',runners=[runBoundedMark,runBoundedRewrite,runBoundedCompare,runBoundedSearch];
 const orders=[[]];
 for(const previous of orders)for(const index of [0,1,2,3]){
  if(!previous.includes(index))orders.push([...previous,index]);
 }
 for(const [index,run] of runners.entries())for(const selection of orders){
  assert.equal(run(selection).ok,checkNewEntrance(id,index,selection),index+':'+selection);
 }
 assert.equal(validNewEntranceDrafts({[id]:[[0,1,2]]},{[id]:[1,0,2]}),true);
});
