import test from 'node:test';
import assert from 'node:assert/strict';
import {queueComparison,replayQueue} from '../src/endgame-queue.js';

const queueActions=['send:A','send:B','send:A','send:B','send:A','send:B','send:C','send:A','wait','wait','send:B'];
const advance=Array(4).fill('switch:tick');

test('arrival times and a shared output determine wait times',()=>{
 const result=replayQueue(queueActions);
 assert.equal(result.done,false);
 assert.equal(result.comparison,0);
 assert.equal(result.minutes,0);
 assert.deepEqual(result.results,[[['A',0],['B',1]],[['A',0],['B',0]],[['A',0],['B',1],['C',2]],[['A',0],['B',0]]]);
 assert.equal(replayQueue([...queueActions,'wait']),null);
});

test('the shared link fills idle capacity with sparse arrivals and queues when overloaded',()=>{
 const sparse=queueComparison('sparse',4);
 assert.deepEqual(sparse.reserved.delivered,{A:2,B:0});
 assert.equal(sparse.reserved.idle,2);
 assert.deepEqual(sparse.shared.delivered,{A:2,B:2});
 assert.equal(sparse.shared.queue.length,0);
 const busy=queueComparison('busy',4);
 assert.deepEqual(busy.reserved.trace.map(row=>row.wait),[0,0,0,0]);
 assert.equal(busy.reserved.blocked,4);
 assert.deepEqual(busy.shared.trace.map(row=>row.wait),[0,1,1,2]);
 assert.equal(busy.shared.queue.length,4);
 assert.deepEqual(queueComparison('busy',0).shared.trace,[]);
 assert.throws(()=>queueComparison('busy',5),RangeError);
});

test('both complete comparison trials are required after the original queue scenes',()=>{
 assert.equal(replayQueue(['switch:tick']),null);
 assert.equal(replayQueue([...queueActions,'switch:shared']),null);
 const sparse=[...queueActions,...advance];
 assert.equal(replayQueue([...sparse,'switch:tick']),null);
 assert.equal(replayQueue([...sparse,'switch:circuit']),null);
 const busy=[...sparse,'switch:shared',...advance];
 assert.equal(replayQueue(busy).comparison,1);
 assert.equal(replayQueue(busy).minutes,4);
 assert.equal(replayQueue([...busy,'switch:shared']),null);
 assert.equal(replayQueue([...busy,'switch:tradeoff']).done,true);
 assert.equal(replayQueue([...busy,'switch:tradeoff','switch:tick']),null);
});
test('later messages cannot overtake and waiting is permitted only when no message is ready',()=>{
 assert.equal(replayQueue(['send:B']),null);
 assert.equal(replayQueue(['wait']),null);
 assert.equal(replayQueue(['send:A','send:A']),null);
 assert.equal(replayQueue(['send:A','send:B','send:A','send:B','send:A','send:B','send:C','send:A','send:B']),null);
});
