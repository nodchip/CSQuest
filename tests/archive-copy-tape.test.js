import test from 'node:test';
import assert from 'node:assert/strict';
import {checkNewEntrance,newEntrances,validNewEntranceDrafts} from '../src/new-entrances.js';
import {runTapeCarry,runTapeExtend,runTapeMark,runTapeRestore,traceTapeCopy} from '../src/archive-copy-tape.js';

test('the transition table copies every binary word up to length seven and restores the head',()=>{
 let words=[''];
 for(let length=0;length<=7;length++){
  for(const word of words){
   const result=traceTapeCopy(word);
   assert.equal(result.status,'complete',word);
   assert.equal(result.output,word+'#'+word,word);
   assert.equal(result.head,0,word);
   assert.equal(result.steps,3*length*length+5*length+2,word);
   assert.equal(result.rounds.length,length,word);
  }
  words=words.flatMap(word=>['a','b'].map(symbol=>word+symbol));
 }
});

test('incorrect marking, stopping, restoration, and tape boundaries have distinct results',()=>{
 const unmarked=traceTapeCopy('ab',{mark:false,maxSteps:24});
 assert.equal(unmarked.status,'limit');
 assert.equal(unmarked.output,'ab#aaa');
 assert.equal(traceTapeCopy('ab',{crossDelimiter:false}).status,'separator');
 assert.equal(traceTapeCopy('ab',{restore:false}).output,'XY#ab');
 assert.match(runTapeRestore([2]).lines[0],/aa#ab/);
 assert.equal(traceTapeCopy('ab',{stayInside:true}).status,'boundary');
 assert.equal(traceTapeCopy('',{stayInside:true}).status,'complete');
});

test('the trials agree with every selection and validated drafts retain the selection',()=>{
 const id='archive-copy-tape',runners=[runTapeMark,runTapeCarry,runTapeRestore,runTapeExtend];
 for(const [index,run] of runners.entries()){
  const choices=newEntrances[id].scenarios[index].choices.map((_,i)=>i);
  for(let mask=0;mask<2**choices.length;mask++){
   const selection=choices.filter(i=>mask&(1<<i));
   assert.equal(run(selection).ok,checkNewEntrance(id,index,selection),String(selection));
  }
 }
 assert.equal(validNewEntranceDrafts({[id]:[[0,1,2]]},{[id]:[3]}),true);
});
