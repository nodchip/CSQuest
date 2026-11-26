import test from 'node:test';
import assert from 'node:assert/strict';
import {checkNewEntrance,validNewEntranceDrafts} from '../src/new-entrances.js';
import {goodSuffixTable,runArchiveBadCharacter,runArchivePatternCosts,runArchivePrefixPattern,runArchiveSuffixShift,traceBoyerMoore,traceKmp} from '../src/archive-pattern-work.js';

function words(maximum){
 const result=[''];
 for(let length=1;length<=maximum;length++){
  result.push(...Array.from({length:2**length},(_,n)=>n.toString(2).padStart(length,'0').replaceAll('0','A').replaceAll('1','B')));
 }
 return result;
}

test('good suffix preprocessing agrees with exhaustive compatible shifts',()=>{
 for(const pattern of words(7).slice(1)){
  const table=goodSuffixTable(pattern);
  for(let mismatch=-1;mismatch<pattern.length;mismatch++){
   const safe=Array.from({length:pattern.length},(_,i)=>i+1).find(shift=>{
    if(mismatch>=shift&&pattern[mismatch-shift]===pattern[mismatch])return false;
    for(let matched=Math.max(mismatch+1,shift);matched<pattern.length;matched++){
     if(pattern[matched-shift]!==pattern[matched])return false;
    }
    return true;
   });
   assert.equal(table[mismatch+1],safe,`${pattern}: ${mismatch}`);
  }
 }
});

test('both string matchers agree with a direct search including overlapping occurrences',()=>{
 for(const text of words(8))for(const pattern of words(5).slice(1)){
  const expected=[];
  for(let first=0;first+pattern.length<=text.length;first++){
   if(text.startsWith(pattern,first))expected.push(first);
  }
  const kmp=traceKmp(text,pattern);
  assert.deepEqual(kmp.matches,expected);
  assert.ok(kmp.comparisons<=2*text.length);
  assert.deepEqual(traceBoyerMoore(text,pattern).matches,expected);
 }
 assert.match(runArchiveSuffixShift([1]).lines[1],/一致した位置は 3文字目/);
 assert.match(runArchiveSuffixShift([2]).lines[1],/一致した位置は なし/);
 assert.match(runArchiveBadCharacter([1]).lines[1],/調べた開始位置は 1・6文字目/);
 assert.match(runArchivePatternCosts([0,1,2]).lines[2],/15 回、KMP は 7 回、Boyer–Moore は 15 回/);
});

test('every card combination matches progression and intermediate choices restore',()=>{
 const id='archive-pattern-work',trials=[runArchivePrefixPattern,runArchiveSuffixShift,runArchiveBadCharacter,runArchivePatternCosts];
 for(const [scene,trial] of trials.entries()){
  const options=Array.from({length:[4,4,3,4][scene]},(_,i)=>i);
  for(let mask=0;mask<2**options.length;mask++){
   const selection=options.filter(i=>mask&(1<<i));
   assert.equal(trial(selection).ok,checkNewEntrance(id,scene,selection),`${scene}: ${selection}`);
  }
 }
 assert.equal(validNewEntranceDrafts({[id]:[[0,2]]},{[id]:[2]}),true);
});
