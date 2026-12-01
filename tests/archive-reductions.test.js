import test from 'node:test';
import assert from 'node:assert/strict';
import {checkNewEntrance,newEntrances,validNewEntranceDrafts} from '../src/new-entrances.js';
import {reducedGateTrial,runReductionBuild,runReductionDirection,runReductionEquivalence,runReductionProblems,runReductionRice} from '../src/archive-reductions.js';

test('the constructed recognizer rejects nonzero immediately and waits for its fixed simulation',()=>{
 for(const program of ['early','late','loop']){
  for(const word of ['','1','00','01'])assert.equal(reducedGateTrial(program,word,5),'reject');
 }
 assert.equal(reducedGateTrial('early','0',1),'running');
 assert.equal(reducedGateTrial('early','0',5),'accept');
 assert.equal(reducedGateTrial('late','0',2),'running');
 assert.equal(reducedGateTrial('late','0',5),'accept');
 assert.equal(reducedGateTrial('late','0',5,'cutoff'),'reject');
 assert.equal(reducedGateTrial('loop','0',5),'running');
});

test('the comparison reference determines which two recognized languages can be equal',()=>{
 assert.match(runReductionDirection([0,2,3]).lines[3],/答えを逆にして元の停止/);
 const correct=runReductionEquivalence([0,2]).lines;
 assert.match(correct[1],/\{0\}.*異なる/);
 assert.match(correct[2],/通れる巻物なし.*等しい/);
 const wrong=runReductionEquivalence([1]).lines;
 assert.match(wrong[1],/異なる/);
 assert.match(wrong[2],/異なる/);
 assert.match(runReductionRice([0,1,2]).lines[0],/通れる巻物が一つもない場合には当てはまらず、0 だけが通る場合には当てはまります/);
});

test('run results agree with quest answers and a partial reduction selection can resume',()=>{
 const id='archive-reductions',trials=[runReductionBuild,runReductionDirection,runReductionEquivalence,runReductionProblems,runReductionRice];
 for(const [index,run] of trials.entries()){
  const choices=newEntrances[id].scenarios[index].choices.map((_,i)=>i);
  for(let mask=0;mask<2**choices.length;mask++){
   const selection=choices.filter(i=>mask&(1<<i));
   assert.equal(run(selection).ok,checkNewEntrance(id,index,selection),index+':'+selection);
  }
 }
 assert.equal(validNewEntranceDrafts({[id]:[[0,1,2],[0,2,3]]},{[id]:[1]}),true);
});
