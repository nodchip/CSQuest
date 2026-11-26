import test from 'node:test';
import assert from 'node:assert/strict';
import {checkNewEntrance,validNewEntranceDrafts} from '../src/new-entrances.js';
import {commonLengthInRows,commonTable,compareCommonWork,restoreCommon,runCommonCandidates,runCommonCells,runCommonMemory,runCommonTrace} from '../src/archive-common-work.js';

function smallWords(){
 return ['',...Array.from({length:5},(_,i)=>i+1).flatMap(length=>Array.from({length:2**length},(_,index)=>
  index.toString(2).padStart(length,'0').replaceAll('0','A').replaceAll('1','B')))];
}

function directSubsequences(text){
 let results=new Set(['']);
 for(const ch of text)results=new Set([...results,...[...results].map(word=>word+ch)]);
 return results;
}

test('table, both traceback preferences, memoization and rolling rows agree with direct subsequence enumeration',()=>{
 const inputs=smallWords().map(word=>({word,subsequences:directSubsequences(word)}));
 for(const {word:a,subsequences} of inputs)for(const {word:b,subsequences:others} of inputs){
  const table=commonTable(a,b);
  const best=Math.max(...[...subsequences].filter(candidate=>others.has(candidate)).map(candidate=>candidate.length));
  assert.equal(table.at(-1).at(-1),best);
  for(const preferred of [true,false]){
   const {subsequence}=restoreCommon(a,b,table,preferred);
   assert.ok(subsequences.has(subsequence)&&others.has(subsequence));
   assert.equal(subsequence.length,best);
  }
  assert.equal(compareCommonWork(a,b,true).length,best);
  assert.equal(compareCommonWork(a,b,false).length,best);
  assert.deepEqual(commonLengthInRows(a,b),{length:best,slots:2*(Math.min(a.length,b.length)+1)});
 }
});

test('the archive examples show distinct longest answers, repeats, and the space reduction',()=>{
 assert.match(runCommonCandidates([0,1,2]).lines[0],/最大の長さは 4/);
 assert.match(runCommonCells([0,1,2]).lines[1],/長さ 1 に１を足して、2/);
 assert.match(runCommonTrace([0,1]).lines[1],/AB。$/);
 assert.match(runCommonTrace([0,1]).lines[2],/AC。$/);
 assert.deepEqual(compareCommonWork('ABCD','WXYZ',false),{length:0,calls:139,reused:0});
 assert.deepEqual(compareCommonWork('ABCD','WXYZ',true),{length:0,calls:33,reused:9});
 assert.match(runCommonMemory([0,1,2]).lines.at(-1),/56マス.*２行 14 マス/);
});

test('trial and quest progression agree for every combination of cards',()=>{
 const id='archive-common-work',trials=[runCommonCandidates,runCommonCells,runCommonTrace,runCommonMemory];
 for(const [stage,trial] of trials.entries()){
  const options=Array.from({length:[5,4,3,4][stage]},(_,i)=>i);
  for(let mask=0;mask<2**options.length;mask++){
   const choices=options.filter(i=>mask&(1<<i));
   assert.equal(trial(choices).ok,checkNewEntrance(id,stage,choices),`${stage}: ${choices}`);
  }
 }
 assert.equal(validNewEntranceDrafts({[id]:[[0,1,2]]},{[id]:[1,3]}),true);
});
