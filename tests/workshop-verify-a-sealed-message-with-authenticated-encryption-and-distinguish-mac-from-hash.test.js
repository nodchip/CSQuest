import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {verifiedCryptographicBlocks} from '../src/workshop-verify-a-sealed-message-with-authenticated-encryption-and-distinguish-mac-from-hash.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=verifiedCryptographicBlocks;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["秘密にできる場合があるが、改変が検出できるかは別","暗号文と鍵で認証タグを照合できる","同じデータを照合できるが、攻める側が書き直せる値なら送り手の根拠にならない","共通の秘密に基づき、内容を隠さずに認証する"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["AES-GCMで元の16バイトを復元。内容を一部変えた別の試験は認証に失敗","RFC 4231 の既知の認証値と一致","認証は通っても、今が初回とは限らない"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-verify-a-sealed-message-with-authenticated-encryption-and-distinguish-mac-from-hash';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-sec-crypto')?.available.includes(id)??false;
 assert.equal(visible(["workshop-compare-small-primes-and-curve-points-used-in-public-key-systems"]),false);
 assert.equal(visible(["workshop-choose-which-party-holds-the-key-for-a-private-ferry-message"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(verifiedCryptographicBlocks).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

import {createCipheriv,createDecipheriv,createHmac} from 'node:crypto';

test('the authenticated-encryption and HMAC examples reproduce their public test values',()=>{
 const testKey=Buffer.alloc(16);
 const testNonce=Buffer.alloc(12);
 const original=Buffer.alloc(16);
 const cipher=createCipheriv('aes-128-gcm',testKey,testNonce);
 const encrypted=Buffer.concat([cipher.update(original),cipher.final()]);
 const tag=cipher.getAuthTag();
 assert.equal(encrypted.toString('hex'),'0388dace60b6a392f328c2b971b2fe78');
 assert.equal(tag.toString('hex'),'ab6e47d42cec13bdf53a67b21257bddf');
 const open=value=>{
  const decipher=createDecipheriv('aes-128-gcm',testKey,testNonce);
  decipher.setAuthTag(tag);
  return Buffer.concat([decipher.update(value),decipher.final()]);
 };
 assert.deepEqual(open(encrypted),original);
 const damaged=Buffer.from(encrypted);
 damaged[0]^=1;
 assert.throws(()=>open(damaged));
 const mac=createHmac('sha256',Buffer.alloc(20,0x0b)).update('Hi There').digest('hex');
 assert.equal(mac,'b0344c61d8db38535ca8afceaf0bf12b881dc200c9833da726e9376c2e32cff7');
});

test('trial results determine advancement',()=>{
 const id="workshop-verify-a-sealed-message-with-authenticated-encryption-and-distinguish-mac-from-hash";
 const trials=[[[["run"],"送り手や書き換えの有無は、この準備だけでは確かめられない"],[["seal:joined","run"],"届いた札と印が合うか"],[["seal:fingerprint","run"],"誰が付けたかは分からない"],[["seal:shared","run"],"同じ鍵を持つ相手の印"]],[[["run"],"初回なので開いて受け取る"],[["letter:other","run"],"手紙は受け付けない"],[["letter:repeat","run"],"前に受け取った控えと同じなので使わない"]]];
 for(const [stage,comparisons] of trials.entries()){
  const actions=[];
  assert.equal(replayWorkshopExperiment(id,stage,actions).done,false);
  for(const [i,[trial,expected]] of comparisons.entries()){
   actions.push(...trial);
   const view=replayWorkshopExperiment(id,stage,actions);
   assert.ok(view.observations.at(-1).includes(expected),view.observations.at(-1));
   assert.equal(view.done,i===comparisons.length-1);
  }
 }
});
