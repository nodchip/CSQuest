import {test} from 'node:test';
import {strict as assert} from 'node:assert';
import {towerGateQuestGroups} from '../src/tower-gate-quest-groups.js';
test('塔と関所の依頼には未開放分も含まれる',()=>{
 for(const [region,count] of [['sky',75],['mist',23]]){
  const groups=towerGateQuestGroups(region,[],false),all=groups.flatMap(g=>g.quests),local=groups.filter(g=>g.local).flatMap(g=>g.quests);
  assert.equal(all.length,count);assert.equal(new Set(all).size,count);
  assert.equal(towerGateQuestGroups(region,local,false).every(g=>g.complete),false);
  assert.ok(towerGateQuestGroups(region,all,true).every(g=>g.complete));
 }
});
test('the relay networking quests open after the story',()=>{
 const available=endgame=>towerGateQuestGroups('sky',[],endgame).flatMap(group=>group.available);
 assert.ok(!available(false).includes('tower-network-basics'));
 assert.ok(available(true).includes('tower-network-basics'));
 for(const id of ['tower-network-needs','tower-internet-networks','tower-network-devices','tower-distributed-patterns','tower-socket-exchange','tower-datagram-rules','tower-network-scale','tower-routing-choices','tower-direct-link','tower-shared-channel','tower-wired-wireless','tower-campus-lan','tower-mobile-handoff','tower-intermittent-delivery']){
  assert.ok(!available(false).includes(id));
  assert.ok(available(true).includes(id));
 }
 const group=endgame=>towerGateQuestGroups('sky',[],endgame).find(group=>group.id==='congestion');
 assert.ok(!group(false).available.includes('tower-tcp-performance'));
 assert.ok(group(true).available.includes('tower-tcp-performance'));
 const prefix=endgame=>towerGateQuestGroups('sky',[],endgame).find(group=>group.id==='route-prefix');
 assert.ok(!prefix(false).available.includes('tower-programmable-relay'));
 assert.ok(prefix(true).available.includes('tower-programmable-relay'));
 assert.ok(!prefix(false).available.includes('tower-quantum-link'));
 assert.ok(prefix(true).available.includes('tower-quantum-link'));
 assert.ok(!prefix(false).available.includes('tower-propagation-paths'));
 assert.ok(prefix(true).available.includes('tower-propagation-paths'));
 assert.ok(!prefix(false).available.includes('tower-defensive-review'));
 assert.ok(prefix(true).available.includes('tower-defensive-review'));
 assert.ok(!prefix(false).available.includes('tower-secure-paths'));
 assert.ok(prefix(true).available.includes('tower-secure-paths'));
 assert.ok(!prefix(false).available.includes('tower-network-watch'));
 assert.ok(prefix(true).available.includes('tower-network-watch'));
});
test('各発展依頼は対応する二件の達成後に開く',()=>{
 for(const [region,id,needs] of [
 ['mist','gate-availability-shared',['gate-availability-single','gate-availability-distributed']],
 ['sky','tower-pagerankjourney-compare',['tower-pagerankjourney-east','tower-pagerankjourney-west']],
 ['sky','tower-clockjourney-ambiguity',['tower-clockjourney-even','tower-clockjourney-asymmetric']],
 ['sky','tower-ipv4pieces-offset',['tower-ipv4pieces-capacity','tower-ipv4pieces-parts']],
 ['sky','tower-handshaketowers-compare',['tower-handshaketowers-first','tower-handshaketowers-second']],
 ['sky','tower-http-repair',['tower-http-request','tower-http-compare']],
 ['sky','tower-layers-route',['tower-layers-wrap','tower-layers-relay']],
 ['sky','tower-crypto-integrity',['tower-crypto-encrypt','tower-crypto-digest']],
 ['sky','tower-events-queue',['tower-events-register','tower-events-toggle']],
 ['sky','tower-adjroute-compare',['tower-adjroute-list','tower-adjroute-matrix']],
 ['sky','tower-retryeffect-key',['tower-retryeffect-set','tower-retryeffect-increment']],
 ['sky','tower-paritylantern-double',['tower-paritylantern-make','tower-paritylantern-single']],
 ['sky','tower-etagmap-compare',['tower-etagmap-unchanged','tower-etagmap-changed']],
 ['sky','tower-dnsexpiry-compare',['tower-dnsexpiry-short','tower-dnsexpiry-long']],
 ['sky','tower-routeprefix-compare',['tower-routeprefix-specific','tower-routeprefix-fallback']],
 ['sky','tower-congestion-recover',['tower-congestion-grow','tower-congestion-loss']],
 ['sky','tower-window-retry',['tower-window-clean','tower-window-gap']],
 ['mist','gate-automata-both',['gate-automata-even','gate-automata-last']],
 ['mist','gate-nfagate-reject',['gate-nfagate-one','gate-nfagate-accept']],
 ['mist','gate-gatetests-both',['gate-gatetests-outcomes','gate-gatetests-lower']],
 ['mist','gate-sealsig-identity',['gate-sealsig-integrity','gate-sealsig-keys']],
 ['mist','gate-injection-choose',['gate-injection-concat','gate-injection-bound']]]){
  const has=done=>towerGateQuestGroups(region,done,true).flatMap(g=>g.available).includes(id);
  assert.equal(has([needs[0]]),false,id);assert.equal(has(needs),true,id);
 }
});
