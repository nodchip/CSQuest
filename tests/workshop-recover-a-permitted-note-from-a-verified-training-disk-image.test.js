import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {readOnlyDiskEvidence} from '../src/workshop-recover-a-permitted-note-from-a-verified-training-disk-image.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=readOnlyDiskEvidence;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["違う取り扱いにし、照合して写しから読む","許可された案内の記録を検索できる","許可に含まれないので内容を読まない"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["２行目 09:12 FERRY re-open が一致","一致なし","検索前後のSHA-256は一致"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-recover-a-permitted-note-from-a-verified-training-disk-image';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-sec-forensics')?.available.includes(id)??false;
 assert.equal(visible(["workshop-design-an-independent-audit-log-with-protected-sequence-and-time"]),false);
 assert.equal(visible(["workshop-reconstruct-a-harbor-timeline-from-records-in-several-time-zones"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(readOnlyDiskEvidence).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-recover-a-permitted-note-from-a-verified-training-disk-image";
 const trials=[[[["run"],"読んだ行 2行"],[["item:west","run"],"読んだ行 1行"],[["item:other","run"],"調べる許しがない"]],[[["run"],"「再開」を含む行 0件"],[["place:all","run"],"東の掲示の帳面の2行目：09:12"]]];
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
