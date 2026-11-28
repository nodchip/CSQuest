import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopFindWhereEachPageIsKeptTrials} from '../src/workshop-find-where-each-page-is-kept.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopFindWhereEachPageIsKeptTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[2,0,1,2]);
 assert.deepEqual(trials.map.run([trials.map.answer].flat()).plot.rows.map(r=>r[1]),["291","ページ1、位置35","ページ1→枠3","803"]);
 assert.deepEqual(trials.visibility.run([trials.visibility.answer].flat()).plot.rows.map(r=>r[2]),["7","3"]);
 assert.deepEqual(trials.runtime.run([trials.runtime.answer].flat()).plot.rows.map(r=>r[2]),["4096バイト・読書き可","4096バイト・読取り専用"]);
 assert.deepEqual(trials.hardware.run([trials.hardware.answer].flat()).plot.rows.map(r=>r[0]),["TLB","CPUのデータキャッシュ","ページが主記憶にない、またはアクセスが許可されない"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-find-where-each-page-is-kept';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='keep-memory-for-each-job')?.available.includes(id)??false;
 assert.equal(visible(["workshop-read-the-credential-and-check-the-permission"]),false);
 assert.equal(visible(["workshop-who-guards-each-room-of-the-machine"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopFindWhereEachPageIsKeptTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
