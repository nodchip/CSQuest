import test from 'node:test';
import assert from 'node:assert/strict';
import {auditVirtualExhibitAccess} from '../src/workshop-check-whether-each-visitor-can-complete-the-same-exhibit-task.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=auditVirtualExhibitAccess;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0]);
 assert.deepEqual(trials.barriers.run([trials.barriers.answer].flat()).plot.rows.map(r=>r[2]),["立って腕を高く上げないと届かない","話した案内が画面に出ない","空中の広い動作だけで選べる"]);
 assert.deepEqual(trials.audit.run([trials.audit.answer].flat()).plot.rows.map(r=>r[2]),["同じ展示品の説明が開く","同じ内容を見落とさずに読める","戻る操作とフォーカスの位置が分かる"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-check-whether-each-visitor-can-complete-the-same-exhibit-task';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-git-immersion')?.available.includes(id)??false;
 assert.equal(visible(["workshop-select-and-move-a-bridge-support-in-a-virtual-exhibit"]),false);
 assert.equal(visible(["workshop-write-display-requirements-for-a-healers-synthetic-training-room"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(auditVirtualExhibitAccess).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
