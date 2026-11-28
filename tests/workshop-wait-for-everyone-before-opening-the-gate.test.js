import test from 'node:test';
import assert from 'node:assert/strict';
import {everyoneBeforeGate} from '../src/workshop-wait-for-everyone-before-opening-the-gate.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=everyoneBeforeGate;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[2,0,1,2]);
 assert.deepEqual(trials.arrive.run([trials.arrive.answer].flat()).plot.rows.map(r=>r[1]),["2","4","5","8"]);
 assert.deepEqual(trials.reuse.run([trials.reuse.answer].flat()).plot.rows.map(r=>r[2]),["全員が10を読む","全員が20を読む","不一致0回"]);
 assert.deepEqual(trials.support.run([trials.support.answer].flat()).plot.rows.map(r=>r[2]),["同時に来ても更新を失わない方法で数える","前の回の通知で次の回を誤って進めない","同じ条件を確かめ、待つ間は必要に応じて眠る"]);
 assert.deepEqual(trials.choose.run([trials.choose.answer].flat()).plot.rows.map(r=>r[1]),["送り手と受け手の通知","ロック","バリア"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-wait-for-everyone-before-opening-the-gate';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='choose-the-workshops-machines-under-real-limits')?.available.includes(id)??false;
 assert.equal(visible(["workshop-keep-the-ledger-while-just-one-worker-holds-it"]),false);
 assert.equal(visible(["workshop-show-the-flag-after-the-parcel-is-ready"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(everyoneBeforeGate).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
