import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {signedDispatchVerification} from '../src/workshop-distinguish-an-integrity-fingerprint-from-a-verified-edwards-curve-signature.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=signedDispatchVerification;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["信頼できる経路で知った値と比較する","受け取った同じ本文と、正しい係に結びついた公開鍵で検証","別の暗号化が必要"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["標準の署名の値と一致し、検証成功","元の署名で検証すると失敗","試験用の公開鍵。実運用では正当な相手かを別に確かめる"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-distinguish-an-integrity-fingerprint-from-a-verified-edwards-curve-signature';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-sec-crypto')?.available.includes(id)??false;
 assert.equal(visible(["workshop-compare-symmetric-round-structure-and-choose-a-current-standard"]),false);
 assert.equal(visible(["workshop-confirm-key-agreement-and-authenticate-the-other-station"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(signedDispatchVerification).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

import {createPublicKey,verify} from 'node:crypto';

test('the public Ed25519 signature from RFC 8032 validates only against the example message',()=>{
 const hex='302a300506032b6570032100d75a980182b10ab7d54bfed3c964073a0ee172f3daa62325af021a68f707511a';
 const publicKey=createPublicKey({key:Buffer.from(hex,'hex'),type:'spki',format:'der'});
 const signature=Buffer.from(
  'e5564300c360ac729086e2cc806e828a84877f1eb8e5d974d873e065224901555fb8821590a33bacc61e39701cf9b46bd25bf5f0595bbe24655141438e7a100b','hex');
 assert.equal(verify(null,Buffer.alloc(0),publicKey,signature),true);
 assert.equal(verify(null,Buffer.from('East Dock'),publicKey,signature),false);
});

test('trial results determine advancement',()=>{
 const id="workshop-distinguish-an-integrity-fingerprint-from-a-verified-edwards-curve-signature";
 const trials=[[[["run"],"送り主はこの確認だけでは分からない"],[["method:signature","run"],"確かめた係の鍵で合う"],[["method:covered","run"],"読むための鍵"]],[[["run"],"元の札に付いた印が合う"],[["message:different","run"],"この本文の印とは合わない"]]];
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
