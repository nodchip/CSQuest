import test from 'node:test';
import assert from 'node:assert/strict';
import {checkNewEntrance,validNewEntranceDrafts} from '../src/new-entrances.js';
import {runArchiveTextTrial} from '../src/archive-text-trial.js';

test('the formatter must create fields before trimming or joining them',()=>{
 const correct=runArchiveTextTrial('format',[2,0,1]);
 assert.equal(correct.ok,true);
 assert.match(correct.lines.at(-1),/題名をつなぐと「森・港」/);
 assert.match(runArchiveTextTrial('format',[0,2,1]).lines.at(-1),/先に題名を分けてください/);
 assert.equal(runArchiveTextTrial('format',[2,1]).ok,false);
 assert.equal(runArchiveTextTrial('format',[3,0,1]).ok,false);
 assert.deepEqual('港｜｜森'.split('｜'),['港','','森']);
 assert.equal('仮・仮・確'.replace('仮','済'),'済・仮・確');
 assert.equal('仮・仮・確'.replaceAll('仮','済'),'済・済・確');
});

test('NFC matches the canonically equivalent title without merging case or accents',()=>{
 const expected=[
  [false,false,false],
  [true,false,false],
  [true,true,false],
  [true,false,true],
 ];
 for(const [choice,matches] of expected.entries()){
  const result=runArchiveTextTrial('match',[choice]);
  assert.equal(result.ok,choice===1);
  assert.deepEqual(result.lines,matches.map((match,i)=>`「${['café','CAFÉ','cafe'][i]}」は${match?'見つかりました':'見つかりませんでした'}。`));
 }
 assert.equal(runArchiveTextTrial('match',[0,1]).ok,false);
 assert.equal('か\u3099'.normalize('NFC'),'が');
});

test('title search decisions and in-progress selections are graded independently',()=>{
 const id='archive-title-work';
 const answers=[[0],[2,0,1],[1],[2],[1],[0],[1]];
 const wrong=[[1],[0,2,1],[0],[1],[2],[2],[0]];
 for(const [index,answer] of answers.entries()){
  assert.equal(checkNewEntrance(id,index,answer),true,index);
  assert.equal(checkNewEntrance(id,index,wrong[index]),false,index);
 }
 assert.equal(validNewEntranceDrafts({[id]:answers.slice(0,1)},{[id]:[2,0]}),true);
});
