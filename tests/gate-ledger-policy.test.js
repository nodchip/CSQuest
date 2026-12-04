import test from 'node:test';
import assert from 'node:assert/strict';
import {runGateLedgerPolicy} from '../src/gate-ledger-policy.js';
import {checkNewEntrance,validNewEntranceDrafts} from '../src/new-entrances.js';
import {towerGateQuestGroups} from '../src/tower-gate-quest-groups.js';

test('the role, default, verification and log must each be set according to the requirement',()=>{
 for(let mask=0;mask<256;mask++){
  const cards=Array.from({length:8},(_,i)=>i).filter(i=>mask&(1<<i));
  assert.equal(runGateLedgerPolicy(cards).ok,mask===85,mask);
 }
});

test('roles permit only required work, and unknown or unverified work is refused',()=>{
 const {ok,lines}=runGateLedgerPolicy([0,2,4,6]);
 assert.equal(ok,true);
 assert.match(lines[0],/伝令が読む」場合、門番は操作を通しました/);
 assert.match(lines[1],/伝令が書く」場合、門番は操作を断りました.*操作の権限がない/);
 assert.match(lines[2],/記録係が書く」場合、門番は操作を通しました/);
 assert.match(lines[3],/役割が未登録の人が読む」場合、門番は操作を断りました.*役割の登録がない/);
 assert.match(lines[4],/確認ができないとき、記録係が書く」場合、門番は操作を断りました.*本人確認ができない/);
 assert.match(lines[5],/記録係が権限を変える」場合、門番は操作を断りました.*操作が規則にない/);
 assert.match(runGateLedgerPolicy([1,2,4,6]).lines[1],/通しました。この操作は通さないでください/);
 assert.match(runGateLedgerPolicy([0,3,4,6]).lines[5],/通しました。この操作は通さないでください/);
 assert.match(runGateLedgerPolicy([0,2,5,6]).lines[4],/通しました。この操作は通さないでください/);
 assert.match(runGateLedgerPolicy([0,2,4,7]).lines[4],/拒否を記録していません/);
});

test('the local gate menu exposes the policy quest and partially selected plans remain valid',()=>{
 const id='gate-ledger-policy',answers=[[0],[1],[0,2,4,6],[2],[0],[1]];
 const group=towerGateQuestGroups('mist',[],false).find(group=>group.available.includes(id));
 assert.equal(group?.id,'local');
 for(const [index,answer] of answers.entries())assert.equal(checkNewEntrance(id,index,answer),true,index);
 assert.equal(checkNewEntrance(id,2,[1,2,4,6]),false);
 assert.equal(validNewEntranceDrafts({[id]:answers.slice(0,2)},{[id]:[0,2]}),true);
});
