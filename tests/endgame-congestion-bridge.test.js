import {test} from 'node:test';
import {strict as assert} from 'node:assert';
import {replayCongestionBridge} from '../src/endgame-congestion-bridge.js';
const recovery=['send','adjust:up','send','adjust:up','send','adjust:half','send','adjust:up','check'];
test('成功ごとに枠を１増やす',()=>{const h=['send','adjust:up','send','adjust:up'];let p=replayCongestionBridge('grow',h);assert.deepEqual(p.results.map(x=>[x.sent,x.delivered,x.next]),[[1,1,2],[2,2,3]]);assert.equal(replayCongestionBridge('grow',[...h,'check']).done,true);});
test('容量を超える３通はこの模型では届かず、切り捨てて半減',()=>{const p=replayCongestionBridge('loss',['send']);assert.deepEqual(p.pending,{sent:3,delivered:0,congested:true});assert.equal(replayCongestionBridge('loss',['send','adjust:up']),null);assert.deepEqual(replayCongestionBridge('loss',['send','adjust:half','check']).results[0],{sent:3,delivered:0,congested:true,next:1});});
test('再開の４回の送信枠は１・２・３・１',()=>{const p=replayCongestionBridge('recover',JSON.parse(JSON.stringify(recovery)));assert.deepEqual(p.results.map(x=>x.sent),[1,2,3,1]);assert.deepEqual(p.results.map(x=>x.delivered),[1,2,0,1]);assert.equal(p.window,2);assert.equal(p.done,false);assert.equal(p.comparing,true);});
test('順番違い・途中達成・リセットを検証',()=>{assert.equal(replayCongestionBridge('recover',['adjust:up']),null);assert.equal(replayCongestionBridge('grow',['send','check']),null);assert.equal(replayCongestionBridge('grow',['send','adjust:half']),null);assert.deepEqual(replayCongestionBridge('grow',['send','reset']).results,[]);assert.equal(replayCongestionBridge('grow',{}),null);});
test('loss and ECN require distinct feedback before reducing the window',()=>{
 const answers=['drop','timeout','half','mark','echo','half','distinguish'];
 const wrong=['mark','mark','increase','drop','quiet','increase','same'];
 const history=[...recovery];
 assert.equal(replayCongestionBridge('recover',['signal:drop']),null);
 for(const [index,answer] of answers.entries()){
  assert.equal(replayCongestionBridge('recover',JSON.parse(JSON.stringify(history))).signalIndex,index);
  assert.equal(replayCongestionBridge('recover',[...history,'signal:'+wrong[index]]),null);
  history.push('signal:'+answer);
 }
 assert.equal(replayCongestionBridge('recover',history).done,true);
 assert.equal(replayCongestionBridge('recover',[...history,'reset']),null);
});
