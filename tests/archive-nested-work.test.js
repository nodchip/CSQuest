import test from 'node:test';
import assert from 'node:assert/strict';
import {checkNewEntrance,newEntrances,validNewEntranceDrafts} from '../src/new-entrances.js';
import {runNestBound,runNestGrammar,runNestRules,runNestTrace,traceNestedGrammar,traceNestedStack} from '../src/archive-nested-work.js';

test('both machines agree with pair cancellation across two kinds of brackets',()=>{
 const alphabet=['(',')','[',']'];
 let words=[''];
 for(let length=0;length<=7;length++){
  for(const word of words){
   let remainder=word,previous;
   do{
    previous=remainder;
    remainder=remainder.replaceAll('()','').replaceAll('[]','');
   }while(remainder!==previous);
   assert.equal(traceNestedStack(word).accepted,!remainder,word);
   assert.equal(traceNestedGrammar(word).accepted,!remainder,word);
  }
  words=words.flatMap(word=>alphabet.map(symbol=>word+symbol));
 }
});

test('crossing brackets and bounded stacks distinguish the incorrect rules',()=>{
 assert.equal(traceNestedStack('([)]',{deepAccess:true}).accepted,true);
 assert.equal(traceNestedGrammar('([)]',['([S)]','']).accepted,true);
 assert.equal(traceNestedStack('(([]))',{capacity:2}).accepted,false);
 assert.equal(traceNestedStack('(([]))',{capacity:3}).accepted,true);
 assert.equal(traceNestedGrammar('([])[]').accepted,true);
 assert.match(runNestRules([0,2,3]).lines[1],/通る/);
 assert.match(runNestRules([1,2,4]).lines[0],/通らない/);
 assert.match(runNestRules([0,1,5]).lines[3],/通る/);
 assert.match(runNestTrace([1,2,4]).lines[0],/山札は空になります/);
 assert.match(runNestGrammar([0,2,3]).lines[3],/通る/);
});

test('any selection agrees with quest progression and partial choices can resume',()=>{
 const id='archive-nested-work',runners=[runNestRules,runNestGrammar,runNestTrace,runNestBound];
 for(const [index,run] of runners.entries()){
  const choices=newEntrances[id].scenarios[index].choices.map((_,i)=>i);
  for(let mask=0;mask<2**choices.length;mask++){
   const selection=choices.filter(i=>mask&(1<<i));
   assert.equal(run(selection).ok,checkNewEntrance(id,index,selection),String(selection));
  }
 }
 assert.equal(validNewEntranceDrafts({[id]:[[0,1,2]]},{[id]:[0,2,3]}),true);
});
