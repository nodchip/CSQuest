import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopWhoseWorkMayWeShareTrials} from '../src/workshop-whose-work-may-we-share.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopWhoseWorkMayWeShareTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2,1]);
 assert.deepEqual(trials.subjects.run([trials.subjects.answer].flat()).plot.rows.map(r=>r[1]),["著作権","特許","商標","営業秘密"]);
 assert.deepEqual(trials.form.run([trials.form.answer].flat()).plot.rows.map(r=>r[0]),["同じ計算を説明した工房独自の文章やプログラム","説明した計算の手順だけ","新たに工夫した技術を実現する方法"]);
 assert.deepEqual(trials.identity.run([trials.identity.answer].flat()).plot.rows.map(r=>r[1]),["コードを利用・改変・配布できる条件","名称の利用や、公式の品であるとの誤解が起きないか","秘密にする約束と、受け取ってよい範囲","権利の対象の範囲と、利用に必要な許諾"]);
 assert.deepEqual(trials.release.run([trials.release.answer].flat()).plot.rows.map(r=>r[0]),["誰が権利を持つか","何をどこで使うか","ライセンスのどこまで許すか"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-whose-work-may-we-share';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='plan-and-share-the-workshop')?.available.includes(id)??false;
 assert.equal(visible(["workshop-design-the-shared-depot"]),false);
 assert.equal(visible(["workshop-three-systems-three-jobs"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopWhoseWorkMayWeShareTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
