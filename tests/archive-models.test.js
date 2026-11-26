import test from 'node:test';
import assert from 'node:assert/strict';
import {checkNewEntrance,newEntrances,validNewEntranceDrafts} from '../src/new-entrances.js';
import {runModelsHalting,runModelsInclusion,runModelsMemory,runModelsRegular,runModelsTape,traceOnlyA} from '../src/archive-models.js';

test('the finite machine accepts only a and continues to reject after b',()=>{
 assert.deepEqual(traceOnlyA('aba'),{accepted:false,states:['A','A','D','D']});
 assert.deepEqual(traceOnlyA(''),{accepted:true,states:['A']});
 let words=[''];
 for(let length=0;length<=6;length++){
  for(const word of words)assert.equal(traceOnlyA(word).accepted,!word.includes('b'),word);
  words=words.flatMap(word=>['a','b'].map(letter=>word+letter));
 }
});

test('the model comparison exposes the distinct examples and stopping observations',()=>{
 const {lines:tapes}=runModelsTape([0,2,3]);
 assert.match(tapes[0],/0 → 1 → 2 → 1 → 0。通る/);
 assert.match(tapes[1],/1。通らない/);
 assert.match(tapes[3],/XXYYZZ.*作れる/);
 assert.match(tapes[4],/XXYYZ.*作れない/);
 const {lines:machine}=runModelsHalting([0,2,3]);
 assert.match(machine[0],/11 にして一手で停止/);
 assert.match(machine[1],/一手ではまだ実行中。二手で 10/);
 assert.match(machine[2],/初めと同じ/);
 const {lines:models}=runModelsInclusion([0,1,2,4]);
 assert.match(models[0],/範囲は 正規言語・文脈自由言語・文脈依存言語・チューリング認識可能な言語/);
 assert.match(models[3],/範囲は チューリング認識可能な言語。/);
});

test('every exact choice agrees across model trials and saved progression',()=>{
 const id='archive-models',runners=[runModelsMemory,runModelsRegular,runModelsTape,runModelsHalting,runModelsInclusion];
 for(const [index,run] of runners.entries()){
  const choices=newEntrances[id].scenarios[index].choices.map((_,i)=>i);
  for(let mask=0;mask<2**choices.length;mask++){
   const selection=choices.filter(i=>mask&(1<<i));
   assert.equal(run(selection).ok,checkNewEntrance(id,index,selection),index+':'+selection);
  }
 }
 assert.equal(validNewEntranceDrafts({[id]:[[0,1,3,4]]},{[id]:[2]}),true);
});
