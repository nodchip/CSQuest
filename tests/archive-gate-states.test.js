import test from 'node:test';
import assert from 'node:assert/strict';
import {checkNewEntrance,validNewEntranceDrafts} from '../src/new-entrances.js';
import {traceScroll} from '../src/archive-regex-work.js';
import {archiveGateDirect,archiveGateNfa,compareGateTables,runGateAcceptance,runGateEquivalence,runGateStart,runGateTransitions,subsetGate} from '../src/archive-gate-states.js';

const alphabet=['a','b'];
const accepts=(table,word)=>{
 let id=table.start;
 for(const ch of word)id=table.rows[id].next[ch];
 return table.rows[id].accepts;
};

test('subset construction includes the epsilon start, empty sink, and exactly the expected language',()=>{
 const table=subsetGate(archiveGateNfa,alphabet);
 assert.equal(table.rows.length,4);
 assert.deepEqual(table.rows[table.start].members,[0,1]);
 const empty=table.rows.findIndex(row=>row.members.length===0);
 assert.deepEqual(table.rows[empty].next,{a:empty,b:empty});
 let words=[''];
 for(let length=0;length<=8;length++){
  for(const word of words){
   const expected=/^a+b$/.test(word);
   assert.equal(accepts(table,word),expected);
   assert.equal(traceScroll(archiveGateNfa,word).matched,expected);
   assert.equal(accepts(archiveGateDirect,word),expected);
  }
  words=words.flatMap(s=>alphabet.map(ch=>s+ch));
 }
});

test('product traversal finds shortest witnesses and ignores unreachable states',()=>{
 const original=subsetGate(archiveGateNfa,alphabet);
 assert.deepEqual(compareGateTables(original,archiveGateDirect,alphabet),{counterexample:null,examined:4});
 const modified=structuredClone(archiveGateDirect);
 modified.rows.push({accepts:true,next:{a:4,b:4}});
 assert.equal(compareGateTables(original,modified,alphabet).counterexample,null);
 modified.rows[1].accepts=true;
 assert.equal(compareGateTables(original,modified,alphabet).counterexample,'a');
 modified.rows[0].accepts=true;
 assert.equal(compareGateTables(original,modified,alphabet).counterexample,'');
 assert.match(runGateEquivalence([0,1,2]).lines[1],/最短の反例は a/);
});

test('all selections agree with quest progression and partial choices are restored',()=>{
 const id='archive-gate-states',trials=[runGateStart,runGateTransitions,runGateAcceptance,runGateEquivalence];
 for(const [scene,trial] of trials.entries())for(let mask=0;mask<16;mask++){
  const selection=[0,1,2,3].filter(i=>mask&(1<<i));
  assert.equal(trial(selection).ok,checkNewEntrance(id,scene,selection),`${scene}: ${selection}`);
 }
 assert.equal(validNewEntranceDrafts({[id]:[[1],[0,1,2]]},{[id]:[0,2]}),true);
});
