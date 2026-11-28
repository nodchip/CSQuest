import test from 'node:test';
import assert from 'node:assert/strict';
import {recordAfterLamps} from '../src/workshop-keep-the-record-after-the-lamps-go-out.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=recordAfterLamps;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2,1]);
 assert.deepEqual(trials.layer.run([trials.layer.answer].flat()).plot.rows.map(r=>r[2]),["保持できない","書込みが保存済みなら残る","途中で消える場合がある"]);
 assert.deepEqual(trials.restart.run([trials.restart.answer].flat()).plot.rows.map(r=>r[2]),["14を書き出し、フラッシュを確認","ファイルから14を読み出した","実機の電源断は未測定"]);
 assert.deepEqual(trials.commit.run([trials.commit.answer].flat()).plot.rows.map(r=>r[2]),["7","7","14"]);
 assert.deepEqual(trials.design.run([trials.design.answer].flat()).plot.rows.map(r=>r[2]),["切れると消える、容量","保存時の費用、書込み頻度","永続化の範囲、順序、機器やOSの保証"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-keep-the-record-after-the-lamps-go-out';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='divide-the-workshops-orders-among-different-machines')?.available.includes(id)??false;
 assert.equal(visible(["workshop-follow-the-orders-to-each-bench"]),false);
 assert.equal(visible(["workshop-leave-intermediate-work-near-the-bench"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(recordAfterLamps).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
