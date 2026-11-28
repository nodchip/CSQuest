import test from 'node:test';
import assert from 'node:assert/strict';
import {ethicalFaceRecognitionScope} from '../src/workshop-decide-whether-face-recognition-is-justified-at-a-museum-door.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=ethicalFaceRecognitionScope;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2]);
 assert.deepEqual(trials.impact.run([trials.impact.answer].flat()).plot.rows.map(r=>r[2]),["別人を記録したり、通る人を追い続けたりする","本人でも一致せず、入れないことがある","別の方法で会員であることを示す"]);
 assert.deepEqual(trials.conditions.run([trials.conditions.answer].flat()).plot.rows.map(r=>r[2]),["拒否しても不利益を受けない","無関係な探索や目的外の保管をしない","条件や人による誤りを調べ、影響が大きいなら中止する"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-decide-whether-face-recognition-is-justified-at-a-museum-door';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-git-sep')?.available.includes(id)??false;
 assert.equal(visible(["workshop-share-a-room-plan-without-exposing-private-scans-or-location-tags"]),false);
 assert.equal(visible(["workshop-let-visitors-pause-an-immersive-exhibit-and-check-their-surroundings"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(ethicalFaceRecognitionScope).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
