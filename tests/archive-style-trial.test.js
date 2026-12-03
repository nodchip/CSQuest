import test from 'node:test';
import assert from 'node:assert/strict';
import {checkNewEntrance,validNewEntranceDrafts} from '../src/new-entrances.js';
import {runArchiveStyleTrial} from '../src/archive-style-trial.js';

test('the name, comment and indentation must each be selected and correct',()=>{
 for(let mask=0;mask<64;mask++){
  const cards=Array.from({length:6},(_,i)=>i).filter(i=>mask&(1<<i));
  assert.equal(runArchiveStyleTrial(cards).ok,mask===42,mask);
 }
});

test('name and comment describe an unchanged result while the return position changes it',()=>{
 const good=runArchiveStyleTrial([1,3,5]);
 assert.match(good.lines[2],/約束は 5 kg、道具が返した答えは 5 kg/);
 assert.match(good.lines[3],/約束は 0 kg、道具が返した答えは 0 kg/);
 const renamed=runArchiveStyleTrial([0,1,2]);
 assert.match(renamed.lines[2],/道具が返した答えは 5 kg。説明と答えは不一致/);
 const early=runArchiveStyleTrial([3,4,5]);
 assert.match(early.lines[2],/道具が返した答えは 2 kg/);
 assert.match(early.lines[3],/重さの答えを返さない/);
 assert.match(early.lines[4],/道具が返した答えは 4 kg/);
});

test('readability, behavior, and explanation of the calculation are each assessed',()=>{
 const id='archive-style-handoff',answers=[[1],[1,3,5],[2],[0],[1],[2,3,0],[0]];
 for(const [index,answer] of answers.entries())assert.equal(checkNewEntrance(id,index,answer),true,index);
 assert.equal(checkNewEntrance(id,1,[3,4,5]),false);
 assert.equal(checkNewEntrance(id,5,[2,0,3]),false);
 assert.equal(validNewEntranceDrafts({[id]:[[1]]},{[id]:[3,5]}),true);
});
