import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopReferToASharedResourceTrials} from '../src/workshop-refer-to-a-shared-resource.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopReferToASharedResourceTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2,1]);
 assert.deepEqual(trials.abstractions.run([trials.abstractions.answer].flat()).plot.rows.map(r=>r[0]),["プロセス","仕事ごとの番地表","開いたファイル","通信口"]);
 assert.deepEqual(trials.work.run([trials.work.answer].flat()).plot.rows.map(r=>r[1]),["台帳係","集計係","あとで台帳係へ交代"]);
 assert.deepEqual(trials.descriptors.run([trials.descriptors.answer].flat()).plot.rows.map(r=>r[2]),["A","B","A","C"]);
 assert.deepEqual(trials.boundaries.run([trials.boundaries.answer].flat()).plot.rows.map(r=>r[1]),["アプリ","OSへ依頼","OSへ依頼","アプリ"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-refer-to-a-shared-resource';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='inside-the-operating-system')?.available.includes(id)??false;
 assert.equal(visible(["workshop-work-from-the-command-line"]),false);
 assert.equal(visible(["workshop-fit-the-pieces-of-an-operating-system"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopReferToASharedResourceTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
