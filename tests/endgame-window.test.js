import test from 'node:test';
import assert from 'node:assert/strict';
import {replayWindow,windowTiming} from '../src/endgame-window.js';
const initial=['send:1','send:2','send:3'];
const retry=[...initial,'ack:1','timeout','resend:2','resend:3','ack:3'];
test('three sends fit before a cumulative reply is delivered',()=>{
 const p=replayWindow('clean',initial);assert.equal(p.state.base,1);assert.deepEqual(p.state.received,[1,2,3]);assert.deepEqual(p.state.pendingAcks,[1,2,3]);
 const q=replayWindow('clean',[...initial,'ack:3']);assert.equal(q.done,true);assert.equal(q.state.base,4);assert.equal(replayWindow('clean',[...initial,'ack:3','send:1']),null);
});
test('lost second data makes third out of order, so ACK 1 cannot acknowledge either',()=>{
 const p=replayWindow('gap',initial);assert.deepEqual(p.state.received,[1]);assert.deepEqual(p.state.discarded,[3]);assert.deepEqual(p.state.pendingAcks,[1,1]);
 assert.equal(replayWindow('gap',[...initial,'ack:3']),null);const q=replayWindow('gap',[...initial,'ack:1']);assert.equal(q.done,true);assert.equal(q.state.base,2);
});
test('after ACK 1 and timeout, retransmit both unconfirmed packets',()=>{
 const partial=[...initial,'ack:1'];assert.equal(replayWindow('retry',[...partial,'resend:2']),null);
 const restored=replayWindow('retry',JSON.parse(JSON.stringify([...partial,'timeout'])));assert.equal(restored.state.base,2);assert.equal(restored.state.timedOut,true);
 assert.equal(replayWindow('retry',[...partial,'timeout','resend:3']),null);
 const p=replayWindow('retry',retry);assert.equal(p.comparing,true);assert.equal(p.done,false);assert.deepEqual(p.state.sent,[1,2,3,2,3]);assert.deepEqual(p.state.received,[1,2,3]);assert.equal(p.state.base,4);
});
test('a wider window reduces idle time in the fixed three-tick round trip',()=>{
 const one=windowTiming(1,10),three=windowTiming(3,10);
 assert.deepEqual(one.filter(row=>row.sent).map(row=>row.time),[0,3,6]);
 assert.deepEqual(three.filter(row=>row.sent).map(row=>row.time),[0,1,2]);
 assert.equal(one.find(row=>row.confirmed===3).time,9);
 assert.equal(three.find(row=>row.confirmed===3).time,5);
});
test('comparison and receiver space are required and can resume the previous history',()=>{
 const timing=[...retry,...Array(10).fill('timing:tick')];
 assert.equal(replayWindow('retry',[...retry,'review:different']),null);
 assert.equal(replayWindow('retry',[...timing,'timing:tick']),null);
 assert.equal(replayWindow('retry',[...timing,'review:same']),null);
 const flow=[...timing,'review:different','review:factors'];
 assert.deepEqual(replayWindow('retry',flow).receiver.buffer,[1,2]);
 assert.equal(replayWindow('retry',[...flow,'receiver:send']),null);
 flow.push('receiver:read');
 assert.deepEqual(replayWindow('retry',JSON.parse(JSON.stringify(flow))).receiver.buffer,[2]);
 flow.push('receiver:send');
 const result=replayWindow('retry',flow);
 assert.deepEqual(result.receiver.buffer,[2,3]);
 assert.equal(result.receiver.drops,0);assert.equal(result.done,true);
 assert.equal(replayWindow('retry',[...flow,'receiver:read']),null);
});
