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
 assert.match(good.lines[2],/「5 kg」と答えました/);
 assert.match(good.lines[3],/「0 kg」と答えました/);
 const renamed=runArchiveStyleTrial([0,1,2]);
 assert.match(renamed.lines[2],/「5 kg」と答えました。手順書の説明を読むと、違う答えになります/);
 const early=runArchiveStyleTrial([3,4,5]);
 assert.match(early.lines[2],/「2 kg」と答えました。このときの合計は5 kg/);
 assert.match(early.lines[3],/重さを答えませんでした。このときの合計は0 kg/);
 assert.match(early.lines[4],/「4 kg」と答えました/);
});

test('readability, behavior, and explanation of the calculation are each assessed',()=>{
 const id='archive-style-handoff',answers=[[1],[1,3,5],[2],[0],[1],[2,3,0],[0]];
 for(const [index,answer] of answers.entries())assert.equal(checkNewEntrance(id,index,answer),true,index);
 assert.equal(checkNewEntrance(id,1,[3,4,5]),false);
 assert.equal(checkNewEntrance(id,5,[2,0,3]),false);
 assert.equal(validNewEntranceDrafts({[id]:[[1]]},{[id]:[3,5]}),true);
});
