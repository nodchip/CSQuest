import test from 'node:test';
import assert from 'node:assert/strict';
import {replayNames} from '../src/endgame-names.js';

const nameBookActions=['lookup','address:21','lookup','address:35','lookup','missing','cache','lookup','address:48'];
const dnsActions=['dns:a','dns:tld','dns:authority','dns:a','dns:expiry'];

test('names resolve independently, absent names are not guessed and an expired cache is refreshed',()=>{
 const result=replayNames(nameBookActions);
 assert.equal(result.done,false);assert.deepEqual(result.answers,[21,35,null,21,48]);
 assert.equal(result.trace,0);
 assert.equal(result.cache['灯花の街の掲示係'].until,4);
 assert.equal(replayNames([...nameBookActions,'lookup']),null);
});
test('wrong addresses, guessing a missing name and using an expired cache fail',()=>{
 assert.equal(replayNames(['lookup','address:35']),null);
 assert.equal(replayNames(['lookup','address:21','cache']),null);
 assert.equal(replayNames(['lookup','address:21','lookup','address:35','lookup','address:21']),null);
 const throughCache=['lookup','address:21','lookup','address:35','lookup','missing','cache'];
 const beforeExpiry=replayNames(throughCache);
 assert.equal(beforeExpiry.cache['水辺の村の掲示係'].address,35);
 assert.equal(beforeExpiry.cache['山の掲示係'],undefined);
 assert.equal(replayNames([...throughCache,'cache']),null);
 assert.equal(replayNames([...throughCache,'lookup','address:21']),null);
});

test('DNS resolves an A record by following referrals and uses the cache before its expiry',()=>{
 const wrong=['dns:aaaa','dns:root','dns:tld','dns:referral','dns:both'];
 assert.equal(replayNames(['dns:a']),null);
 for(let i=0;i<dnsActions.length;i++){
  const before=[...nameBookActions,...dnsActions.slice(0,i)];
  assert.equal(replayNames(before).trace,i);
  assert.equal(replayNames(before).done,false);
  assert.equal(replayNames([...before,wrong[i]]),null);
 }
 const complete=[...nameBookActions,...dnsActions];
 assert.equal(replayNames(complete).done,true);
 assert.equal(replayNames([...complete,'dns:expiry']),null);
});
