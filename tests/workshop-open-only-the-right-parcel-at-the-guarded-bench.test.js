import test from 'node:test';
import assert from 'node:assert/strict';
import {parcelAtGuardedBench} from '../src/workshop-open-only-the-right-parcel-at-the-guarded-bench.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=parcelAtGuardedBench;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[2,0,1,2]);
 assert.deepEqual(trials.container.run([trials.container.answer].flat()).plot.rows.map(r=>r[4]),["受理","保留","保留","保留"]);
 assert.deepEqual(trials.inputs.run([trials.inputs.answer].flat()).plot.rows.map(r=>r[2]),["作業用の写しを確認し、合計13","保留","保留","保留"]);
 assert.deepEqual(trials.out.run([trials.out.answer].flat()).plot.rows.map(r=>r[2]),["必要な集計値だけ返す","返さない","出力に入れない","細かい集計でも情報が出る場合がある"]);
 assert.deepEqual(trials.scope.run([trials.scope.answer].flat()).plot.rows.map(r=>r[2]),["起動時の確認、許可した容器、鍵や出力","入口・出口、依存する部品、更新","外部の役割、残る記録、可用性"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-open-only-the-right-parcel-at-the-guarded-bench';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='guard-the-workshops-calculating-machines')?.available.includes(id)??false;
 assert.equal(visible(["workshop-keep-the-quiet-work-on-a-separate-bench"]),false);
 assert.equal(visible(["workshop-check-the-room-before-sending-the-key"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(parcelAtGuardedBench).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
