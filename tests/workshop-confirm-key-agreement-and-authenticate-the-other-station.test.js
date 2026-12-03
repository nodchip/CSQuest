import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {authenticatedKeyAgreement} from '../src/workshop-confirm-key-agreement-and-authenticate-the-other-station.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=authenticatedKeyAgreement;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["各自が相手の公開値を受け取って計算した","両者の32バイトが一致した","この実験では図の二地点で相手の公開値を正しく渡した。認証は別に必要"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["用途ごとに規格が異なり、整数の因数分解が背景にある","曲線上の鍵合意。単独では相手の認証をしない","見本で決められた手順で、相手から受け取った値が本人のものか確かめる"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-confirm-key-agreement-and-authenticate-the-other-station';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-sec-crypto')?.available.includes(id)??false;
 assert.equal(visible(["workshop-replace-a-lost-key-and-keep-the-scope-of-old-record-verification"]),false);
 assert.equal(visible(["workshop-compare-symmetric-round-structure-and-choose-a-current-standard"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(authenticatedKeyAgreement).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

import {diffieHellman,generateKeyPairSync} from 'node:crypto';

test('each side of the X25519 example obtains the same shared value',()=>{
 const east=generateKeyPairSync('x25519');
 const west=generateKeyPairSync('x25519');
 const fromEast=diffieHellman({privateKey:east.privateKey,publicKey:west.publicKey});
 const fromWest=diffieHellman({privateKey:west.privateKey,publicKey:east.publicKey});
 assert.equal(fromEast.length,32);
 assert.deepEqual(fromEast,fromWest);
});

test('trial results determine advancement',()=>{
 const id="workshop-confirm-key-agreement-and-authenticate-the-other-station";
 const trials=[[[["run"],"西から受け取った札"],[["side:west","run"],"東から受け取った札"],[["side:both","run"],"同じ長さの同じ結果"]],[[["run"],"西の係かどうかは確認していない"],[["proof:also","run"],"西の係のものと確かめた"]]];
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
