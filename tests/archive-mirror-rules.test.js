import test from 'node:test';
import assert from 'node:assert/strict';
import {checkNewEntrance,newEntrances,validNewEntranceDrafts} from '../src/new-entrances.js';
import {mirrorGrammarAccepts,runMirrorCompare,runMirrorPairs,runMirrorSplit,runMirrorStart,traceMirrorPda} from '../src/archive-mirror-rules.js';

test('PDA tracing and grammar parsing agree with an independent mirror predicate',()=>{
 const alphabet=['a','b','#','c'];
 let words=[''];
 for(let length=0;length<=5;length++){
  for(const word of words){
   const match=/^([ab]*)#([abc]*)$/.exec(word);
   const expected=Boolean(match&&match[1]===[...match[2].replaceAll('c','')].reverse().join(''));
   assert.equal(traceMirrorPda(word).accepted,expected,word);
   assert.equal(mirrorGrammarAccepts(word),expected,word);
  }
  words=words.flatMap(word=>alphabet.map(letter=>word+letter));
 }
});

test('the grammar distinguishes mismatched stack symbols, state joins, and epsilon transitions',()=>{
 assert.match(runMirrorPairs([0,2,3]).lines[4],/a#b .*通る/);
 assert.match(runMirrorPairs([0,1,2]).lines[4],/a#b .*通らない/);
 assert.match(runMirrorSplit([0]).lines[2],/a#ca .*通る/);
 assert.match(runMirrorSplit([2]).lines[2],/a#ca .*通らない/);
 assert.deepEqual(traceMirrorPda('a#a').steps.map(({state,stack})=>[state,stack]),[
  ['P','X'],['M','XZ'],['R','X'],['R',''],
 ]);
 assert.equal(mirrorGrammarAccepts('ab#ccbac'),true);
 assert.equal(mirrorGrammarAccepts('ab#ccabc'),false);
});

test('all trial selections agree with the correct answers and preserve drafts',()=>{
 const id='archive-mirror-rules',runners=[runMirrorStart,runMirrorPairs,runMirrorSplit,runMirrorCompare];
 for(const [index,run] of runners.entries()){
  const choices=newEntrances[id].scenarios[index].choices.map((_,i)=>i);
  for(let mask=0;mask<2**choices.length;mask++){
   const selection=choices.filter(i=>mask&(1<<i));
   assert.equal(run(selection).ok,checkNewEntrance(id,index,selection),String(selection));
  }
 }
 assert.equal(validNewEntranceDrafts({[id]:[[0]]},{[id]:[0,2,3]}),true);
});
