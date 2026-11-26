import {test} from 'node:test';
import {strict as assert} from 'node:assert';
import {replayRoutePrefix,matchingPrefix,choosePrefix,ipv4ForwardingCase} from '../src/endgame-route-prefix.js';
const fourBit=['route:B','route:A','route:C','route:R'];
test('1011 には３つ一致し最長の101を選ぶ',()=>{assert.deepEqual(matchingPrefix('1011'),['default','one','two']);const h=['toggle:default','toggle:one','toggle:two'];assert.equal(replayRoutePrefix('specific',[...h,'route:B']),null);assert.equal(replayRoutePrefix('specific',[...h,'check','route:A']),null);assert.deepEqual(replayRoutePrefix('specific',[...h,'check','route:B']).results,[{address:'1011',route:'two',to:'B'}]);});
test('1110 は既定だけに一致し、誤答・保存を検証',()=>{const h=['toggle:default','check'];assert.equal(replayRoutePrefix('fallback',JSON.parse(JSON.stringify(h))).phase,'route');assert.equal(replayRoutePrefix('fallback',[...h,'route:A']),null);assert.equal(replayRoutePrefix('fallback',[...h,'route:R']).done,true);});
test('全16宛先の独立期待値と４つの転送結果',()=>{const expected=['C','C','C','C','C','C','C','C','A','A','B','B','R','R','R','R'];for(let n=0;n<16;n++)assert.equal(choosePrefix(n.toString(2).padStart(4,'0')).to,expected[n]);const p=replayRoutePrefix('compare',fourBit);assert.deepEqual(p.results.map(x=>x.to),['B','A','C','R']);assert.equal(p.done,false);assert.equal(replayRoutePrefix('compare',[...fourBit,'reset']),null);});
test('途中の不足・不正な選択・リセット',()=>{assert.equal(replayRoutePrefix('specific',['toggle:two','check']),null);assert.equal(replayRoutePrefix('specific',['toggle:bad']),null);assert.deepEqual(replayRoutePrefix('specific',['toggle:two','reset']).selected,[]);assert.equal(replayRoutePrefix('specific',{}),null);});

test('IPv4 falls back as routes are removed and distinguishes TTL expiry from no route',()=>{
 const expected=['quarter','half','default','no-route','expired'];
 const wrong=['net','quarter','no-route','default','quarter'];
 assert.deepEqual(ipv4ForwardingCase(0).matches,['default','net','half','quarter']);
 assert.deepEqual(ipv4ForwardingCase(1).matches,['default','net','half']);
 assert.deepEqual(ipv4ForwardingCase(2).matches,['default']);
 assert.deepEqual(ipv4ForwardingCase(3).matches,[]);
 assert.equal(ipv4ForwardingCase(4).ttl,1);
 const history=[...fourBit];
 for(const [index,decision] of expected.entries()){
  assert.equal(ipv4ForwardingCase(index).decision,decision);
  assert.equal(replayRoutePrefix('compare',history).done,false);
  assert.equal(replayRoutePrefix('compare',[...history,'ipv4:'+wrong[index]]),null);
  history.push('ipv4:'+decision);
 }
 assert.deepEqual(replayRoutePrefix('compare',JSON.parse(JSON.stringify(history))).ipv4Results,expected);
 assert.equal(replayRoutePrefix('compare',history).done,true);
 assert.equal(replayRoutePrefix('compare',[...history,'ipv4:expired']),null);
});
