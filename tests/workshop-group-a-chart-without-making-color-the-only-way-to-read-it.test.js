import test from 'node:test';
import assert from 'node:assert/strict';
import {WorkshopGestaltAccess} from '../src/workshop-group-a-chart-without-making-color-the-only-way-to-read-it.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=WorkshopGestaltAccess;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0,2]);
 assert.deepEqual(trials.group.run([trials.group.answer].flat()).plot.rows.map(r=>r[2]),["近い点が組に見える","円どうし、三角どうしにも見える","囲まれた形がひと組に見える"]);
 assert.deepEqual(trials.codes.run([trials.codes.answer].flat()).plot.rows.map(r=>r[2]),["丸と「通れます」","三角と「通れません」"]);
 assert.deepEqual(trials.read.run([trials.read.answer].flat()).plot.rows.map(r=>r[1]),["説明、図、表の配置が読める","図の説明と、必要な値のある見出し付きの表","図の絞り込みと選択が操作できる"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-group-a-chart-without-making-color-the-only-way-to-read-it';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-git-visualization')?.available.includes(id)??false;
 assert.equal(visible(["workshop-reduce-many-measurements-and-read-them-with-parallel-axes"]),false);
 assert.equal(visible(["workshop-follow-light-through-the-eye-and-compare-color-luminance"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(WorkshopGestaltAccess).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
