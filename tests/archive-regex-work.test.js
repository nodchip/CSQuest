import test from 'node:test';
import assert from 'node:assert/strict';
import {checkNewEntrance,validNewEntranceDrafts} from '../src/new-entrances.js';
import {compileScroll,compileScrollCards,runRegexBranch,runRegexOptional,runRegexScope,runRegexUnion,traceScroll} from '../src/archive-regex-work.js';

function words(alphabet,size){
 const strings=[''];
 for(let i=0;i<size;i++)strings.push(...strings.filter(s=>s.length===i).flatMap(s=>Array.from(alphabet,ch=>s+ch)));
 return strings;
}

test('Thompson machines for all evaluation patterns agree with independently constructed regular expressions',()=>{
 const patterns=[
  [compileScrollCards('union',[0,1,2]),'A(?:B|CD)*E'],
  [compileScrollCards('optional',[0,1,2,3]),'AB?[CD]+E'],
  [compileScrollCards('union',[0,4,2]),'A[BCD]*E'],
  [compileScrollCards('optional',[0,4,5,3]),'AB*[CD]*E'],
 ];
 for(const [machine,pattern] of patterns){
  const whole=new RegExp(`^(?:${pattern})$`),contains=new RegExp(pattern);
  for(const word of words('ABCDEX',5)){
   assert.equal(traceScroll(machine,word).matched,whole.test(word),`${pattern}: ${word}`);
   assert.equal(traceScroll(machine,word,true).matched,contains.test(word),`${pattern}: ${word}`);
  }
 }
 const empty={kind:'sequence',parts:[]},nullable={kind:'star',part:empty};
 const machine=compileScroll(nullable);
 assert.equal(traceScroll(machine,'').matched,true);
 assert.equal(traceScroll(machine,'A').matched,false);
 assert.equal(traceScroll(machine,'A',true).matched,true);
});

test('trial reports exercise grouping, optionality, retained branches and substring scope',()=>{
 assert.ok(runRegexUnion([0,4,2]).lines.includes('ACBE は合う。'));
 assert.ok(runRegexUnion([0,1,2]).lines.includes('ACBE は合わない。'));
 assert.ok(runRegexOptional([0,4,2,3]).lines.includes('ABBCE は合う。'));
 assert.ok(runRegexOptional([0,1,2,3]).lines.includes('ABBCE は合わない。'));
 assert.match(runRegexBranch([0,1,2]).lines[0],/B・C・E/);
 assert.match(runRegexScope([0,1,2]).lines[0],/全体は合わない.*ABCE が合う/);
});

test('the trial and progression agree for every option and construction order',()=>{
 const id='archive-regex-work',trials=[runRegexUnion,runRegexOptional,runRegexBranch,runRegexScope];
 function sequences(pool){
  return [[],...pool.flatMap(card=>sequences(pool.filter(other=>other!==card)).map(order=>[card,...order]))];
 }
 for(const [stage,trial] of trials.entries()){
  const options=Array.from({length:[5,6,4,4][stage]},(_,i)=>i);
  const inputs=stage<2?sequences(options):Array.from({length:2**options.length},(_,mask)=>options.filter(i=>mask&(1<<i)));
  for(const input of inputs)assert.equal(trial(input).ok,checkNewEntrance(id,stage,input),`${stage}: ${input}`);
 }
 assert.equal(validNewEntranceDrafts({[id]:[[0,1,2]]},{[id]:[0,1,2]}),true);
});
